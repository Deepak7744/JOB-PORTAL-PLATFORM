import React from 'react';
import './Auth.css';

const Terms = () => {
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Terms of Service</h2>
        <div style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
          <h3>Acceptance of Terms</h3>
          <p>By accessing and using Job Junction, you accept and agree to be bound by the terms and provision of this agreement.</p>

          <h3>Use License</h3>
          <p>Permission is granted to temporarily access the materials on Job Junction for personal, non-commercial transitory viewing only.</p>

          <h3>User Responsibilities</h3>
          <p>Users are responsible for maintaining the confidentiality of their account and password and for restricting access to their computer.</p>

          <h3>Prohibited Uses</h3>
          <p>You may not use our services for any unlawful purpose or to solicit others to perform unlawful acts.</p>

          <h3>Disclaimer</h3>
          <p>The materials on Job Junction are provided on an 'as is' basis. Job Junction makes no warranties, expressed or implied.</p>

          <p><em>This is a placeholder terms of service. Please consult legal counsel for complete terms of service.</em></p>
        </div>
      </div>
    </div>
  );
};

export default Terms;