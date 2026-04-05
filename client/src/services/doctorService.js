import axios from 'axios';

const API_URL = 'http://localhost:5011/api/doctors';

const getQueue = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/queue`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const nextPatient = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_URL}/next`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const updateStatus = async (status) => {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_URL}/status`, { status }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const finishConsultation = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_URL}/finish`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const getHistory = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/history`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const getStats = async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const addPrescription = async (prescriptionData) => {
    const token = localStorage.getItem('token');
    const response = await axios.post('http://localhost:5011/api/prescriptions', prescriptionData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

const doctorService = {
  getQueue,
  nextPatient,
  updateStatus,
  finishConsultation,
  getHistory,
  getStats,
  addPrescription
};

export default doctorService;
