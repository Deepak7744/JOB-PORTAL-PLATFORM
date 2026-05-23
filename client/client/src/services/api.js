// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';

// Helper function to get token from localStorage
const getToken = () => {
  return localStorage.getItem('token');
};

// Helper function to set headers
const getHeaders = (includeAuth = true) => {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (includeAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
};

// Helper function for API calls
const apiCall = async (endpoint, method = 'GET', data = null, includeAuth = true) => {
  try {
    const options = {
      method,
      headers: getHeaders(includeAuth)
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const text = await response.text();
    let result = {};

    try {
      result = text ? JSON.parse(text) : {};
    } catch {
      result = { message: text || 'Unexpected non-JSON response from server' };
    }

    if (!response.ok) {
      const validationMessage = Array.isArray(result.errors)
        ? result.errors.map((item) => item.msg).join(', ')
        : null;

      throw new Error(result.message || validationMessage || 'API Error');
    }

    return result;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ==================== AUTH API ====================

export const authAPI = {
  register: (name, email, password, role = 'job_seeker') =>
    apiCall('/auth/register', 'POST', { name, email, password, role }, false),

  login: (email, password) =>
    apiCall('/auth/login', 'POST', { email, password }, false),

  getMe: () =>
    apiCall('/auth/me', 'GET'),

  updateProfile: (profileData) =>
    apiCall('/auth/profile', 'PUT', profileData)
};

// ==================== JOBS API ====================

export const jobsAPI = {
  getAllJobs: (filters = {}) => {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.location) params.append('location', filters.location);
    
    // Handle job type filtering
    if (filters.type && filters.type !== 'all') {
      if (filters.type === 'job') {
        // For regular jobs, filter by Full-time, Part-time, Contract
        params.append('jobType', 'Full-time');
      } else if (filters.type === 'internship') {
        // For internships
        params.append('jobType', 'Internship');
      }
    }
    
    if (filters.jobType) params.append('jobType', filters.jobType);
    if (filters.category) params.append('category', filters.category);
    if (filters.experience) params.append('experience', filters.experience);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);

    const queryString = params.toString();
    const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
    
    return apiCall(endpoint, 'GET', null, false);
  },

  searchJobs: (searchTerm, location = '', jobType = 'all') => {
    const params = new URLSearchParams();
    
    if (searchTerm.trim()) params.append('search', searchTerm.trim());
    if (location.trim()) params.append('location', location.trim());
    
    if (jobType && jobType !== 'all') {
      if (jobType === 'internship') {
        params.append('jobType', 'Internship');
      } else if (jobType === 'job') {
        params.append('jobType', 'Full-time');
      }
    }

    const queryString = params.toString();
    const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
    
    return apiCall(endpoint, 'GET', null, false);
  },

  getInternships: (filters = {}) => {
    const params = new URLSearchParams();
    params.append('jobType', 'Internship');
    
    if (filters.search) params.append('search', filters.search);
    if (filters.location) params.append('location', filters.location);
    if (filters.experience) params.append('experience', filters.experience);
    if (filters.sort) params.append('sort', filters.sort);

    const queryString = params.toString();
    const endpoint = `/jobs?${queryString}`;
    
    return apiCall(endpoint, 'GET', null, false);
  },

  getRegularJobs: (filters = {}) => {
    const params = new URLSearchParams();
    // Get Full-time, Part-time, Contract jobs
    params.append('jobType', 'Full-time');
    
    if (filters.search) params.append('search', filters.search);
    if (filters.location) params.append('location', filters.location);
    if (filters.experience) params.append('experience', filters.experience);
    if (filters.sort) params.append('sort', filters.sort);

    const queryString = params.toString();
    const endpoint = `/jobs?${queryString}`;
    
    return apiCall(endpoint, 'GET', null, false);
  },

  getJobById: (jobId) =>
    apiCall(`/jobs/${jobId}`, 'GET', null, false),

  createJob: (jobData) =>
    apiCall('/jobs', 'POST', jobData),

  updateJob: (jobId, jobData) =>
    apiCall(`/jobs/${jobId}`, 'PUT', jobData),

  deleteJob: (jobId) =>
    apiCall(`/jobs/${jobId}`, 'DELETE'),

  getMyJobs: () =>
    apiCall('/jobs/user/my-jobs', 'GET')
};

// ==================== APPLICATIONS API ====================

export const applicationsAPI = {
  applyForJob: (jobId, resume, coverLetter = '') =>
    apiCall('/applications/apply', 'POST', { jobId, resume, coverLetter }),

  applyForJobWithResume: async (jobId, resumeFile, coverLetter = '', fullName = '', email = '', phone = '') => {
    const formData = new FormData();
    formData.append('jobId', jobId);
    formData.append('resume', resumeFile);
    formData.append('coverLetter', coverLetter);
    formData.append('fullName', fullName);
    formData.append('email', email);
    formData.append('phone', phone);

    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/applications/apply-with-resume`, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      body: formData
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || 'Failed to submit application');
    }
    return result;
  },

  getMyApplications: () =>
    apiCall('/applications/my-applications', 'GET'),

  getJobApplications: (jobId) =>
    apiCall(`/applications/job/${jobId}/applications`, 'GET'),

  updateApplicationStatus: (applicationId, status) =>
    apiCall(`/applications/${applicationId}/status`, 'PUT', { status }),

  saveJob: (jobId) =>
    apiCall('/applications/save-job', 'POST', { jobId }),

  getSavedJobs: () =>
    apiCall('/applications/saved-jobs', 'GET'),

  unsaveJob: (jobId) =>
    apiCall('/applications/unsave-job', 'POST', { jobId })
};

// ==================== CONTACT API ====================

export const contactAPI = {
  submitContact: (name, email, subject, message) =>
    apiCall('/contact', 'POST', { name, email, subject, message }, false)
};

// ==================== HEALTH CHECK ====================

export const healthCheck = () =>
  apiCall('/health', 'GET', null, false);
