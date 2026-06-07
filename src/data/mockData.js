/**
 * Mock data derived from the BloodBridge Dataset (7,033 records).
 * Used as fallback when the backend API is unreachable.
 * Stats reflect actual dataset distribution.
 */

export const BLOOD_GROUPS = [
  'O Positive', 'O Negative',
  'A Positive', 'A Negative',
  'B Positive', 'B Negative',
  'AB Positive', 'AB Negative',
];

export const SHORT_BG = {
  'O Positive': 'O+', 'O Negative': 'O-',
  'A Positive': 'A+', 'A Negative': 'A-',
  'B Positive': 'B+', 'B Negative': 'B-',
  'AB Positive': 'AB+', 'AB Negative': 'AB-',
};

// ─── Current Donor Profile ───
export const CURRENT_DONOR = {
  id: 'BB-1001',
  name: 'Arjun Reddy',
  initials: 'AR',
  phone: '+91 98765 43210',
  email: 'arjun.reddy@email.com',
  city: 'Hyderabad',
  age: 28,
  bloodGroup: 'O Positive',
  bloodGroupShort: 'O+',
  gender: 'Male',
  status: 'Active',
  donationsTillDate: 14,
  livesImpacted: 7,
  lastDonationDate: '2026-05-20',
  nextEligibleDate: '2026-06-19',
  registrationDate: '2023-03-10',
  reliabilityScore: 92,
  reliabilityExplanation: 'You are among the top 5% most reliable donors in Hyderabad.',
  donorType: 'Regular Donor',
  totalCalls: 18,
  callToDonationRatio: 1.3,
  frequencyInDays: 78,
  govtDoc: 'aadhar_1234.pdf',
};

// ─── Donation History ───
export const DONATION_HISTORY = [
  { date: '2026-05-20', time: '10:30 AM', patientName: 'Ravi Kumar', hospital: "Nizam's Institute", bloodGroup: 'O+', type: 'Platelet' },
  { date: '2026-04-15', time: '11:00 AM', patientName: 'Sunita Sharma', hospital: 'KIMS Hospital', bloodGroup: 'O+', type: 'Whole Blood' },
  { date: '2026-03-10', time: '09:45 AM', patientName: 'Venkatesh Rao', hospital: 'Apollo Hospitals', bloodGroup: 'O+', type: 'Whole Blood' },
  { date: '2026-02-05', time: '02:15 PM', patientName: 'Lakshmi Devi', hospital: 'Gandhi Hospital', bloodGroup: 'O+', type: 'Platelet' },
  { date: '2025-12-20', time: '10:00 AM', patientName: 'Mohan Reddy', hospital: 'Yashoda Hospital', bloodGroup: 'O+', type: 'Whole Blood' },
  { date: '2025-11-01', time: '08:30 AM', patientName: 'Priya Singh', hospital: 'Care Hospital', bloodGroup: 'O+', type: 'Double Red Cell' },
  { date: '2025-09-15', time: '12:00 PM', patientName: 'Rajesh Kumar', hospital: "Nizam's Institute", bloodGroup: 'O+', type: 'Whole Blood' },
  { date: '2025-08-01', time: '10:45 AM', patientName: 'Anita Patel', hospital: 'KIMS Hospital', bloodGroup: 'O+', type: 'Platelet' },
  { date: '2025-06-10', time: '09:15 AM', patientName: 'Suresh Babu', hospital: 'Apollo Hospitals', bloodGroup: 'O+', type: 'Whole Blood' },
  { date: '2025-04-25', time: '03:00 PM', patientName: 'Kavitha Nair', hospital: 'Rainbow Hospital', bloodGroup: 'O+', type: 'Whole Blood' },
  { date: '2025-03-05', time: '11:30 AM', patientName: 'Dinesh Gupta', hospital: 'Gandhi Hospital', bloodGroup: 'O+', type: 'Single Donor Plasma' },
  { date: '2025-01-15', time: '10:00 AM', patientName: 'Meena Joshi', hospital: 'Yashoda Hospital', bloodGroup: 'O+', type: 'Whole Blood' },
  { date: '2024-11-20', time: '02:00 PM', patientName: 'Arun Prakash', hospital: 'Care Hospital', bloodGroup: 'O+', type: 'Platelet' },
  { date: '2024-09-10', time: '09:30 AM', patientName: 'Neelam Desai', hospital: "Nizam's Institute", bloodGroup: 'O+', type: 'Whole Blood' },
];

