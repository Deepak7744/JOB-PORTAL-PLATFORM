import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Hero.css';

const Hero = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.append('search', searchTerm.trim());
    if (location.trim()) params.append('location', location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  const stats = [
    { number: '10,000+', label: 'Active Jobs' },
    { number: '5,000+', label: 'Companies' },
    { number: '50,000+', label: 'Job Seekers' },
    { number: '15K+', label: 'Success Stories' }
  ];

  return (
    <section className="hero">
      <div className="hero-content">
        <div className="hero-left">
          <h2>Find Your Dream Job</h2>
          <p>Discover thousands of job opportunities from top companies. Connect with employers and take the next step in your career journey.</p>
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Job title, keywords, or company"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <button type="submit">Search Jobs</button>
          </form>
          
          <div className="hero-features">
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Easy job search and filtering</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Direct application process</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Personalized job recommendations</span>
            </div>
          </div>
        </div>
        
        <div className="hero-right">
          <div className="stats-container">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
          <div className="hero-highlight">
            <p className="highlight-text">🚀 Join thousands of professionals who found their perfect job through Job Junction</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;