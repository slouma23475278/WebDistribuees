import React, { createContext, useContext, useState, useEffect } from 'react';
import Keycloak from 'keycloak-js';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [keycloak, setKeycloak] = useState(null);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const kc = new Keycloak({
      url: 'http://localhost:8180',
      realm: 'medilink',
      clientId: 'medilink-frontend'
    });

    kc.init({
      onLoad: 'login-required',
      checkLoginIframe: false
    }).then(authenticated => {
      setKeycloak(kc);
      if (authenticated) {
        setToken(kc.token);
        setUser(kc.tokenParsed);
        // Update token every 5min
        setInterval(() => kc.updateToken(30).then(newToken => setToken(newToken)), 300000);
      }
      setLoading(false);
    }).catch(err => {
      console.error('Keycloak init failed:', err);
      setLoading(false);
    });
  }, []);

  const login = () => {
    keycloak.login();
  };

  const logout = () => {
    keycloak.logout();
  };

  const isAuthenticated = () => {
    return !!keycloak && !!keycloak.authenticated;
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated,
    keycloak
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
