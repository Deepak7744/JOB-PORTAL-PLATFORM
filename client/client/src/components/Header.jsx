import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './Header.css';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/'); // redirect after logout
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <header className="header">
      <div className="header-content">

        {/* Logo */}
        <button className="logo" onClick={() => navigate('/')}>
          Job Junction
        </button>

        <nav className="nav">

          <Link className={`nav-link ${isActive('/')}`} to="/">Home</Link>
          <Link className={`nav-link ${isActive('/jobs')}`} to="/jobs">Jobs</Link>
          <Link className={`nav-link ${isActive('/about')}`} to="/about">About</Link>
          <Link className={`nav-link ${isActive('/contact')}`} to="/contact">Contact</Link>

          {isAuthenticated ? (
            <div className="user-menu">

              {user?.role === 'recruiter' && (
                <Link className={`nav-link ${isActive('/post-job')}`} to="/post-job">
                  Post Job
                </Link>
              )}

              <button
                className="user-btn"
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                {user?.name || 'User'}
              </button>

              {showUserMenu && (
                <div className="dropdown-menu">
                  <p className="email">{user?.email}</p>
                  <p className="role">Role: {user?.role}</p>
                  <hr />

                  <button onClick={() => {
                    navigate('/profile');
                    setShowUserMenu(false);
                  }}>
                    View Profile
                  </button>

                  <button onClick={() => {
                    navigate('/applications');
                    setShowUserMenu(false);
                  }}>
                    My Applications
                  </button>

                  <button onClick={handleLogout} className="logout-btn">
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <button onClick={() => navigate('/login')} className="login-btn">
                Login
              </button>
              <button onClick={() => navigate('/register')} className="register-btn">
                Register
              </button>
            </div>
          )}

        </nav>
      </div>
    </header>
  );
};

export default Header;
