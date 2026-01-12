import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-content">
          <Link to="/dashboard" className="nav-brand">
            Health Wallet
          </Link>
          {user && (
            <div className="nav-links">
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/reports">Reports</Link>
              <Link to="/vitals">Vitals</Link>
              <Link to="/shared-reports">Shared Reports</Link>
              <span className="nav-user">Welcome, {user.name}</span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

