import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Icon from './Icon';
import { waLink } from '../../services/utils';

const WhatsAppBtn = () => {
  const { db, currentUser } = useAuth();

  let message = "Hi, I need help with my CED Grant Application.";
  if (currentUser && currentUser.role === 'applicant') {
    const app = (db.applications || []).find(a => a.phone === currentUser.username || a.applicantName === currentUser.name);
    if (app) {
      message = `Hi, I need help with my Grant Application.\nName: ${app.applicantName}\nGrant ID: ${app.applicationId}\nIdea: ${app.ideaName}`;
    }
  }

  const link = waLink('9443533619', message);

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float-btn"
      id="cedWhatsAppSupportBtn"
      title="Chat with CED Support on WhatsApp"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        background: '#25D366',
        color: '#ffffff',
        padding: '11px 18px',
        borderRadius: '50px',
        textDecoration: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        fontWeight: 600,
        boxShadow: '0 4px 16px rgba(37, 211, 102, 0.45), 0 2px 8px rgba(0,0,0,0.18)',
        zIndex: 2147483647, /* Maximum 32-bit z-index: ensures WhatsApp is always on top and never hidden */
        fontSize: '13.5px',
        letterSpacing: '0.2px',
        transition: 'all 0.2s ease',
        cursor: 'pointer'
      }}
    >
      <Icon name="whatsapp" size={20} />
      <span className="whatsapp-btn-text">WhatsApp Support</span>
    </a>
  );
};

export default WhatsAppBtn;
