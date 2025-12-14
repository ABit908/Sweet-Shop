import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            🍬 Sweet Shop
          </Link>

          <nav>
            <ul className="nav-list">
              {user ? (
                
                <>
                  <li className="nav-item">
                    <span>Hello, {user.username} ({isAdmin ? 'Admin' : 'User'})</span>
                  </li>
                  <li className="nav-item">
                    <button onClick={handleLogout} className="btn logout-btn">
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <Link to="/login">Login</Link>
                  </li>
                  <li className="nav-item">
                    <Link to="/register">Register</Link>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;