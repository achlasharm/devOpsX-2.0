// API Service wrapper for backend communications

const API_BASE = window.location.hostname === 'localhost' 
  ? 'http://localhost:5001/api'
  : '/api'; // Fallback to relative path for production ingress mapping

/**
 * Perform an HTTP Request to the backend API.
 * @param {string} endpoint - API route (e.g. '/auth/login')
 * @param {string} method - HTTP Verb
 * @param {object} body - Payload
 */
const request = async (endpoint, method = 'GET', body = null) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error(`API Request failed: ${error.message}`);
    throw error;
  }
};

export const api = {
  // Auth API
  register: (userData) => request('/auth/register', 'POST', userData),
  login: (credentials) => request('/auth/login', 'POST', credentials),
  getProfile: () => request('/auth/me', 'GET'),

  // Tasks API
  getTasks: (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach((key) => {
      if (filters[key]) params.append(key, filters[key]);
    });
    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return request(`/tasks${queryStr}`, 'GET');
  },
  getTask: (id) => request(`/tasks/${id}`, 'GET'),
  createTask: (taskData) => request('/tasks', 'POST', taskData),
  updateTask: (id, taskData) => request(`/tasks/${id}`, 'PUT', taskData),
  deleteTask: (id) => request(`/tasks/${id}`, 'DELETE'),
};
