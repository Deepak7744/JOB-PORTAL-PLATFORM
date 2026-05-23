import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import './Profile.css';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    skills: '',
    experience: '0-1 year',
    location: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        bio: user.bio || '',
        skills: user.skills ? user.skills.join(', ') : '',
        experience: user.experience || '0-1 year',
        location: user.location || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const updateData = {
        ...formData,
        skills: formData.skills.split(',').map(skill => skill.trim()).filter(skill => skill)
      };

      await updateProfile(updateData);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-header-content">
            <h1>My Profile</h1>
            <p>Manage your professional information and career details</p>
          </div>
        </div>

        {success && <div className="success-message">{success}</div>}
        {error && <div className="error-message">{error}</div>}

        {!isEditing ? (
          <div className="profile-view-card">
            <div className="profile-grid">
              <div className="profile-field">
                <div className="field-icon">👤</div>
                <div className="field-content">
                  <label>Full Name</label>
                  <p className="field-value">{user.name}</p>
                </div>
              </div>

              <div className="profile-field">
                <div className="field-icon">✉️</div>
                <div className="field-content">
                  <label>Email Address</label>
                  <p className="field-value">{user.email}</p>
                </div>
              </div>

              <div className="profile-field">
                <div className="field-icon">💼</div>
                <div className="field-content">
                  <label>Role</label>
                  <p className="field-value">{user.role}</p>
                </div>
              </div>

              <div className="profile-field">
                <div className="field-icon">📞</div>
                <div className="field-content">
                  <label>Phone Number</label>
                  <p className="field-value">{user.phone || 'Not provided'}</p>
                </div>
              </div>

              <div className="profile-field">
                <div className="field-icon">📈</div>
                <div className="field-content">
                  <label>Experience Level</label>
                  <p className="field-value">{user.experience || 'Not specified'}</p>
                </div>
              </div>

              <div className="profile-field">
                <div className="field-icon">📍</div>
                <div className="field-content">
                  <label>Location</label>
                  <p className="field-value">{user.location || 'Not provided'}</p>
                </div>
              </div>

              <div className="profile-field full-width">
                <div className="field-icon">🎯</div>
                <div className="field-content">
                  <label>Skills</label>
                  <p className="field-value">{user.skills && user.skills.length > 0 ? user.skills.join(', ') : 'None listed'}</p>
                </div>
              </div>

              <div className="profile-field full-width">
                <div className="field-icon">📝</div>
                <div className="field-content">
                  <label>Bio</label>
                  <p className="field-value bio-text">{user.bio || 'No bio provided'}</p>
                </div>
              </div>
            </div>

            <button 
              onClick={() => setIsEditing(true)} 
              className="edit-btn-enhanced"
            >
              ✏️ Edit Profile
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="profile-form-card">
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled
                  placeholder="Your email"
                />
                <small>Email cannot be changed</small>
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g., +91 98765 43210"
                />
              </div>

              <div className="form-group">
                <label htmlFor="experience">Experience Level</label>
                <select
                  id="experience"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                >
                  <option value="0-1 year">0-1 year</option>
                  <option value="1-3 years">1-3 years</option>
                  <option value="3-5 years">3-5 years</option>
                  <option value="5-10 years">5-10 years</option>
                  <option value="10+ years">10+ years</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="location">Location</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="City, State/Country"
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="skills">Skills (comma-separated)</label>
                <input
                  type="text"
                  id="skills"
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="JavaScript, React, Node.js, Python, etc."
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="bio">Bio</label>
                <textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Tell us about yourself, your experience, and what you're looking for..."
                />
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                onClick={() => setIsEditing(false)} 
                className="cancel-btn-enhanced"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="save-btn-enhanced"
              >
                {loading ? 'Saving...' : '💾 Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;