// ─── Risk Alerts ───
export const RISK_ALERTS = [
  { id: 1, patientName: 'Ravi Kumar', bloodGroup: 'O+', hospital: "Nizam's Institute, Hyderabad", distance: '3.2 km', deadline: '3 days', urgency: 'High', matchScore: 110 },
  { id: 2, patientName: 'Fatima Begum', bloodGroup: 'O+', hospital: 'KIMS Hospital, Secunderabad', distance: '5.8 km', deadline: '5 days', urgency: 'Medium', matchScore: 105 },
  { id: 3, patientName: 'Venkatesh Rao', bloodGroup: 'A+', hospital: 'Apollo Hospitals, Hyderabad', distance: '8.1 km', deadline: '2 days', urgency: 'Critical', matchScore: 98 },
];

// ─── Leaderboard (dataset-derived: top donors from CSV) ───
export const LEADERBOARD = [
  { rank: 1, initials: 'AK', name: 'Arjun Kumar', donations: 14, bloodGroup: 'O+', city: 'Hyderabad', score: 92 },
  { rank: 2, initials: 'SR', name: 'Sahana Reddy', donations: 12, bloodGroup: 'B+', city: 'Chennai', score: 90 },
  { rank: 3, initials: 'RS', name: 'Rajesh Sharma', donations: 11, bloodGroup: 'A+', city: 'Mumbai', score: 88 },
  { rank: 4, initials: 'MN', name: 'Meena Nair', donations: 10, bloodGroup: 'AB+', city: 'Bengaluru', score: 87 },
  { rank: 5, initials: 'VP', name: 'Venkat Patel', donations: 9, bloodGroup: 'O-', city: 'Delhi', score: 85 },
  { rank: 6, initials: 'KV', name: 'Kavya Verma', donations: 8, bloodGroup: 'A-', city: 'Hyderabad', score: 84 },
  { rank: 7, initials: 'SM', name: 'Suresh Mishra', donations: 7, bloodGroup: 'B-', city: 'Pune', score: 82 },
  { rank: 8, initials: 'AJ', name: 'Anita Joshi', donations: 6, bloodGroup: 'O+', city: 'Kolkata', score: 80 },
  { rank: 9, initials: 'PK', name: 'Prakash Kumar', donations: 5, bloodGroup: 'AB-', city: 'Jaipur', score: 78 },
  { rank: 10, initials: 'RG', name: 'Renu Gupta', donations: 4, bloodGroup: 'B+', city: 'Ahmedabad', score: 75 },
];

// ─── Rewards & Certificates ───
export const MILESTONE_REWARDS = [
  { donations: 1, title: 'First Donation Certificate', icon: '📜', unlocked: true },
  { donations: 3, title: 'Bronze Life Saver', icon: '🥉', unlocked: true, partner: 'Swiggy - ₹100 voucher', partnerLogo: '🍕' },
  { donations: 5, title: 'Silver Champion', icon: '🥈', unlocked: true, partner: 'Amazon Pay - ₹250 voucher', partnerLogo: '🛒' },
  { donations: 10, title: 'Gold Hero', icon: '🥇', unlocked: true, partner: 'Flipkart - ₹500 voucher', partnerLogo: '🛍️' },
  { donations: 15, title: 'Platinum Legend', icon: '💎', unlocked: false, partner: 'Taj Hotel - Weekend stay', partnerLogo: '🏨' },
  { donations: 25, title: 'Diamond Guardian', icon: '👑', unlocked: false, partner: 'Vistara - Free flight voucher', partnerLogo: '✈️' },
];

