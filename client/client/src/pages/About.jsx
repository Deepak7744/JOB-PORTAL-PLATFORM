import React from 'react';
import './About.css';

const About = () => {
  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <h1>About Job Junction</h1>
          <p>Connecting Talent with Opportunity</p>
        </div>
      </section>

      {/* Description Section */}
      <section className="about-description">
        <div className="about-container">
          <div className="about-intro">
            <h2>Welcome to Job Junction</h2>
            <p>
              Job Junction is a modern job portal platform designed to bridge the gap between job seekers and 
              employers. We believe that finding the right job should be simple, transparent, and accessible 
              to everyone. Our mission is to empower professionals in their career journey by connecting them 
              with meaningful opportunities that align with their skills, experience, and aspirations.
            </p>
            <p>
              Whether you're actively looking for your next role or exploring career options, Job Junction 
              provides a comprehensive platform with thousands of job listings, detailed company profiles, 
              and streamlined application processes.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="mission-vision">
        <div className="about-container">
          <div className="mission-vision-grid">
            <div className="mission-card">
              <div className="card-icon">🎯</div>
              <h3>Our Mission</h3>
              <p>
                To revolutionize the job search experience by providing an intuitive platform that enables 
                job seekers to discover fulfilling careers and helps employers find exceptional talent.
              </p>
            </div>
            <div className="mission-card">
              <div className="card-icon">🚀</div>
              <h3>Our Vision</h3>
              <p>
                To become the leading job portal in the region, known for our commitment to quality, 
                innovation, and creating meaningful connections between professionals and opportunities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="about-features">
        <div className="about-container">
          <h2>Key Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Advanced Job Search</h3>
              <p>
                Find your perfect job with our powerful search and filtering options. Filter by location, 
                industry, salary range, and job type to find exactly what you're looking for.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📝</div>
              <h3>Easy Applications</h3>
              <p>
                Apply to jobs with just a few clicks. Manage your applications, track their status, and 
                communicate with employers all in one place.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💼</div>
              <h3>Employer Tools</h3>
              <p>
                Recruiters can post jobs, manage postings, review applications, and find the best candidates 
                using our comprehensive hiring platform.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💜</div>
              <h3>Saved Jobs</h3>
              <p>
                Bookmark interesting job listings and build collections for later. Never miss an opportunity 
                with our save feature.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👤</div>
              <h3>Professional Profiles</h3>
              <p>
                Create a comprehensive profile showcasing your skills, experience, and achievements. Let 
                employers find you.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🤝</div>
              <h3>Community</h3>
              <p>
                Connect with professionals, attend webinars, and stay updated with industry insights and 
                career development resources.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="about-stats">
        <div className="about-container">
          <div className="stats-grid">
            <div className="stat-card">
              <h3>10K+</h3>
              <p>Active Jobs</p>
            </div>
            <div className="stat-card">
              <h3>50K+</h3>
              <p>Job Seekers</p>
            </div>
            <div className="stat-card">
              <h3>5K+</h3>
              <p>Companies</p>
            </div>
            <div className="stat-card">
              <h3>95%</h3>
              <p>Success Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="about-values">
        <div className="about-container">
          <h2>Our Values</h2>
          <div className="values-grid">
            <div className="value-item">
              <h4>Transparency</h4>
              <p>We believe in honest communication and transparent processes in all our dealings.</p>
            </div>
            <div className="value-item">
              <h4>Innovation</h4>
              <p>We continuously improve our platform to provide cutting-edge solutions for job seekers.</p>
            </div>
            <div className="value-item">
              <h4>Inclusivity</h4>
              <p>We welcome talents from diverse backgrounds and create equal opportunities for all.</p>
            </div>
            <div className="value-item">
              <h4>Excellence</h4>
              <p>We maintain the highest standards in everything we do, from service to security.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="about-cta">
        <div className="about-container">
          <h2>Ready to Find Your Dream Job?</h2>
          <p>Join thousands of professionals succeeding in their careers with Job Junction</p>
          <div className="cta-buttons">
            <button 
            onClick={() => window.location.href='/jobs'}
            className="cta-btn primary-btn">Start Searching Now</button>
            <button 
            onClick={() => window.location.href='/post-job'}
            className="cta-btn secondary-btn">Post a Job</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
