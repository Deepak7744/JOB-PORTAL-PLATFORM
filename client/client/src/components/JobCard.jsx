import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './JobCard.css';

const JobCard = ({ job }) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const formatSalary = () => {
    if (job.isInternship && job.stipend) {
      if (typeof job.stipend === 'string') {
        return job.stipend;
      }
      if (job.stipend?.min && job.stipend?.max) {
        const currency = job.currency || 'INR';
        return `${currency} ${job.stipend.min.toLocaleString()} - ${job.stipend.max.toLocaleString()} / month`;
      }
      return `${job.currency || 'INR'} ${job.stipend} / month`;
    }
    if (typeof job.salary === 'string') {
      return job.salary;
    }
    if (job.salary?.min && job.salary?.max) {
      const currency = job.currency || 'USD';
      return `${currency} ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()}`;
    }
    return 'Competitive';
  };

  const handleApply = () => {
    if (!isAuthenticated) {
      alert('Please login to apply for jobs.');
      navigate('/login');
      return;
    }
    navigate(`/apply/${job._id}`);
  };

  const isOwnRecruiterJob = user?.role === 'recruiter' && job.postedBy?._id === user.id;

  return (
    <div className="job-card">
      <div className="job-card-header">
        <div>
          <h3>{job.title}</h3>
          <p className="company">{job.company}</p>
        </div>
        {job.isInternship && (
          <span className="internship-badge">🎓 Internship</span>
        )}
      </div>

      <div className="job-card-meta">
        <span className="meta-item location">📍 {job.location}</span>
        <span className="meta-item salary">
          {job.isInternship ? '💰' : '💵'} {formatSalary()}
        </span>
      </div>

      {job.isInternship && job.duration && (
        <p className="internship-duration">⏱️ Duration: {job.duration}</p>
      )}

      {job.jobType && (
        <p className="job-type">{job.jobType}</p>
      )}

      <p className="description">{job.description}</p>

      {job.isInternship && job.stipend && (
        <div className="internship-highlight">
          <span>✨ With Stipend</span>
        </div>
      )}

      {isOwnRecruiterJob ? (
        <button className="apply-btn" onClick={() => alert('View applications feature coming soon!')}>
          View Applications ({job.applicantsCount || 0})
        </button>
      ) : (
        <button className="apply-btn" onClick={handleApply}>
          Apply Now
        </button>
      )}
    </div>
  );
};

export default JobCard;