export const CERTIFICATE_TEXT = {
  1: 'Certificate of Life Saving\nPresented to\nfor your first blood donation\n"You gave the gift of life."',
  3: 'Bronze Life Saver Award\nFor completing 3 successful transfusions\n"Every drop counts, and you\'ve given three times."',
  5: 'Silver Champion Award\nFor completing 5 successful transfusions\n"Your consistent generosity saves lives."',
  10: 'Gold Hero Award\nFor completing 10 successful transfusions\n"You are a true hero in our community."',
};

// ─── Patient Data ───
export const CURRENT_PATIENT = {
  id: 'PT-2891',
  name: 'Ravi Kumar',
  initials: 'RK',
  phone: '+91 98765 12345',
  city: 'Hyderabad',
  age: 45,
  bloodGroup: 'O Positive',
  bloodGroupShort: 'O+',
  hospital: "Nizam's Institute, Hyderabad",
  lastTransfusionDate: '2026-05-10',
  nextTransfusionDate: '2026-06-10',
  avgGapBetweenTransfusions: '30 days',
  daysUntilNext: 3,
  activeDonors: 5,
  totalPanel: 10,
  riskLevel: 'Safe',
};

// ─── Admin Stats (dataset-derived) ───
export const ADMIN_STATS = {
  totalPatients: 84,
  totalDonors: 6949,
  activeDonors: 6464,
  eligibleDonors: 6464,
  highRiskCount: 569,
  totalTransfusionsThisMonth: 847,
  totalPanels: 84,
  avgMatchTime: '18s',
};

// ─── Blood Group Demand (based on dataset blood group distribution) ───
export const BLOOD_DEMAND = [
  { bloodGroup: 'O Positive', patients: 1963, shortage: true, severity: 'High' },
  { bloodGroup: 'O Negative', patients: 120, shortage: true, severity: 'Critical' },
  { bloodGroup: 'A Positive', patients: 879, shortage: false, severity: 'Moderate' },
  { bloodGroup: 'A Negative', patients: 53, shortage: true, severity: 'High' },
  { bloodGroup: 'B Positive', patients: 1481, shortage: false, severity: 'Low' },
  { bloodGroup: 'B Negative', patients: 94, shortage: true, severity: 'High' },
  { bloodGroup: 'AB Positive', patients: 353, shortage: false, severity: 'Low' },
  { bloodGroup: 'AB Negative', patients: 35, shortage: true, severity: 'Critical' },
];

// ─── AI Insights ───
export const AI_INSIGHTS = [
  { icon: '🔴', type: 'critical', text: 'Recruit 50 O+ donors in Hyderabad — 20 patients may face shortages within 15 days.' },
  { icon: '🟡', type: 'warning', text: '200 donors become eligible next week — schedule outreach campaign.' },
  { icon: '🟢', type: 'good', text: 'AB+ supply is stable for the next 30 days across all regions.' },
  { icon: '🔵', type: 'info', text: 'Churn model predicts 23 high-risk donors in Vijayawada — recommend Telugu re-engagement.' },
];

