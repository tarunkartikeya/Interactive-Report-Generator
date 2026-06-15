import React, { createContext, useContext, useState } from 'react';
import { ACCESS_LEVELS, ROLE_ACCESS_MAP } from '../config/accessLevels';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(localStorage.getItem('user_name') || null);
  const [token, setToken] = useState(localStorage.getItem('access_token') || null);
  const [role, setRole] = useState(localStorage.getItem('user_role') || null);
  const [profile, setProfile] = useState(() => {
    const stored = localStorage.getItem('user_profile');
    try {
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = (username, accessToken, userRole, userProfile = {}) => {
    const normalizedRole = (userRole || userProfile.role || '').toUpperCase();
    const accessLevelFromRole = ROLE_ACCESS_MAP[normalizedRole] || userProfile.accessLevel || userProfile.access_level;
    const nextProfile = {
      username,
      fullName: userProfile.fullName || userProfile.full_name || username,
      email: userProfile.email || 'Not provided',
      role: normalizedRole || 'USER',
      department: userProfile.department || 'REPORTING',
      accessLevel: accessLevelFromRole || ACCESS_LEVELS.STANDARD,
    };

    setUser(username);
    setToken(accessToken);
    setRole(userRole);
    setProfile(nextProfile);
    localStorage.setItem('user_name', username);
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('user_role', userRole);
    localStorage.setItem('user_profile', JSON.stringify(nextProfile));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    setProfile(null);
    localStorage.removeItem('user_name');
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_profile');
  };

  return (
    <AuthContext.Provider value={{ user, token, role, profile, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
