import axios from 'axios';

const API_URL = 'http://localhost:5011/api/auth';

const login = async (email, password) => {
  const response = await axios.post(`${API_URL}/login`, {
    email,
    password,
  });

  if (response.data.success) {
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('role', response.data.role);
  }

  return response.data;
};

const register = async (name, email, password, role, phone, ageGroup) => {
  const response = await axios.post(`${API_URL}/register`, {
    name,
    email,
    password,
    role,
    phone,
    ageGroup,
  });

  if (response.data.success) {
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('role', response.data.role);
  }

  return response.data;
};

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
};

const getCurrentUser = () => {
  return {
    token: localStorage.getItem('token'),
    role: localStorage.getItem('role')
  };
};

const authService = {
  login,
  register,
  logout,
  getCurrentUser,
};

export default authService;