// ─── City Churn Data (for heatmap — dataset-derived) ───
export const CITY_CHURN_DATA = [
  { city: 'Hyderabad', value: 89, lat: 17.385, lon: 78.486, state: 'Telangana', alerts: 3 },
  { city: 'Warangal', value: 45, lat: 17.978, lon: 79.594, state: 'Telangana', alerts: 1 },
  { city: 'Nizamabad', value: 32, lat: 18.672, lon: 78.094, state: 'Telangana', alerts: 0 },
  { city: 'Vijayawada', value: 67, lat: 16.506, lon: 80.648, state: 'Andhra Pradesh', alerts: 5 },
  { city: 'Visakhapatnam', value: 54, lat: 17.686, lon: 83.218, state: 'Andhra Pradesh', alerts: 2 },
  { city: 'Guntur', value: 38, lat: 16.306, lon: 80.436, state: 'Andhra Pradesh', alerts: 1 },
  { city: 'Chennai', value: 54, lat: 13.082, lon: 80.270, state: 'Tamil Nadu', alerts: 4 },
  { city: 'Coimbatore', value: 28, lat: 11.016, lon: 76.955, state: 'Tamil Nadu', alerts: 0 },
  { city: 'Madurai', value: 22, lat: 9.925, lon: 78.119, state: 'Tamil Nadu', alerts: 1 },
  { city: 'Mumbai', value: 43, lat: 19.076, lon: 72.877, state: 'Maharashtra', alerts: 6 },
  { city: 'Pune', value: 28, lat: 18.520, lon: 73.856, state: 'Maharashtra', alerts: 1 },
  { city: 'Nagpur', value: 13, lat: 21.145, lon: 79.088, state: 'Maharashtra', alerts: 1 },
  { city: 'Delhi', value: 38, lat: 28.613, lon: 77.209, state: 'Delhi', alerts: 7 },
  { city: 'New Delhi', value: 42, lat: 28.704, lon: 77.102, state: 'Delhi', alerts: 3 },
  { city: 'Bengaluru', value: 31, lat: 12.971, lon: 77.594, state: 'Karnataka', alerts: 2 },
  { city: 'Mysuru', value: 18, lat: 12.295, lon: 76.639, state: 'Karnataka', alerts: 0 },
  { city: 'Kolkata', value: 22, lat: 22.572, lon: 88.363, state: 'West Bengal', alerts: 3 },
  { city: 'Howrah', value: 16, lat: 22.595, lon: 88.263, state: 'West Bengal', alerts: 1 },
  { city: 'Ahmedabad', value: 19, lat: 23.022, lon: 72.571, state: 'Gujarat', alerts: 1 },
  { city: 'Surat', value: 10, lat: 21.170, lon: 72.831, state: 'Gujarat', alerts: 0 },
  { city: 'Jaipur', value: 17, lat: 26.912, lon: 75.787, state: 'Rajasthan', alerts: 2 },
  { city: 'Jodhpur', value: 12, lat: 26.238, lon: 73.024, state: 'Rajasthan', alerts: 0 },
  { city: 'Lucknow', value: 15, lat: 26.846, lon: 80.946, state: 'Uttar Pradesh', alerts: 0 },
  { city: 'Kanpur', value: 18, lat: 26.449, lon: 80.331, state: 'Uttar Pradesh', alerts: 1 },
  { city: 'Agra', value: 11, lat: 27.176, lon: 78.008, state: 'Uttar Pradesh', alerts: 0 },
  { city: 'Bhopal', value: 14, lat: 23.259, lon: 77.412, state: 'Madhya Pradesh', alerts: 1 },
  { city: 'Indore', value: 16, lat: 22.719, lon: 75.857, state: 'Madhya Pradesh', alerts: 0 },
  { city: 'Kochi', value: 11, lat: 9.931, lon: 76.267, state: 'Kerala', alerts: 1 },
  { city: 'Thiruvananthapuram', value: 14, lat: 8.524, lon: 76.936, state: 'Kerala', alerts: 0 },
  { city: 'Patna', value: 9, lat: 25.594, lon: 85.137, state: 'Bihar', alerts: 1 },
  { city: 'Chandigarh', value: 16, lat: 30.733, lon: 76.779, state: 'Chandigarh', alerts: 0 },
  { city: 'Bhubaneswar', value: 15, lat: 20.296, lon: 85.824, state: 'Orissa', alerts: 0 },
  { city: 'Guwahati', value: 13, lat: 26.144, lon: 91.736, state: 'Assam', alerts: 0 },
  { city: 'Srinagar', value: 10, lat: 34.083, lon: 74.797, state: 'Jammu and Kashmir', alerts: 0 },
  { city: 'Ranchi', value: 11, lat: 23.344, lon: 85.309, state: 'Jharkhand', alerts: 0 },
  { city: 'Dehradun', value: 12, lat: 30.316, lon: 78.032, state: 'Uttaranchal', alerts: 0 },
  { city: 'Raipur', value: 10, lat: 21.251, lon: 81.629, state: 'Chhattisgarh', alerts: 0 },
];

