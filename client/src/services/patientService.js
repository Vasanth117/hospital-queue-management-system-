import axios from 'axios';

const API_URL = 'http://localhost:5011/api/patients';

const registerToken = async (patientData) => {
    const token = localStorage.getItem('token');
    // Using simple POST; if authenticated, add Bearer
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await axios.post(`${API_URL}/register`, patientData, { headers });
    return response.data;
};

const getTokenStatus = async (tokenId) => {
    const response = await axios.get(`${API_URL}/token/${tokenId}`);
    return response.data;
};

const getLatestToken = async () => {
    const token = localStorage.getItem('token');
    if (!token) return { success: true, data: null };
    const response = await axios.get(`${API_URL}/me/token`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const saveEngagement = async (engagementData) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(`${API_URL}/engagement`, engagementData, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const cancelToken = async (tokenId) => {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_URL}/cancel/${tokenId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const submitFeedback = async (feedbackData) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(`http://localhost:5011/api/feedback`, feedbackData, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const getPrescriptions = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:5011/api/prescriptions/my', {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const getGlobalStats = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:5011/api/admin/stats', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data;
};

const getPatientProfile = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/me/profile`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const patientService = {
  registerToken,
  getTokenStatus,
  getLatestToken,
  saveEngagement,
  cancelToken,
  submitFeedback,
  getPrescriptions,
  getGlobalStats,
  getPatientProfile
};

export default patientService;
