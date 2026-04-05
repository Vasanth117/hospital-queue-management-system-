import axios from 'axios';

const API_URL = 'http://localhost:5011/api/admin';

const getStats = async () => {
  const token = localStorage.getItem('token');
  const response = await axios.get(`${API_URL}/stats`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

const getDoctors = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/doctors`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const searchPatients = async (query) => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/patients/search?query=${query}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const priorityOverride = async (tokenId) => {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_URL}/priority/${tokenId}`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const getAnalytics = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/analytics`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const registerDoctor = async (doctorData) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(`${API_URL}/doctors`, doctorData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const removeDoctor = async (id) => {
    const token = localStorage.getItem('token');
    const response = await axios.delete(`${API_URL}/doctors/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const getPatients = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/patients`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const getEngagementStats = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:5011/api/engagement', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const adminService = {
  getStats,
  getDoctors,
  getPatients,
  searchPatients,
  priorityOverride,
  getAnalytics,
  registerDoctor,
  removeDoctor,
  getEngagementStats
};

export default adminService;
