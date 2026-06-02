import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && user.role !== role) {
    // redirect to their appropriate dashboard instead of showing an error
    const dest = user.role === 'admin' ? '/admin' : '/dashboard';
    return <Navigate to={dest} replace />;
  }

  return children;
};

export default ProtectedRoute;
