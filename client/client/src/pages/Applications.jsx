import React, { useState, useEffect } from 'react';
import { applicationsAPI } from '../services/api';
import './Auth.css';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const response = await applicationsAPI.getMyApplications();
        setApplications(response.applications || []);
      } catch (err) {
        console.error('Error fetching applications:', err);
        setError(err.message || 'Failed to load applications');
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#F59E0B';
      case 'reviewed': return '#3B82F6';
      case 'shortlisted': return '#10B981';
      case 'accepted': return '#059669';
      case 'rejected': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>My Applications</h2>
          <p>Loading your applications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>My Applications</h2>
          <div className="error-message">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '800px' }}>
        <h2>My Applications</h2>
        
        {applications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: '#666', fontSize: '1.1rem' }}>You haven't applied for any jobs yet.</p>
            <p style={{ color: '#999', marginTop: '0.5rem' }}>Start browsing jobs and submit your first application!</p>
          </div>
        ) : (
          <div className="applications-list">
            {applications.map((application) => (
              <div key={application._id} className="application-card">
                <div className="application-header">
                  <h3>{application.jobId?.title || 'Job Title'}</h3>
                  <span 
                    className="status-badge"
                    style={{ 
                      backgroundColor: getStatusColor(application.status),
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      textTransform: 'capitalize'
                    }}
                  >
                    {application.status}
                  </span>
                </div>
                
                <div className="application-details">
                  <p className="company">
                    <strong>Company:</strong> {application.jobId?.company || 'N/A'}
                  </p>
                  <p className="location">
                    <strong>Location:</strong> {application.jobId?.location || 'N/A'}
                  </p>
                  <p className="applied-date">
                    <strong>Applied on:</strong> {formatDate(application.applicationDate)}
                  </p>
                  {application.coverLetter && (
                    <div className="cover-letter">
                      <strong>Cover Letter:</strong>
                      <p style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>
                        {application.coverLetter}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Applications;