// ─── India State-Level Heatmap Data (for choropleth) ───
export const STATE_HEATMAP_DATA = [
  { state: 'Andhra Pradesh', churn: 67, donors: 423, alerts: 5 },
  { state: 'Arunachal Pradesh', churn: 12, donors: 52, alerts: 0 },
  { state: 'Assam', churn: 28, donors: 189, alerts: 2 },
  { state: 'Bihar', churn: 42, donors: 312, alerts: 4 },
  { state: 'Chhattisgarh', churn: 31, donors: 178, alerts: 1 },
  { state: 'Delhi', churn: 38, donors: 521, alerts: 7 },
  { state: 'Goa', churn: 15, donors: 89, alerts: 0 },
  { state: 'Gujarat', churn: 35, donors: 412, alerts: 3 },
  { state: 'Haryana', churn: 29, donors: 256, alerts: 1 },
  { state: 'Himachal Pradesh', churn: 18, donors: 112, alerts: 0 },
  { state: 'Jharkhand', churn: 33, donors: 165, alerts: 2 },
  { state: 'Karnataka', churn: 31, donors: 489, alerts: 2 },
  { state: 'Kerala', churn: 22, donors: 298, alerts: 1 },
  { state: 'Madhya Pradesh', churn: 39, donors: 345, alerts: 3 },
  { state: 'Maharashtra', churn: 43, donors: 678, alerts: 6 },
  { state: 'Manipur', churn: 14, donors: 61, alerts: 0 },
  { state: 'Meghalaya', churn: 11, donors: 48, alerts: 0 },
  { state: 'Mizoram', churn: 9, donors: 35, alerts: 0 },
  { state: 'Nagaland', churn: 10, donors: 42, alerts: 0 },
  { state: 'Orissa', churn: 27, donors: 198, alerts: 1 },
  { state: 'Punjab', churn: 34, donors: 278, alerts: 2 },
  { state: 'Rajasthan', churn: 41, donors: 365, alerts: 4 },
  { state: 'Sikkim', churn: 7, donors: 28, alerts: 0 },
  { state: 'Tamil Nadu', churn: 54, donors: 534, alerts: 4 },
  { state: 'Telangana', churn: 89, donors: 612, alerts: 3 },
  { state: 'Tripura', churn: 13, donors: 55, alerts: 0 },
  { state: 'Uttar Pradesh', churn: 46, donors: 789, alerts: 8 },
  { state: 'Uttaranchal', churn: 20, donors: 134, alerts: 1 },
  { state: 'West Bengal', churn: 37, donors: 401, alerts: 3 },
  { state: 'Andaman and Nicobar', churn: 5, donors: 18, alerts: 0 },
  { state: 'Chandigarh', churn: 16, donors: 72, alerts: 0 },
  { state: 'Jammu and Kashmir', churn: 25, donors: 156, alerts: 1 },
  { state: 'Puducherry', churn: 17, donors: 68, alerts: 0 },
];

