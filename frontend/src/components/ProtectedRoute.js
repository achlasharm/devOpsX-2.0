import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Route guard component to block unauthenticated views.
 */
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem('token');

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
