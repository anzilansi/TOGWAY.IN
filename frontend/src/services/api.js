// Base API Client
const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const { hostname, port, protocol } = window.location;
    // When served via Live Server on port 5500 or direct file protocol, target Spring Boot backend on same host (localhost or LAN IP)
    if (protocol === 'file:' || port === '5500' || port === '3000' || port === '8080') {
      const targetHost = hostname || 'localhost';
      return `http://${targetHost}:8080/api`;
    }
  }
  return '/api';
};

const API_BASE_URL = getApiBaseUrl();

export const getAuthToken = () => {
  return localStorage.getItem('togway_token');
};

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('togway_token', token);
  } else {
    localStorage.removeItem('togway_token');
  }
};

export const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (err) {
    throw new Error('Backend server is unreachable or offline.');
  }

  if (response.status === 401 && endpoint.startsWith('/admin')) {
    setAuthToken(null);
    localStorage.removeItem('togway_admin');
    if (typeof window !== 'undefined' && window.location.hash) {
      window.location.hash = '#/admin/login';
    }
    throw new Error('Session expired. Please log in again.');
  }

  const contentType = response.headers.get('content-type');
  let data = null;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else if (response.status !== 204) {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg = (data && data.message) || (data && data.error) || 'Request failed';
    throw new Error(errorMsg);
  }

  return data;
};

export const uploadImage = async (file) => {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${API_BASE_URL}/admin/upload`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.url) return data.url;
    }
  } catch (e) {
    console.warn('Backend upload unavailable, using client preview:', e);
  }

  // Fallback to client-side Data URL for instant offline editing
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
