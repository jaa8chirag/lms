'use client';

import { useState } from 'react';

export default function CheckoutButton({ course, tenantDomain }) {
  const [loading, setLoading] = useState(false);

  const handleEnroll = async () => {
    setLoading(true);
    try {
      // For this demo, we assume the user is logged in. In a real app, you'd check auth state.
      // Redirecting them to the React app's login/enroll flow is best for SaaS.
      window.location.href = `http://${tenantDomain}:3001/login?redirect=/dashboard/course/${course.id}/play`;
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleEnroll}
      disabled={loading}
      style={{ 
        width: '100%', 
        padding: '16px', 
        fontSize: 18, 
        fontWeight: 700, 
        borderRadius: 8, 
        border: 'none', 
        background: course.price > 0 ? '#6366f1' : '#10b981', 
        color: 'white', 
        cursor: 'pointer',
        boxShadow: course.price > 0 ? '0 4px 14px rgba(99,102,241,0.4)' : '0 4px 14px rgba(16,185,129,0.4)'
      }}
    >
      {loading ? 'Processing...' : (course.price > 0 ? `Buy Now for ₹${course.price}` : 'Enroll for Free')}
    </button>
  );
}
