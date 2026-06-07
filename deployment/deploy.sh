#!/usr/bin/env bash
# ───────────────────────────────────────────────────────
#  BloodBridge Sentinel - AWS EC2 Deployment Script
#  Creates: Key Pair → Security Group → EC2 Instance
#  Run: bash deployment/deploy.sh
# ───────────────────────────────────────────────────────
set -euo pipefail

REGION="us-east-1"
INSTANCE_TYPE="t3.micro"
AMI_ID="ami-0e86e20dae9224db8"    # Ubuntu 24.04 LTS (us-east-1)
KEY_NAME="bloodbridge-sentinel-$(date +%s)"
SEC_GROUP_NAME="bloodbridge-sentinel-sg"
TAG="BloodBridge-Sentinel"

echo "========================================"
echo "  BloodBridge Sentinel - EC2 Deploy"
echo "  Region : ${REGION}"
echo "========================================"

# ── 1. Create Key Pair ──
echo ""
echo "[1/4] Creating SSH Key Pair..."
KEY_FILE="${KEY_NAME}.pem"
aws ec2 create-key-pair \
    --region "${REGION}" \
    --key-name "${KEY_NAME}" \
    --key-type rsa \
    --query "KeyMaterial" \
    --output text > "${KEY_FILE}"
chmod 400 "${KEY_FILE}"
echo "  ✓ Key pair created: ${KEY_NAME}"
echo "  ✓ Key file saved: ${KEY_FILE}"

# ── 2. Create Security Group ──
echo ""
echo "[2/4] Creating Security Group..."

# Delete existing security group with same name if it exists
EXISTING_SG=$(aws ec2 describe-security-groups \
    --region "${REGION}" \
    --filters "Name=group-name,Values=${SEC_GROUP_NAME}" \
    --query "SecurityGroups[0].GroupId" \
    --output text 2>/dev/null || echo "none")

if [ "$EXISTING_SG" != "none" ] && [ -n "$EXISTING_SG" ]; then
    echo "  ℹ Security group '${SEC_GROUP_NAME}' already exists (${EXISTING_SG}), reusing..."
    SG_ID="${EXISTING_SG}"
else
    SG_ID=$(aws ec2 create-security-group \
        --region "${REGION}" \
        --group-name "${SEC_GROUP_NAME}" \
        --description "BloodBridge Sentinel - HTTP, HTTPS, Backend, SSH" \
        --output text)
    echo "  ✓ Security group created: ${SG_ID}"

    # Allow SSH (port 22)
    aws ec2 authorize-security-group-ingress \
        --region "${REGION}" \
        --group-id "${SG_ID}" \
        --protocol tcp --port 22 --cidr 0.0.0.0/0

    # Allow HTTP (port 80)
    aws ec2 authorize-security-group-ingress \
        --region "${REGION}" \
        --group-id "${SG_ID}" \
        --protocol tcp --port 80 --cidr 0.0.0.0/0

    # Allow HTTPS (port 443) — for future SSL setup
    aws ec2 authorize-security-group-ingress \
        --region "${REGION}" \
        --group-id "${SG_ID}" \
        --protocol tcp --port 443 --cidr 0.0.0.0/0

    echo "  ✓ Rules added: SSH(22), HTTP(80), HTTPS(443)"
fi

# ── 3. Encode user-data script ──
echo ""
# ── 4. Launch EC2 Instance ──
echo ""
echo "[4/4] Launching EC2 Instance..."

INSTANCE_ID=$(aws ec2 run-instances \
    --region "${REGION}" \
    --image-id "${AMI_ID}" \
    --instance-type "${INSTANCE_TYPE}" \
    --key-name "${KEY_NAME}" \
    --security-group-ids "${SG_ID}" \
    --user-data "file://deployment/setup-ec2.sh" \
    --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=${TAG}}]" \
    --query "Instances[0].InstanceId" \
    --output text)

echo "  ✓ Instance launched: ${INSTANCE_ID}"
echo ""
echo "  Waiting for instance to pass status checks..."
aws ec2 wait instance-status-ok --region "${REGION}" --instance-ids "${INSTANCE_ID}"

# ── Get public IP ──
PUBLIC_IP=$(aws ec2 describe-instances \
    --region "${REGION}" \
    --instance-ids "${INSTANCE_ID}" \
    --query "Reservations[0].Instances[0].PublicIpAddress" \
    --output text)

echo ""
echo "========================================"
echo "  Deployment Complete!"
echo "========================================"
echo ""
echo "  EC2 Instance ID : ${INSTANCE_ID}"
echo "  Public IP       : http://${PUBLIC_IP}"
echo "  SSH Key File    : ${KEY_FILE}"
echo ""
echo "  The instance is installing dependencies now."
echo "  Give it 3-5 minutes to fully set up, then visit:"
echo ""
echo "    Application   : http://${PUBLIC_IP}"
echo "    API Docs       : http://${PUBLIC_IP}/docs"
echo "    Health Check   : http://${PUBLIC_IP}/api/health"
echo ""
echo "  SSH Access:"
echo "    ssh -i ${KEY_FILE} ubuntu@${PUBLIC_IP}"
echo ""
echo "  To check setup progress:"
echo "    ssh -i ${KEY_FILE} ubuntu@${PUBLIC_IP} 'sudo cat /var/log/cloud-init-output.log'"
echo ""
echo "========================================"