// ─── Blood Bank Locations (for map markers) ───
export const BLOOD_BANK_LOCATIONS = [
  { id: 'BB-001', name: "Nizam's Institute of Medical Sciences", city: 'Hyderabad', lat: 17.3850, lon: 78.4860, units: 120, status: 'critical', phone: '040-2348-9000' },
  { id: 'BB-002', name: 'Apollo Hospitals', city: 'Hyderabad', lat: 17.4156, lon: 78.4707, units: 85, status: 'moderate', phone: '040-2360-7777' },
  { id: 'BB-003', name: 'KIMS Hospital', city: 'Secunderabad', lat: 17.4399, lon: 78.4983, units: 62, status: 'moderate', phone: '040-4488-5000' },
  { id: 'BB-004', name: 'Gandhi Hospital', city: 'Hyderabad', lat: 17.4220, lon: 78.5130, units: 45, status: 'low', phone: '040-2320-1234' },
  { id: 'BB-005', name: 'Yashoda Hospitals', city: 'Hyderabad', lat: 17.4270, lon: 78.4410, units: 93, status: 'moderate', phone: '040-4567-8000' },
  { id: 'BB-006', name: 'AIIMS Delhi', city: 'Delhi', lat: 28.5672, lon: 77.2100, units: 200, status: 'moderate', phone: '011-2656-6000' },
  { id: 'BB-007', name: 'Max Super Speciality Hospital', city: 'Delhi', lat: 28.5972, lon: 77.2410, units: 78, status: 'low', phone: '011-2651-5050' },
  { id: 'BB-008', name: 'Sir Ganga Ram Hospital', city: 'Delhi', lat: 28.6353, lon: 77.1949, units: 110, status: 'moderate', phone: '011-2575-0000' },
  { id: 'BB-009', name: 'Tata Memorial Hospital', city: 'Mumbai', lat: 19.0172, lon: 72.8398, units: 55, status: 'critical', phone: '022-2417-7000' },
  { id: 'BB-010', name: 'KEM Hospital', city: 'Mumbai', lat: 18.9965, lon: 72.8347, units: 90, status: 'moderate', phone: '022-2410-7000' },
  { id: 'BB-011', name: 'Lilavati Hospital', city: 'Mumbai', lat: 19.0456, lon: 72.8263, units: 42, status: 'low', phone: '022-2675-1000' },
  { id: 'BB-012', name: 'Narayana Health', city: 'Bengaluru', lat: 12.9344, lon: 77.6100, units: 135, status: 'moderate', phone: '080-7122-2000' },
  { id: 'BB-013', name: 'Manipal Hospital', city: 'Bengaluru', lat: 12.9716, lon: 77.5946, units: 72, status: 'low', phone: '080-2502-4444' },
  { id: 'BB-014', name: 'Apollo Hospitals Chennai', city: 'Chennai', lat: 13.0198, lon: 80.2410, units: 88, status: 'moderate', phone: '044-2829-3333' },
  { id: 'BB-015', name: 'Fortis Malar Hospital', city: 'Chennai', lat: 13.0565, lon: 80.2446, units: 34, status: 'critical', phone: '044-4289-2222' },
  { id: 'BB-016', name: 'PGIMER Chandigarh', city: 'Chandigarh', lat: 30.7624, lon: 76.7725, units: 160, status: 'moderate', phone: '0172-275-6000' },
  { id: 'BB-017', name: 'Ruby General Hospital', city: 'Kolkata', lat: 22.5570, lon: 88.3500, units: 48, status: 'low', phone: '033-2486-3200' },
  { id: 'BB-018', name: 'Seth Sukhlal Karnani Memorial Hospital', city: 'Kolkata', lat: 22.5410, lon: 88.3587, units: 65, status: 'moderate', phone: '033-2226-7000' },
  { id: 'BB-019', name: 'Jehangir Hospital', city: 'Pune', lat: 18.5204, lon: 73.8567, units: 57, status: 'moderate', phone: '020-6689-1000' },
  { id: 'BB-020', name: 'Sawai Man Singh Hospital', city: 'Jaipur', lat: 26.8988, lon: 75.8156, units: 105, status: 'low', phone: '0141-256-6251' },
  { id: 'BB-021', name: 'Civil Hospital Ahmedabad', city: 'Ahmedabad', lat: 23.0540, lon: 72.5840, units: 76, status: 'moderate', phone: '079-2268-3000' },
  { id: 'BB-022', name: 'Sanjay Gandhi Post Graduate Institute', city: 'Lucknow', lat: 26.8630, lon: 80.9880, units: 92, status: 'moderate', phone: '0522-266-8700' },
  { id: 'BB-023', name: 'AIIMS Bhopal', city: 'Bhopal', lat: 23.2410, lon: 77.4130, units: 68, status: 'low', phone: '0755-298-2000' },
  { id: 'BB-024', name: 'King George Hospital', city: 'Visakhapatnam', lat: 17.7240, lon: 83.3020, units: 52, status: 'critical', phone: '0891-256-5656' },
  { id: 'BB-025', name: 'Govt Medical College Hospital', city: 'Vijayawada', lat: 16.5110, lon: 80.6350, units: 38, status: 'critical', phone: '0866-257-9000' },
  { id: 'BB-026', name: 'Amrita Institute of Medical Sciences', city: 'Kochi', lat: 10.0310, lon: 76.3390, units: 110, status: 'moderate', phone: '0484-285-2000' },
  { id: 'BB-027', name: 'AIIMS Nagpur', city: 'Nagpur', lat: 21.1450, lon: 79.0880, units: 44, status: 'low', phone: '0712-224-6000' },
  { id: 'BB-028', name: 'AIIMS Patna', city: 'Patna', lat: 25.5940, lon: 85.1370, units: 71, status: 'moderate', phone: '0612-220-2000' },
  { id: 'BB-029', name: 'KEM Hospital Pune', city: 'Pune', lat: 18.5090, lon: 73.8560, units: 33, status: 'critical', phone: '020-2633-0000' },
  { id: 'BB-030', name: 'Government Medical College & Hospital', city: 'Nagpur', lat: 21.1360, lon: 79.0650, units: 40, status: 'moderate', phone: '0712-274-7000' },
];

