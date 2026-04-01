import { jwtDecode } from 'jwt-decode';

export const getTokenFromStorage = () => {
  return localStorage.getItem('token');
};

export const decodeToken = (token) => {
  try {
    return jwtDecode(token);
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

export const getUserRole = () => {
  const token = getTokenFromStorage();
  if (!token) return null;

  const decoded = decodeToken(token);
  return decoded ? decoded.role : null;
};

export const getUsername = () => {
  const token = getTokenFromStorage();
  if (!token) return null;

  const decoded = decodeToken(token);
  return decoded ? decoded.sub : null;
};

export const isAuthenticated = () => {
  const token = getTokenFromStorage();
  if (!token) return false;

  const decoded = decodeToken(token);
  if (!decoded) return false;

  // Check if token is expired
  const currentTime = Date.now() / 1000;
  return decoded.exp > currentTime;
};

export const isAdmin = () => {
  const role = getUserRole();
  return role === 'admin';
};

export const logout = () => {
  localStorage.removeItem('token');
  window.location.href = '/';
};
