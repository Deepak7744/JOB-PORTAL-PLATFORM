import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import JobCard from './JobCard';
import { jobsAPI } from '../services/api';
import './JobList.css';

const JobList = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const [filteredCount, setFilteredCount] = useState(0);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const searchFilters = {};
        const search = searchParams.get('search');
        const location = searchParams.get('location');
        const type = searchParams.get('type') || 'all';
        
        if (search) searchFilters.search = search;
        if (location) searchFilters.location = location;
        
        // Handle job type filtering
        if (type !== 'all') {
          if (type === 'internship') {
            searchFilters.type = 'internship';
          } else if (type === 'job') {
            searchFilters.type = 'job';
          }
        } else {
          searchFilters.type = 'all';
        }

        const response = await jobsAPI.getAllJobs(searchFilters);
        const fetchedJobs = response.jobs || [];
        
        setJobs(fetchedJobs);
        setFilteredCount(fetchedJobs.length);
      } catch (err) {
        console.error('Error fetching jobs:', err);
        setError(err.message);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchJobs();
  }, [searchParams]);

  if (loading) {
    return (
      <section className="job-list">
        <div className="job-list-content">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading opportunities...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="job-list">
        <div className="job-list-content">
          <div className="error-container">
            <p className="error-message">⚠️ {error}</p>
            <p className="error-subtext">
              Make sure the backend server is running on http://localhost:5001
            </p>
          </div>
        </div>
      </section>
    );
  }

  const search = searchParams.get('search');
  const location = searchParams.get('location');
  const type = searchParams.get('type') || 'all';

  let heading = 'Latest Job Opportunities';
  if (search || location || type !== 'all') {
    if (type === 'internship') {
      heading = `Internships${search ? ` for "${search}"` : ''}${location ? ` in ${location}` : ''}`;
    } else if (type === 'job') {
      heading = `Job Opportunities${search ? ` for "${search}"` : ''}${location ? ` in ${location}` : ''}`;
    } else {
      heading = `Results${search ? ` for "${search}"` : ''}${location ? ` in ${location}` : ''}`;
    }
  }

  return (
    <section className="job-list">
      <div className="job-list-content">
        <div className="job-list-header">
          <h2>{heading}</h2>
          {jobs.length > 0 && (
            <span className="result-count">
              {filteredCount} result{filteredCount !== 1 ? 's' : ''} found
            </span>
          )}
        </div>

        {jobs.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <h3>No Opportunities Found</h3>
            <p>
              {search || location
                ? `No ${type === 'internship' ? 'internships' : 'jobs'} found matching your search criteria.`
                : `No ${type === 'internship' ? 'internships' : 'jobs'} available at the moment.`}
            </p>
            <p className="no-results-hint">Try adjusting your search filters or check back later.</p>
          </div>
        ) : (
          <div className="jobs-grid">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default JobList;