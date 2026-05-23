import React from 'react';
import './Auth.css';

const Privacy = () => {
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Privacy Policy</h2>
        <div style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
          <h3>Information We Collect</h3>
          <p>We collect information you provide directly to us, such as when you create an account, apply for jobs, or contact us.</p>

          <h3>How We Use Your Information</h3>
          <p>We use the information to provide, maintain, and improve our services, process applications, and communicate with you.</p>

          <h3>Information Sharing</h3>
          <p>We do not sell, trade, or otherwise transfer your personal information to third parties without your consent.</p>

          <h3>Data Security</h3>
          <p>We implement appropriate security measures to protect your personal information against unauthorized access.</p>

          <p><em>This is a placeholder privacy policy. Please consult legal counsel for a complete privacy policy.</em></p>
        </div>
      </div>
    </div>
  );
};

export default Privacy;