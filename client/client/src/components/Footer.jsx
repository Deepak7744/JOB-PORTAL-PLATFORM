import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <Link to="/" className="footer-brand">
          <span className="footer-logo" aria-hidden="true" />
          <span>Job Junction</span>
        </Link>
        <nav className="footer-nav">
          <Link to="/">Home</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/contact">Contact Us</Link>
        </nav>
      </div>

      <div className="footer-content footer-meta">
        <p>&copy; 2024 Job Junction. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
