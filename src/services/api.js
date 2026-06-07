/**
 * API Service Layer for BloodBridge Sentinel
 * Connects frontend to the FastAPI backend.
 * Falls back to mock data when the server is unavailable (for development flexibility).
 */

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const API = {
  base: API_BASE,

  async request(endpoint, options = {}) {
    const url = `${this.base}${endpoint}`;
    const config = {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    };
    try {
      const res = await fetch(url, config);
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `Request failed: ${res.status}`);
      return data;
    } catch (err) {
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        throw new Error('Server unavailable. Make sure the backend is running on port 8000.');
      }
      throw err;
    }
  },

  // ─── Health ───
  async health() {
    return this.request('/api/health');
  },

  // ─── Auth ───
  async signup(userData) {
    const res = await this.request('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return res.user;
  },

  async login(phone, password) {
    const res = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    });
    return res.user;
  },

  async getProfile(userId) {
    const res = await this.request(`/api/auth/profile/${userId}`);
    return res.user;
  },

  async updateProfile(userId, updates) {
    const res = await this.request(`/api/auth/profile/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return res.user;
  },

  async uploadDocument(userId, file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await this.request(`/api/auth/upload/${userId}`, {
      method: 'POST',
      headers: {},
      body: formData,
    });
    return res;
  },

  // ─── Donor ───
  async getDonorDashboard(donorId) {
    const res = await this.request(`/api/donor/dashboard/${donorId}`);
    return res.data;
  },

  async getDonationHistory(donorId) {
    const res = await this.request(`/api/donor/history/${donorId}`);
    return res.data;
  },

  async getLeaderboard() {
    const res = await this.request('/api/donor/leaderboard');
    return res.data;
  },

  async getRiskAlerts() {
    const res = await this.request('/api/donor/risk-alerts');
    return res.data;
  },

  async getRewards(donorId) {
    const res = await this.request(`/api/donor/rewards/${donorId}`);
    return res.data;
  },

  async getCertificate(donationCount) {
    const res = await this.request(`/api/donor/certificate/${donationCount}`);
    return res.data;
  },

  async recordDonation(donorId, patientName, hospital) {
    const params = new URLSearchParams();
    if (patientName) params.append('patient_name', patientName);
    if (hospital) params.append('hospital', hospital);
    const res = await this.request(`/api/donor/donate/${donorId}?${params}`, {
      method: 'POST',
    });
    return res.data;
  },

  // ─── Patient ───
  async getPatientDashboard(patientId) {
    const res = await this.request(`/api/patient/dashboard/${patientId}`);
    return res.data;
  },

  async getDonorBridge(patientId) {
    const res = await this.request(`/api/patient/bridge/${patientId}`);
    return res.data;
  },

  async getTransfusionHistory(patientId) {
    const res = await this.request(`/api/patient/history/${patientId}`);
    return res.data;
  },

  async sendEmergency(patientId, bloodGroup, hospital) {
    const res = await this.request('/api/patient/emergency', {
      method: 'POST',
      body: JSON.stringify({ patientId, bloodGroup, hospital }),
    });
    return res.data;
  },

  // ─── Admin ───
  async getAdminStats() {
    const res = await this.request('/api/admin/stats');
    return res.data;
  },

  async getBloodDemand() {
    const res = await this.request('/api/admin/blood-demand');
    return res.data;
  },

  async getAIInsights() {
    const res = await this.request('/api/admin/ai-insights');
    return res.data;
  },

  async getStateHeatmap() {
    const res = await this.request('/api/admin/state-heatmap');
    return res.data;
  },

  async getCityChurn() {
    const res = await this.request('/api/admin/city-churn');
    return res.data;
  },

  async getEmergencyAlerts() {
    const res = await this.request('/api/admin/emergency-alerts');
    return res.data;
  },

  async searchDonors(params = {}) {
    const qs = new URLSearchParams();
    if (params.q) qs.append('q', params.q);
    if (params.bloodGroup) qs.append('bloodGroup', params.bloodGroup);
    if (params.city) qs.append('city', params.city);
    if (params.minScore) qs.append('minScore', params.minScore);
    const res = await this.request(`/api/admin/donors/search?${qs}`);
    return res.data;
  },

  async getFAQ() {
    const res = await this.request('/api/admin/faq');
    return res.data;
  },

  // ─── Reliability Engine ───
  async getReliabilityBreakdown(donorId) {
    const res = await this.request(`/api/reliability/${donorId}`);
    return res.data;
  },

  async compareDonorsByBloodGroup(bloodGroup, limit = 20) {
    const res = await this.request(`/api/reliability/compare/blood-group/${bloodGroup}?limit=${limit}`);
    return res;
  },

  // ─── Matching (Auto Panel Builder) ───
  async runMatching(bloodGroup = '', maxDonors = 8) {
    const params = new URLSearchParams();
    if (bloodGroup) params.append('bloodGroup', bloodGroup);
    params.append('maxDonors', maxDonors);
    const res = await this.request(`/api/matching/run?${params}`, {
      method: 'POST',
    });
    return res;
  },

  async getMatchResults(bloodGroup = '') {
    const params = new URLSearchParams();
    if (bloodGroup) params.append('bloodGroup', bloodGroup);
    const res = await this.request(`/api/matching/results?${params}`);
    return res;
  },
};

export default API;
