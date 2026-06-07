#!/bin/bash
set -e

# ──────────────────────────────────────────────
#  BloodBridge Sentinel - EC2 Setup Script
#  Runs once on instance launch (user-data)
# ──────────────────────────────────────────────

DEPLOY_DIR="/home/ubuntu/bloodbridge-sentinel"
REPO_URL="https://github.com/Katkar-Vinayak/JeevaSetu-2.0.git"
BB_ADMIN_SECRET="changeme-in-production"

echo "========================================"
echo "  BloodBridge Sentinel EC2 Setup"
echo "========================================"

# ── Update system packages ──
apt-get update -qq
apt-get upgrade -y -qq

# ── Install prerequisites ──
apt-get install -y -qq \
    python3 \
    python3-pip \
    python3-venv \
    nginx \
    git \
    curl \
    ca-certificates \
    gnupg

# ── Install Node.js 22 LTS via NodeSource ──
mkdir -p /etc/apt/keyrings
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg
echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" | tee /etc/apt/sources.list.d/nodesource.list
apt-get update -qq
apt-get install -y -qq nodejs

# ── Clean up any existing deployment ──
rm -rf "$DEPLOY_DIR"

# ── Clone the repository ──
# Note: If the repo is private, the instance needs GitHub credentials.
# For public repos, this works as-is.
git clone "$REPO_URL" "$DEPLOY_DIR"
chown -R ubuntu:ubuntu "$DEPLOY_DIR"

# ── Set up Python virtual environment & install backend dependencies ──
cd "$DEPLOY_DIR/backend"

# Create .env file
cat > .env << EOF
BB_MODE=local
BB_HOST=0.0.0.0
BB_PORT=8000
BB_CORS_ORIGINS=http://localhost:3000,http://$(curl -s http://169.254.169.254/latest/meta-data/public-ip)
BB_ADMIN_SECRET=${BB_ADMIN_SECRET}
EOF

# Create virtual environment and install
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip -q
pip install -r requirements.txt -q
echo "✓ Backend dependencies installed"

# ── Build frontend ──
cd "$DEPLOY_DIR"
npm ci --legacy-peer-deps
npm run build
mkdir -p frontend
mv build frontend/
echo "✓ Frontend built"

# ── Configure Nginx ──
cp deployment/nginx.conf /etc/nginx/sites-available/bloodbridge
rm -f /etc/nginx/sites-enabled/default
ln -sf /etc/nginx/sites-available/bloodbridge /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
echo "✓ Nginx configured"

# ── Set up systemd service ──
cp deployment/bloodbridge.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable bloodbridge
systemctl start bloodbridge
echo "✓ Backend service started"

# ── Seed initial data (run from backend directory) ──
sleep 3
cd "$DEPLOY_DIR/backend"
source venv/bin/activate
python seed_from_csv.py 2>/dev/null || echo "Note: No seed data CSV found, skipping"
echo "✓ Data seeding attempted"

# ── Verify ──
echo ""
echo "========================================"
echo "  Deployment Complete!"
echo "========================================"
PUBLIC_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ip 2>/dev/null || echo "fetching-ip")
echo "  Frontend : http://${PUBLIC_IP}"
echo "  API Docs  : http://${PUBLIC_IP}/docs"
echo "  Health    : http://${PUBLIC_IP}/api/health"
echo "========================================"
