const API_BASE_URL = 'http://localhost:5000/api';

const api = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token'); 

  const headers = {
    'Content-Type': 'application/json', 
    ...options.headers, 
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`; 
  }

  let requestBody = options.body;
  if (requestBody && typeof requestBody === 'object' && headers['Content-Type'] === 'application/json') {
    requestBody = JSON.stringify(requestBody);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options, 
    headers,    
    body: requestBody, 
  });

  if (response.status === 401) {
    console.error('API Unauthorized: Token missing or invalid. Forcing logout.');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/login'; 
    throw new Error('Unauthorized'); 
  }
  if (response.status === 403) {
    console.error('API Forbidden: User role not authorized.');
    throw new Error('Forbidden: You do not have permission to perform this action.');
  }

  return response;
};

export default api;
