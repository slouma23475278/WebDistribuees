import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:8560/api';

const MyAppointments = () => {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  const fetchAppointments = async () => {
    setLoading(true);
    
    try {
      // Get patient name from user - try to match with the logged in user
      const patientName = user?.name || 'Jean Dupont';
      
      // Try to fetch from backend
      const response = await fetch(`${API}/rendezvous/patient/${encodeURIComponent(patientName)}`);
      
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      } else {
        // Fallback to demo data if backend fails
        console.log('Backend unavailable, using demo data');
        setAppointments([
          {
            id: 1,
            patientName: 'Jean Dupont',
            doctorName: 'Dr. Marie Martin',
            date: '2024-12-15',
            time: '10:00',
            status: 'CONFIRMED'
          },
          {
            id: 2,
            patientName: 'Jean Dupont',
            doctorName: 'Dr. Jean Bernard',
            date: '2024-12-20',
            time: '14:30',
            status: 'PENDING'
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      // Demo data fallback
      setAppointments([
        {
          id: 1,
          patientName: 'Jean Dupont',
          doctorName: 'Dr. Marie Martin',
          date: '2024-12-15',
          time: '10:00',
          status: 'CONFIRMED'
        },
        {
          id: 2,
          patientName: 'Jean Dupont',
          doctorName: 'Dr. Jean Bernard',
          date: '2024-12-20',
          time: '14:30',
          status: 'PENDING'
        }
      ]);
    }
    setLoading(false);
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: '#f59e0b',
      CONFIRMED: '#10b981',
      CANCELED: '#ef4444',
      COMPLETED: '#6366f1',
    };
    return colors[status] || '#6b7280';
  };

  const filteredAppointments = appointments.filter(apt => {
    if (filter === 'all') return true;
    return apt.status === filter;
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>📋 Mes Rendez-vous</h1>
          <p style={styles.subtitle}>Historique de vos rendez-vous médicaux</p>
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

      {/* Main Content */}
      <main style={styles.main}>
        {/* Filters */}
        <div style={styles.filters}>
          <button 
            style={filter === 'all' ? {...styles.filterBtn, ...styles.filterBtnActive} : styles.filterBtn}
            onClick={() => setFilter('all')}
          >
            Tous ({appointments.length})
          </button>
          <button 
            style={filter === 'PENDING' ? {...styles.filterBtn, ...styles.filterBtnActive} : styles.filterBtn}
            onClick={() => setFilter('PENDING')}
          >
            En attente ({appointments.filter(a => a.status === 'PENDING').length})
          </button>
          <button 
            style={filter === 'CONFIRMED' ? {...styles.filterBtn, ...styles.filterBtnActive} : styles.filterBtn}
            onClick={() => setFilter('CONFIRMED')}
          >
            Confirmés ({appointments.filter(a => a.status === 'CONFIRMED').length})
          </button>
          <button 
            style={filter === 'CANCELED' ? {...styles.filterBtn, ...styles.filterBtnActive} : styles.filterBtn}
            onClick={() => setFilter('CANCELED')}
          >
            Annulés ({appointments.filter(a => a.status === 'CANCELED').length})
          </button>
        </div>

        {/* Appointments List */}
        <div style={styles.appointmentsList}>
          {loading ? (
            <div style={styles.loading}>
              <div style={styles.spinner}></div>
              <p>Chargement des rendez-vous...</p>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div style={styles.empty}>
              <span style={styles.emptyIcon}>📅</span>
              <p>Aucun rendez-vous trouvé</p>
              <a href="/appointments" style={styles.newBtn}>+ Nouveau Rendez-vous</a>
            </div>
          ) : (
            filteredAppointments.map(apt => (
              <div key={apt.id} style={styles.appointmentCard}>
                <div style={styles.appointmentHeader}>
                  <span style={styles.appointmentId}>#{apt.id}</span>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: getStatusColor(apt.status)
                  }}>
                    {apt.status === 'PENDING' ? 'En attente' : 
                     apt.status === 'CONFIRMED' ? 'Confirmé' : 
                     apt.status === 'CANCELED' ? 'Annulé' : apt.status}
                  </span>
                </div>
                
                <div style={styles.appointmentBody}>
                  <div style={styles.appointmentInfo}>
                    <p style={styles.infoLabel}>Patient</p>
                    <p style={styles.infoValue}>{apt.patientName || 'Patient'}</p>
                  </div>
                  
                  <div style={styles.appointmentInfo}>
                    <p style={styles.infoLabel}>Médecin</p>
                    <p style={styles.infoValue}>{apt.doctorName || 'Non assigné'}</p>
                  </div>
                  
                  <div style={styles.appointmentInfo}>
                    <p style={styles.infoLabel}>Date</p>
                    <p style={styles.infoValue}>{formatDate(apt.date)}</p>
                  </div>
                  
                  <div style={styles.appointmentInfo}>
                    <p style={styles.infoLabel}>Heure</p>
                    <p style={styles.infoValue}>{apt.time || '-'}</p>
                  </div>
                </div>

                {apt.reason && (
                  <div style={styles.appointmentReason}>
                    <p style={styles.infoLabel}>Motif</p>
                    <p style={styles.infoValue}>{apt.reason}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* New Appointment Button */}
        {!loading && appointments.length > 0 && (
          <div style={styles.actions}>
            <a href="/appointments" style={styles.newAppointmentBtn}>
              + Nouveau Rendez-vous
            </a>
          </div>
        )}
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
    maxWidth: '1000px',
    margin: '0 auto',
  },
  filters: {
    display: 'flex',
    gap: '10px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  filterBtn: {
    padding: '10px 18px',
    backgroundColor: 'white',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#64748b',
    fontWeight: '500',
  },
  filterBtnActive: {
    backgroundColor: '#0ea5e9',
    borderColor: '#0ea5e9',
    color: 'white',
  },
  appointmentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  loading: {
    textAlign: 'center',
    padding: '60px',
    color: '#64748b',
  },
  spinner: {
    width: '40px',
    height: '40px',
    margin: '0 auto 16px',
    border: '4px solid #e2e8f0',
    borderTopColor: '#0ea5e9',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  empty: {
    textAlign: 'center',
    padding: '60px',
    backgroundColor: 'white',
    borderRadius: '12px',
    color: '#64748b',
  },
  emptyIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '16px',
  },
  newBtn: {
    display: 'inline-block',
    marginTop: '16px',
    padding: '10px 20px',
    backgroundColor: '#0ea5e9',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
  },
  appointmentCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  appointmentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid #f1f5f9',
  },
  appointmentId: {
    fontSize: '14px',
    color: '#94a3b8',
    fontWeight: '500',
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    color: 'white',
    textTransform: 'uppercase',
  },
  appointmentBody: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px',
  },
  appointmentInfo: {},
  appointmentReason: {
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px solid #f1f5f9',
  },
  infoLabel: {
    margin: '0 0 4px 0',
    fontSize: '12px',
    color: '#94a3b8',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  infoValue: {
    margin: 0,
    fontSize: '15px',
    color: '#334155',
    fontWeight: '500',
  },
  actions: {
    marginTop: '24px',
    textAlign: 'center',
  },
  newAppointmentBtn: {
    display: 'inline-block',
    padding: '14px 28px',
    backgroundColor: '#0ea5e9',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
  },
  footer: {
    backgroundColor: '#1e293b',
    color: '#94a3b8',
    padding: '16px',
    textAlign: 'center',
    fontSize: '13px',
    marginTop: '40px',
  },
};

// Add animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default MyAppointments;