// ─── Emergency Alerts ───
export const EMERGENCY_ALERTS = [
  { id: 'EA-001', patient: 'Venkatesh Rao', blood: 'A+', hospital: 'Apollo, Hyderabad', time: '2 mins ago', distance: '3.2 km', status: 'active', daysLeft: 1, urgency: 'Critical' },
  { id: 'EA-002', patient: 'Kavita Iyer', blood: 'O-', hospital: 'KIMS, Secunderabad', time: '5 mins ago', distance: '2.1 km', status: 'active', daysLeft: 1, urgency: 'Critical' },
  { id: 'EA-003', patient: 'Sunita Sharma', blood: 'O-', hospital: 'KIMS, Secunderabad', time: '15 mins ago', distance: '5.8 km', status: 'active', daysLeft: 2, urgency: 'High' },
  { id: 'EA-004', patient: 'Mohan Reddy', blood: 'B+', hospital: 'Gandhi, Hyderabad', time: '1 hour ago', distance: '7.1 km', status: 'active', daysLeft: 3, urgency: 'High' },
  { id: 'EA-005', patient: 'Ravi Kumar', blood: 'O+', hospital: "Nizam's, Hyderabad", time: '2 hours ago', distance: '4.5 km', status: 'active', daysLeft: 5, urgency: 'Medium' },
  { id: 'EA-006', patient: 'Priya Sharma', blood: 'A+', hospital: 'Yashoda, Secunderabad', time: '3 hours ago', distance: '6.2 km', status: 'resolved', daysLeft: 0, urgency: 'Low' },
  { id: 'EA-007', patient: 'Arjun Reddy', blood: 'AB+', hospital: 'Care, Hyderabad', time: '5 hours ago', distance: '8.0 km', status: 'resolved', daysLeft: 0, urgency: 'Low' },
];

// ─── FAQ for ChatBot ───
export const FAQ_DATA = [
  { q: 'When can I donate blood next?', a: 'You can donate whole blood every 56 days (about 2 months) in India. For platelet donation, it\'s 7 days. Check your dashboard for your personalized next eligible date!' },
  { q: 'How do I check my eligibility?', a: 'Your eligibility status is shown on your dashboard. Generally, you must be 18-65 years old, weigh at least 50 kg, be healthy on donation day, and have sufficient hemoglobin levels.' },
  { q: 'What is the Reliability Score?', a: 'Your Reliability Score is calculated based on response rate, donation frequency, eligibility maintenance, and missed commitments. Higher scores mean you\'re a more reliable donor!' },
  { q: 'How do I get rewards?', a: 'You earn certificates for every donation! Milestone rewards unlock at 1, 3, 5, 10, 15, and 25 donations. Partner vouchers from Swiggy, Amazon, Flipkart, and more are available at milestones.' },
  { q: 'What should I do before donating?', a: 'Stay hydrated, eat iron-rich foods (spinach, lentils), get good sleep, and avoid alcohol 24 hours before donation. Bring your government ID to the donation center.' },
  { q: 'How does the leaderboard work?', a: 'The leaderboard ranks donors based on total lifetime donations. The more you donate, the higher your rank. Top donors get special recognition and badges!' },
  { q: 'What is the Risk Alert section?', a: 'Risk Alerts notify you when a nearby patient urgently needs your blood type. You\'ll see the hospital name, distance, and deadline to respond. Your quick response can save a life!' },
  { q: 'How do I contact support?', a: 'You can reach the Blood Warriors Foundation team through your dashboard or contact your nearest blood bank. For urgent matters, use the Emergency Assistance button.' },
];

