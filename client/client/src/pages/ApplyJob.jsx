import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { jobsAPI, applicationsAPI } from '../services/api';
import './ApplyJob.css';

const STEPS = [
  { id: 1, label: 'Personal Info' },
  { id: 2, label: 'Resume' },
  { id: 3, label: 'Cover Letter' },
  { id: 4, label: 'Review' }
];

const ApplyJob = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [currentStep, setCurrentStep] = useState(1);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    coverLetter: ''
  });
  const [resumeFile, setResumeFile] = useState(null);

  // Fetch job details
  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const response = await jobsAPI.getJobById(jobId);
        setJob(response.job || response);
      } catch (err) {
        setError('Failed to load job details. The job may no longer exist.');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [jobId]);

  // Pre-fill from user
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ===== File Handling =====
  const validateFile = (file) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    if (!allowed.includes(file.type)) {
      setError('Invalid file type. Please upload a PDF, DOC, DOCX, or TXT file.');
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File is too large. Maximum size is 5MB.');
      return false;
    }
    setError('');
    return true;
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && validateFile(file)) {
      setResumeFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && validateFile(file)) {
      setResumeFile(file);
    }
  };

  const removeFile = () => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getFileIcon = (type) => {
    if (type === 'application/pdf') return { emoji: '📄', className: 'pdf' };
    if (type?.includes('word') || type?.includes('document')) return { emoji: '📝', className: 'doc' };
    return { emoji: '📎', className: 'other' };
  };

  // ===== Step Validation =====
  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.fullName.trim() && formData.email.trim();
      case 2:
        return !!resumeFile;
      case 3:
        return true; // cover letter is optional
      case 4:
        return true;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (canProceed() && currentStep < 4) {
      setError('');
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setError('');
      setCurrentStep(prev => prev - 1);
    }
  };

  // ===== Submit =====
  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);

    try {
      await applicationsAPI.applyForJobWithResume(
        jobId,
        resumeFile,
        formData.coverLetter,
        formData.fullName,
        formData.email,
        formData.phone
      );
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ===== Loading & Error States =====
  if (loading) {
    return (
      <div className="apply-page">
        <div className="apply-container">
          <div className="apply-card apply-loading">
            <div className="apply-spinner" />
            <p>Loading job details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!job && error) {
    return (
      <div className="apply-page">
        <div className="apply-container">
          <div className="apply-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>😔</div>
            <h3>Job Not Found</h3>
            <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>{error}</p>
            <Link to="/jobs" className="success-btn-primary" style={{ textDecoration: 'none', padding: '0.75rem 2rem', borderRadius: '10px' }}>
              Browse Jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ===== Success =====
  if (success) {
    return (
      <div className="apply-page">
        <div className="apply-container">
          <div className="apply-card apply-success">
            <div className="success-icon">✓</div>
            <h2>Application Submitted!</h2>
            <p>Your application for <strong>{job?.title}</strong> at <strong>{job?.company}</strong> has been sent successfully. Good luck!</p>
            <div className="apply-success-actions">
              <Link to="/applications" className="success-btn-primary">
                View My Applications
              </Link>
              <Link to="/jobs" className="success-btn-secondary">
                Browse More Jobs
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== Salary Formatter =====
  const formatSalary = () => {
    if (!job) return '';
    if (typeof job.salary === 'string') return job.salary;
    if (job.salary?.min && job.salary?.max) {
      const currency = job.currency || 'USD';
      return `${currency} ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()}`;
    }
    return 'Competitive';
  };

  // ===== Render Steps =====
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div key="step1">
            <h3>👤 Personal Information</h3>
            <p className="step-description">Tell us about yourself so the employer can reach you.</p>

            <div className="apply-form-group">
              <label>Full Name <span className="required">*</span></label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                id="apply-fullname"
              />
            </div>

            <div className="apply-form-row">
              <div className="apply-form-group">
                <label>Email Address <span className="required">*</span></label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  id="apply-email"
                />
              </div>
              <div className="apply-form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 12345 67890"
                  id="apply-phone"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div key="step2">
            <h3>📄 Upload Your Resume</h3>
            <p className="step-description">Upload your resume so the employer can review your qualifications.</p>

            <div
              className={`upload-zone ${dragOver ? 'drag-over' : ''} ${resumeFile ? 'has-file' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".pdf,.doc,.docx,.txt"
                id="resume-upload"
              />
              {!resumeFile ? (
                <>
                  <span className="upload-icon">☁️</span>
                  <h4>Drag & drop your resume here</h4>
                  <p>or <span className="browse-link">browse files</span> to upload</p>
                  <p className="upload-formats">Accepted: PDF, DOC, DOCX, TXT — Max 5MB</p>
                </>
              ) : (
                <>
                  <span className="upload-icon">✅</span>
                  <h4>File uploaded successfully!</h4>
                  <p>Click to replace or drag a new file</p>
                </>
              )}
            </div>

            {resumeFile && (
              <div className="file-preview">
                <div className={`file-icon ${getFileIcon(resumeFile.type).className}`}>
                  {getFileIcon(resumeFile.type).emoji}
                </div>
                <div className="file-details">
                  <div className="file-name">{resumeFile.name}</div>
                  <div className="file-size">{formatFileSize(resumeFile.size)}</div>
                </div>
                <button
                  type="button"
                  className="file-remove"
                  onClick={(e) => { e.stopPropagation(); removeFile(); }}
                  title="Remove file"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div key="step3">
            <h3>✍️ Cover Letter</h3>
            <p className="step-description">Write a brief cover letter to introduce yourself. This is optional but recommended.</p>

            <div className="apply-form-group">
              <label>Cover Letter <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Optional)</span></label>
              <textarea
                name="coverLetter"
                value={formData.coverLetter}
                onChange={handleChange}
                placeholder="Tell the employer why you're the perfect fit for this role. Mention your relevant experience, skills, and what excites you about this opportunity..."
                rows="8"
                maxLength={2000}
                id="apply-cover-letter"
              />
              <div className={`char-count ${formData.coverLetter.length > 1800 ? (formData.coverLetter.length > 1950 ? 'danger' : 'warning') : ''}`}>
                {formData.coverLetter.length} / 2000 characters
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div key="step4">
            <h3>🔍 Review Your Application</h3>
            <p className="step-description">Please review all your details before submitting.</p>

            <div className="review-section">
              <h4>Personal Information</h4>
              <div className="review-grid">
                <div className="review-item">
                  <div className="review-label">Full Name</div>
                  <div className="review-value">{formData.fullName || '—'}</div>
                </div>
                <div className="review-item">
                  <div className="review-label">Email</div>
                  <div className="review-value">{formData.email || '—'}</div>
                </div>
                <div className="review-item">
                  <div className="review-label">Phone</div>
                  <div className="review-value">{formData.phone || 'Not provided'}</div>
                </div>
              </div>
            </div>

            <div className="review-section">
              <h4>Resume</h4>
              {resumeFile && (
                <div className="file-preview">
                  <div className={`file-icon ${getFileIcon(resumeFile.type).className}`}>
                    {getFileIcon(resumeFile.type).emoji}
                  </div>
                  <div className="file-details">
                    <div className="file-name">{resumeFile.name}</div>
                    <div className="file-size">{formatFileSize(resumeFile.size)}</div>
                  </div>
                </div>
              )}
            </div>

            {formData.coverLetter && (
              <div className="review-section">
                <h4>Cover Letter</h4>
                <div className="review-cover-letter">
                  {formData.coverLetter}
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="apply-page">
      <div className="apply-container">

        {/* Job Summary Banner */}
        <div className="job-summary-banner">
          <h2>Apply for: {job?.title}</h2>
          <div className="job-summary-meta">
            <span>🏢 {job?.company}</span>
            <span>📍 {job?.location}</span>
            {job?.jobType && <span>💼 {job?.jobType}</span>}
            <span>💰 {formatSalary()}</span>
          </div>
        </div>

        {/* Stepper */}
        <div className="apply-stepper">
          {STEPS.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="step-item">
                <div className={`step-circle ${currentStep === step.id ? 'active' : ''} ${currentStep > step.id ? 'completed' : ''}`}>
                  {currentStep > step.id ? '✓' : step.id}
                </div>
                <span className={`step-label ${currentStep === step.id ? 'active' : ''} ${currentStep > step.id ? 'completed' : ''}`}>
                  {step.label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={`step-connector ${currentStep > step.id ? 'completed' : ''}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Form Card */}
        <div className="apply-card">
          {error && (
            <div className="apply-error">
              ⚠️ {error}
            </div>
          )}

          {renderStep()}

          {/* Navigation */}
          <div className="apply-nav-buttons">
            {currentStep > 1 ? (
              <button type="button" className="apply-btn-back" onClick={prevStep}>
                ← Back
              </button>
            ) : (
              <button type="button" className="apply-btn-back" onClick={() => navigate(-1)}>
                ← Cancel
              </button>
            )}

            {currentStep < 4 ? (
              <button
                type="button"
                className="apply-btn-next"
                onClick={nextStep}
                disabled={!canProceed()}
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                className="apply-btn-submit"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : '🚀 Submit Application'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplyJob;
