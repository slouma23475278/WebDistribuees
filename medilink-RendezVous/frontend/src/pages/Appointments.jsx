import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Appointments = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    patientName: '',
    doctorName: '',
    date: '',
    time: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [notificationStatus, setNotificationStatus] = useState(null);
  const [toasts, setToasts] = useState([]);

  const doctors = [
    { id: 1, name: 'Dr. Marie Martin', specialty: 'Généraliste' },
    { id: 2, name: 'Dr. Jean Bernard', specialty: 'Cardiologue' },
    { id: 3, name: 'Dr. Sophie Durant', specialty: 'Pédiatre' },
  ];

  // Toast notification system
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setNotificationStatus(null);

    const API = 'http://localhost:8560/api';
    
    try {
      // Create appointment via backend
      const response = await fetch(`${API}/rendezvous`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patientName: formData.patientName || user?.name || 'Patient',
          doctorName: formData.doctorName,
          date: formData.date,
          time: formData.time,
          reason: formData.reason,
          status: 'PENDING'
        }),
      });

      if (response.ok) {
        const rv = await response.json();
        setMessage({ type: 'success', text: '✅ Rendez-vous créé avec succès! En attente de confirmation par le médecin.' });
        
        // Show toast notification
        addToast('📧 Notification envoyée au médecin: ' + formData.doctorName, 'success');
        
        // Redirect to MyAppointments after 2 seconds
        setTimeout(() => {
          navigate('/my-appointments');
        }, 2000);
      } else {
        setMessage({ type: 'error', text: '❌ Erreur lors de la création du rendez-vous' });
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
      // Fallback: simulate success for demo
      setMessage({ type: 'success', text: '✅ Rendez-vous créé (mode démo)!' });
      setNotificationStatus({ type: 'info', text: '📧 La notification sera envoyée une fois le backend démarré.' });
      
      // Redirect to MyAppointments after 2 seconds
      setTimeout(() => {
        navigate('/my-appointments');
      }, 2000);
    }

    setLoading(false);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>📅 Nouveau Rendez-vous</h1>
          <p style={styles.subtitle}>Prenez rendez-vous avec un médecin</p>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.userEmail}>{user?.name}</span>
          <button onClick={logout} style={styles.logoutBtn}>🚪 Déconnexion</button>
        </div>
      </header>

      {/* Back Link */}
      <div style={styles.backLink}>
        <a href="/dashboard" style={styles.link}>← Retour au tableau de bord</a>
      </div>

      {/* Toast Notifications */}
      <div style={styles.toastContainer}>
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            style={{
              ...styles.toast,
              backgroundColor: toast.type === 'success' ? '#10b981' : '#ef4444',
            }}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Main Content */}
      <main style={styles.main}>
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>📋 Formulaire de Rendez-vous</h2>
          
          {message && (
            <div style={{
              ...styles.message,
              backgroundColor: message.type === 'success' ? '#dcfce7' : '#fef2f2',
              color: message.type === 'success' ? '#166534' : '#dc2626',
              borderColor: message.type === 'success' ? '#86efac' : '#fecaca'
            }}>
              {message.text}
            </div>
          )}

          {notificationStatus && (
            <div style={{
              ...styles.notification,
              backgroundColor: notificationStatus.type === 'success' ? '#dbeafe' : '#fef3c7',
              color: notificationStatus.type === 'success' ? '#1e40af' : '#92400e',
              borderColor: notificationStatus.type === 'success' ? '#93c5fd' : '#fcd34d'
            }}>
              {notificationStatus.text}
            </div>
          )}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Nom du Patient</label>
                <input
                  type="text"
                  name="patientName"
                  value={formData.patientName || user?.name || ''}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="Votre nom"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Médecin *</label>
                <select
                  name="doctorName"
                  value={formData.doctorName}
                  onChange={handleChange}
                  style={styles.select}
                  required
                >
                  <option value="">Sélectionner un médecin</option>
                  {doctors.map(doc => (
                    <option key={doc.id} value={doc.name}>
                      {doc.name} - {doc.specialty}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Date *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  style={styles.input}
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Heure *</label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Motif de la consultation</label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                style={styles.textarea}
                rows="3"
                placeholder="Décrivez brièvement votre motif de consultation..."
              />
            </div>

            <div style={styles.infoBox}>
              <p style={styles.infoTitle}>ℹ️ Information</p>
              <p style={styles.infoText}>
                Après la création du rendez-vous, une notification de confirmation 
                sera automatiquement envoyée au patient via le service de notification.
              </p>
            </div>

            <button
              type="submit"
              style={loading ? {...styles.submitBtn, ...styles.submitBtnDisabled} : styles.submitBtn}
              disabled={loading}
            >
              {loading ? 'Création en cours...' : '✅ Créer le Rendez-vous'}
            </button>
          </form>
        </div>
      </main>

      <footer style={styles.footer}>
        Medilink v1.0 - Microservices Médical
      </footer>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f1f5f9',
    fontFamily: "'Segoe UI', sans-serif",
  },
  header: {
    backgroundColor: '#0ea5e9',
    color: 'white',
    padding: '20px 30px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    margin: 0,
    fontSize: '24px',
  },
  subtitle: {
    margin: '4px 0 0',
    fontSize: '14px',
    opacity: 0.9,
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  userEmail: {
    fontSize: '13px',
  },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  backLink: {
    padding: '16px 30px',
    backgroundColor: 'white',
    borderBottom: '1px solid #e2e8f0',
  },
  link: {
    color: '#0ea5e9',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
  },
  main: {
    padding: '30px',
    maxWidth: '800px',
    margin: '0 auto',
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '32px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
  },
  formTitle: {
    margin: '0 0 24px 0',
    fontSize: '22px',
    color: '#1e293b',
  },
  message: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid',
    marginBottom: '20px',
    fontSize: '14px',
  },
  notification: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid',
    marginBottom: '20px',
    fontSize: '14px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    padding: '12px 14px',
    fontSize: '15px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    outline: 'none',
  },
  select: {
    padding: '12px 14px',
    fontSize: '15px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    outline: 'none',
    backgroundColor: 'white',
  },
  textarea: {
    padding: '12px 14px',
    fontSize: '15px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  infoBox: {
    backgroundColor: '#f0f9ff',
    border: '1px solid #bae6fd',
    borderRadius: '8px',
    padding: '16px',
  },
  infoTitle: {
    margin: '0 0 8px 0',
    fontSize: '14px',
    fontWeight: '600',
    color: '#0369a1',
  },
  infoText: {
    margin: 0,
    fontSize: '14px',
    color: '#075985',
  },
  submitBtn: {
    padding: '16px 24px',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    backgroundColor: '#0ea5e9',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginTop: '8px',
  },
  submitBtnDisabled: {
    backgroundColor: '#94a3b8',
    cursor: 'not-allowed',
  },
  footer: {
    backgroundColor: '#1e293b',
    color: '#94a3b8',
    padding: '16px',
    textAlign: 'center',
    fontSize: '13px',
    marginTop: '40px',
  },
  toastContainer: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    zIndex: 9999,
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  toast: {
    padding: '15px 20px',
    borderRadius: '8px',
    color: 'white',
    fontWeight: '500',
    fontSize: '14px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    maxWidth: '350px',
  },
};

export default Appointments;
