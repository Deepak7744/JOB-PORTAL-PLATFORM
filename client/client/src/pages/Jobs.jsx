import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import JobList from '../components/JobList';
import './Jobs.css';

const Jobs = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('all'); // all, job, internship
  const [searchHistory, setSearchHistory] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Load search history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('jobSearchHistory');
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }

    // Populate search fields from URL params
    const search = searchParams.get('search');
    const loc = searchParams.get('location');
    const type = searchParams.get('type') || 'all';
    
    if (search) setSearchTerm(search);
    if (loc) setLocation(loc);
    setJobType(type);
  }, []);

  // Save search to history
  const addToSearchHistory = (term, loc, type) => {
    if (!term && !loc) return;

    const newSearch = {
      id: Date.now(),
      term,
      location: loc,
      jobType: type,
      timestamp: new Date().toLocaleTimeString()
    };

    const updatedHistory = [newSearch, ...searchHistory].slice(0, 10); // Keep last 10 searches
    setSearchHistory(updatedHistory);
    localStorage.setItem('jobSearchHistory', JSON.stringify(updatedHistory));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim() || location.trim()) {
      addToSearchHistory(searchTerm, location, jobType);
      const params = new URLSearchParams();
      if (searchTerm.trim()) params.append('search', searchTerm.trim());
      if (location.trim()) params.append('location', location.trim());
      if (jobType !== 'all') params.append('type', jobType);
      navigate(`/jobs?${params.toString()}`);
      setShowSuggestions(false);
    }
  };

  const handleHistoryClick = (historyItem) => {
    setSearchTerm(historyItem.term);
    setLocation(historyItem.location);
    setJobType(historyItem.jobType);
    setShowSuggestions(false);
    
    const params = new URLSearchParams();
    if (historyItem.term.trim()) params.append('search', historyItem.term.trim());
    if (historyItem.location.trim()) params.append('location', historyItem.location.trim());
    if (historyItem.jobType !== 'all') params.append('type', historyItem.jobType);
    navigate(`/jobs?${params.toString()}`);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('jobSearchHistory');
    setShowSuggestions(false);
  };

  return (
    <div className="jobs-page">
      {/* Jobs Header Section */}
      <section className="jobs-header">
        <div className="jobs-header-content">
          <h1>Available Job Opportunities</h1>
          <p>Browse and apply for thousands of job positions from top companies & internships</p>
          
          {/* Search Bar */}
          <form className="jobs-search-bar" onSubmit={handleSearch}>
            <div className="search-inputs">
              <div className="input-wrapper">
                <input
                  type="text"
                  placeholder="Job title, keywords, or company"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  className="search-input"
                />
              </div>
              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="search-input"
              />
              <select 
                value={jobType} 
                onChange={(e) => setJobType(e.target.value)}
                className="search-input job-type-select"
              >
                <option value="all">All Types</option>
                <option value="job">Full-time Jobs</option>
                <option value="internship">Internships</option>
              </select>
            </div>
            <button type="submit" className="search-btn">🔍 Search</button>

            {/* Search History Dropdown */}
            {showSuggestions && searchHistory.length > 0 && (
              <div className="search-suggestions">
                <div className="suggestions-header">
                  <h4>Recent Searches</h4>
                  <button 
                    type="button" 
                    onClick={clearHistory}
                    className="clear-history-btn"
                  >
                    Clear
                  </button>
                </div>
                <div className="suggestions-list">
                  {searchHistory.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleHistoryClick(item)}
                      className="suggestion-item"
                    >
                      <div className="suggestion-content">
                        <span className="suggestion-text">
                          <strong>{item.term}</strong>
                          {item.location && <span> in {item.location}</span>}
                        </span>
                        <span className="suggestion-type">
                          {item.jobType === 'internship' ? '🎓 Internship' : item.jobType === 'job' ? '💼 Job' : '📋 All'}
                        </span>
                      </div>
                      <span className="suggestion-time">{item.timestamp}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* Info Banner */}
      <section className="jobs-info-banner">
        <div className="info-content">
          <div className="info-item">
            <span className="info-icon">💼</span>
            <div>
              <h4>Regular Jobs</h4>
              <p>Full-time positions with competitive salaries</p>
            </div>
          </div>
          <div className="info-item">
            <span className="info-icon">🎓</span>
            <div>
              <h4>Internships with Stipend</h4>
              <p>Gain experience and earn stipend during internship period</p>
            </div>
          </div>
          <div className="info-item">
            <span className="info-icon">⭐</span>
            <div>
              <h4>Learn & Grow</h4>
              <p>Work with industry professionals and enhance your skills</p>
            </div>
          </div>
        </div>
      </section>

      {/* Jobs List Section */}
      <section className="jobs-content">
        <JobList />
      </section>
    </div>
  );
};

export default Jobs;
