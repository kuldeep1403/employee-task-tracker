import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'}>
          <span className="brand-icon">⬡</span> TaskTracker
        </Link>
      </div>
      <div className="navbar-right">
        <span className="nav-user">
          <span className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</span>
          {user?.name}
          <span className="role-pill">{user?.role}</span>
        </span>
        <button className="btn-logout" onClick={handleLogout}>Sign out</button>
      </div>
    </nav>
  );
};

export default Navbar;