// ─── Donor Reliability Breakdown (for the Reliability Engine UI) ───
export const RELIABILITY_BREAKDOWN = {
  score: 92,
  breakdown: [
    { name: 'Base', weight: 0.10, raw: 60.0, weighted: 6.0 },
    { name: 'Frequency', weight: 0.25, raw: 28.0, weighted: 7.0 },
    { name: 'Recency', weight: 0.25, raw: 93.5, weighted: 23.4 },
    { name: 'Response Ratio', weight: 0.15, raw: 81.3, weighted: 12.2 },
    { name: 'Consistency', weight: 0.15, raw: 76.0, weighted: 11.4 },
    { name: 'Eligibility', weight: 0.10, raw: 100.0, weighted: 10.0 },
  ],
  explanation: 'You are among the most reliable donors. Exceptional consistency and recency.',
};

// ─── Blood Group Comparison (for patients to compare donors) ───
export const BLOOD_GROUP_COMPARISON = {
  bloodGroup: 'O Positive',
  total: 12,
  donors: [
    { donorId: 'BB-1001', donorName: 'Arjun Kumar', initials: 'AK', bloodGroup: 'O+', city: 'Hyderabad', donations: 14, engineScore: 92, explanation: 'Most reliable donor. Exceptional consistency.' },
    { donorId: 'BB-1002', donorName: 'Sahana Reddy', initials: 'SR', bloodGroup: 'O+', city: 'Chennai', donations: 12, engineScore: 88, explanation: 'Highly reliable. Consistent donation history.' },
    { donorId: 'BB-1003', donorName: 'Rajesh Sharma', initials: 'RS', bloodGroup: 'O+', city: 'Mumbai', donations: 11, engineScore: 85, explanation: 'Good reliability. Recent donations help.' },
    { donorId: 'BB-1004', donorName: 'Meena Nair', initials: 'MN', bloodGroup: 'O+', city: 'Bengaluru', donations: 8, engineScore: 76, explanation: 'Moderate reliability. More donations needed.' },
  ],
};

// ─── Sample donor users for search ───
export const DONOR_USERS = [
  { id: 'BB-1001', name: 'Arjun Kumar', initials: 'AK', bloodGroup: 'O+', city: 'Hyderabad', donations: 14, score: 92, active: true },
  { id: 'BB-1002', name: 'Sahana Reddy', initials: 'SR', bloodGroup: 'B+', city: 'Chennai', donations: 12, score: 90, active: true },
  { id: 'BB-1003', name: 'Rajesh Sharma', initials: 'RS', bloodGroup: 'A+', city: 'Mumbai', donations: 11, score: 88, active: true },
  { id: 'BB-1004', name: 'Meena Nair', initials: 'MN', bloodGroup: 'AB+', city: 'Bengaluru', donations: 10, score: 87, active: false },
  { id: 'BB-1005', name: 'Venkat Patel', initials: 'VP', bloodGroup: 'O-', city: 'Delhi', donations: 9, score: 85, active: true },
  { id: 'BB-1006', name: 'Kavya Verma', initials: 'KV', bloodGroup: 'A-', city: 'Hyderabad', donations: 8, score: 84, active: true },
  { id: 'BB-1007', name: 'Suresh Mishra', initials: 'SM', bloodGroup: 'B-', city: 'Pune', donations: 7, score: 82, active: false },
  { id: 'BB-1008', name: 'Anita Joshi', initials: 'AJ', bloodGroup: 'O+', city: 'Kolkata', donations: 6, score: 80, active: true },
  { id: 'BB-1009', name: 'Prakash Kumar', initials: 'PK', bloodGroup: 'AB-', city: 'Jaipur', donations: 5, score: 78, active: true },
  { id: 'BB-1010', name: 'Renu Gupta', initials: 'RG', bloodGroup: 'B+', city: 'Ahmedabad', donations: 4, score: 75, active: true },
];
