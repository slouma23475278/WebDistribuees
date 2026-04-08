import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:8560/api';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [pendingAppointments, setPendingAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('pending');
  const [toasts, setToasts] = useState([]);

  // Get doctor's name from user - extract "Martin" from "Dr. Marie Martin" or use email
  const getDoctorName = () => {
    if (user?.name) {
      // If name is "Dr. Marie Martin", extract "Marie Martin" or just "Martin"
      const parts = user.name.split(' ');
      if (parts.length >= 2) {
        return parts[parts.length - 1]; // Last name: "Martin"
      }
      return user.name;
    }
    // From email "dr.martin@medilink.com" -> "martin"
    return user?.email?.split('@')[0]?.replace('dr.', '') || 'martin';
  };
  
  const doctorName = getDoctorName();

  useEffect(() => {
    fetchAppointments();
    // Auto-refresh every 10 seconds to see new appointments
    const interval = setInterval(fetchAppointments, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      // Fetch all appointments
      const allRes = await fetch(`${API}/rendezvous`);
      const allData = allRes.ok ? await allRes.json() : [];
      
      // Filter appointments for this doctor - exact match or partial
      const doctorAppointments = allData.filter(apt => 
        apt.doctorName && (
          apt.doctorName.toLowerCase().includes(doctorName.toLowerCase()) ||
          doctorName.toLowerCase().includes(apt.doctorName.toLowerCase().split(' ').pop())
        )
      );
      setAppointments(doctorAppointments);
      
      // Fetch ALL pending appointments (system-wide)
      const pendingRes = await fetch(`${API}/rendezvous/pending`);
      const pendingData = pendingRes.ok ? await pendingRes.json() : [];
      
      // Filter pending for this doctor
      const doctorPending = pendingData.filter(apt => 
        apt.doctorName && (
          apt.doctorName.toLowerCase().includes(doctorName.toLowerCase()) ||
          doctorName.toLowerCase().includes(apt.doctorName.toLowerCase().split(' ').pop())
        )
      );
      setPendingAppointments(doctorPending);
    } catch (e) {
      console.error('Error fetching appointments:', e);
      addToast('Erreur lors du chargement des rendez-vous', 'error');
    }
    setLoading(false);
  };

  // Toast notification system
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleAccept = async (id) => {
    try {
      const res = await fetch(`${API}/rendezvous/${id}/accept`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (res.ok) {
        addToast('✅ Rendez-vous confirmé! Le patient sera notifié.', 'success');
        fetchAppointments();
      } else {
        addToast('❌ Erreur lors de la confirmation', 'error');
      }
    } catch (e) {
      addToast('❌ Erreur de connexion', 'error');
    }
  };

  const handleReject = async (id) => {
    try {
      const res = await fetch(`${API}/rendezvous/${id}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (res.ok) {
        addToast('❌ Rendez-vous refusé. Le patient sera notifié.', 'success');
        fetchAppointments();
      } else {
        addToast('❌ Erreur lors du refus', 'error');
      }
    } catch (e) {
      addToast('❌ Erreur de connexion', 'error');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: { bg: '#fef3c7', text: '#d97706', label: 'En attente' },
      CONFIRMED: { bg: '#d1fae5', text: '#059669', label: 'Confirmé' },
      CANCELED: { bg: '#fee2e2', text: '#dc2626', label: 'Annulé' }
    };
    return colors[status] || { bg: '#f3f4f6', text: '#6b7280', label: status };
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const stats = {
    total: appointments.length,
    pending: pendingAppointments.length,
    confirmed: appointments.filter(a => a.status === 'CONFIRMED').length,
    canceled: appointments.filter(a => a.status === 'CANCELED').length
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>🩺 Tableau de Bord Médecin</h1>
          <p style={styles.subtitle}>Bienvenue, Dr. {user?.name?.split(' ').pop() || 'Martin'}</p>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.userEmail}>{user?.email}</span>
          <button onClick={logout} style={styles.logoutBtn}>🚪 Déconnexion</button>
        </div>
      </header>

      {/* Toast Notifications */}
      <div style={styles.toastContainer}>
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            style={{
              ...styles.toast,
              backgroundColor: toast.type === 'success' ? '#10b981' : '#ef4444',
            }}
            onClick={() => removeToast(toast.id)}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Main Content */}
      <main style={styles.main}>
        {/* Stats Cards */}
        <section style={styles.statsSection}>
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <span style={styles.statIcon}>📋</span>
              <span style={styles.statNumber}>{stats.pending}</span>
              <span style={styles.statLabel}>En attente</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statIcon}>✅</span>
              <span style={styles.statNumber}>{stats.confirmed}</span>
              <span style={styles.statLabel}>Confirmés</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statIcon}>❌</span>
              <span style={styles.statNumber}>{stats.canceled}</span>
              <span style={styles.statLabel}>Annulés</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statIcon}>📊</span>
              <span style={styles.statNumber}>{stats.total}</span>
              <span style={styles.statLabel}>Total</span>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <section style={styles.tabsSection}>
          <div style={styles.tabs}>
            <button 
              style={{...styles.tab, ...(selectedTab === 'pending' ? styles.tabActive : {})}}
              onClick={() => setSelectedTab('pending')}
            >
              📋 Demandes en attente ({pendingAppointments.length})
            </button>
            <button 
              style={{...styles.tab, ...(selectedTab === 'all' ? styles.tabActive : {})}}
              onClick={() => setSelectedTab('all')}
            >
              📊 Tous les rendez-vous ({appointments.length})
            </button>
          </div>
        </section>

        {/* Appointments List */}
        <section style={styles.listSection}>
          {loading ? (
            <div style={styles.loading}>
              <div style={styles.spinner}></div>
              <p>Chargement...</p>
            </div>
          ) : (
            <>
              {(selectedTab === 'pending' ? pendingAppointments : appointments).length === 0 ? (
                <div style={styles.empty}>
                  <span style={styles.emptyIcon}>📅</span>
                  <p>Aucun rendez-vous {selectedTab === 'pending' ? 'en attente' : ''}</p>
                </div>
              ) : (
                <div style={styles.appointmentsList}>
                  {(selectedTab === 'pending' ? pendingAppointments : appointments).map(apt => {
                    const statusStyle = getStatusColor(apt.status);
                    return (
                      <div key={apt.id} style={styles.appointmentCard}>
                        <div style={styles.cardHeader}>
                          <span style={{...styles.statusBadge, backgroundColor: statusStyle.bg, color: statusStyle.text}}>
                            {statusStyle.label}
                          </span>
                          <span style={styles.appointmentId}>#{apt.id}</span>
                        </div>
                        
                        <div style={styles.cardBody}>
                          <div style={styles.infoRow}>
                            <span style={styles.infoLabel}>👤 Patient:</span>
                            <span style={styles.infoValue}>{apt.patientName || 'Non spécifié'}</span>
                          </div>
                          <div style={styles.infoRow}>
                            <span style={styles.infoLabel}>📅 Date:</span>
                            <span style={styles.infoValue}>{formatDate(apt.date)}</span>
                          </div>
                          <div style={styles.infoRow}>
                            <span style={styles.infoLabel}>⏰ Heure:</span>
                            <span style={styles.infoValue}>{apt.time || 'Non spécifiée'}</span>
                          </div>
                          {apt.reason && (
                            <div style={styles.infoRow}>
                              <span style={styles.infoLabel}>📝 Motif:</span>
                              <span style={styles.infoValue}>{apt.reason}</span>
                            </div>
                          )}
                        </div>

                        {apt.status === 'PENDING' && (
                          <div style={styles.cardActions}>
                            <button 
                              style={{...styles.actionBtn, ...styles.acceptBtn}}
                              onClick={() => handleAccept(apt.id)}
                            >
                              ✅ Accepter
                            </button>
                            <button 
                              style={{...styles.actionBtn, ...styles.rejectBtn}}
                              onClick={() => handleReject(apt.id)}
                            >
                              ❌ Refuser
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>

        {/* Refresh Button */}
        <button style={styles.refreshBtn} onClick={fetchAppointments}>
          🔄 Actualiser
        </button>
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        Medilink v1.0 - Tableau de Bord Médecin
      </footer>

      {/* Inline Styles */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    fontFamily: "'Segoe UI', sans-serif",
    backgroundColor: '#f1f5f9',
    minHeight: '100vh',
  },
  header: {
    backgroundColor: '#0ea5e9',
    color: 'white',
    padding: '20px 30px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '600',
  },
  subtitle: {
    margin: '5px 0 0',
    opacity: 0.9,
    fontSize: '14px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  userEmail: {
    fontSize: '14px',
    opacity: 0.9,
  },
  logoutBtn: {
    backgroundColor: 'white',
    color: '#0ea5e9',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '500',
    fontSize: '14px',
  },
  notification: {
    padding: '15px 20px',
    margin: '15px 30px',
    borderRadius: '8px',
    fontWeight: '500',
    textAlign: 'center',
  },
  main: {
    padding: '30px',
    maxWidth: '1000px',
    margin: '0 auto',
  },
  statsSection: {
    marginBottom: '30px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '15px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  statIcon: {
    fontSize: '24px',
    display: 'block',
    marginBottom: '8px',
  },
  statNumber: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#0ea5e9',
    display: 'block',
  },
  statLabel: {
    fontSize: '13px',
    color: '#64748b',
    marginTop: '5px',
    display: 'block',
  },
  tabsSection: {
    marginBottom: '20px',
  },
  tabs: {
    display: 'flex',
    gap: '10px',
    backgroundColor: 'white',
    padding: '8px',
    borderRadius: '10px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  },
  tab: {
    flex: 1,
    padding: '12px 20px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#64748b',
    cursor: 'pointer',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  tabActive: {
    backgroundColor: '#0ea5e9',
    color: 'white',
  },
  listSection: {
    marginBottom: '20px',
  },
  loading: {
    textAlign: 'center',
    padding: '60px',
    color: '#64748b',
  },
  spinner: {
    width: '40px',
    height: '40px',
    margin: '0 auto 15px',
    border: '3px solid #e2e8f0',
    borderTopColor: '#0ea5e9',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  empty: {
    backgroundColor: 'white',
    padding: '60px',
    textAlign: 'center',
    borderRadius: '12px',
    color: '#94a3b8',
  },
  emptyIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '15px',
  },
  appointmentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  appointmentCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    paddingBottom: '12px',
    borderBottom: '1px solid #f1f5f9',
  },
  statusBadge: {
    padding: '5px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },
  appointmentId: {
    fontSize: '13px',
    color: '#94a3b8',
  },
  cardBody: {
    marginBottom: '15px',
  },
  infoRow: {
    display: 'flex',
    marginBottom: '8px',
  },
  infoLabel: {
    width: '100px',
    fontSize: '14px',
    color: '#64748b',
    fontWeight: '500',
  },
  infoValue: {
    flex: 1,
    fontSize: '14px',
    color: '#334155',
  },
  cardActions: {
    display: 'flex',
    gap: '10px',
    paddingTop: '15px',
    borderTop: '1px solid #f1f5f9',
  },
  actionBtn: {
    flex: 1,
    padding: '12px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'all 0.2s',
  },
  acceptBtn: {
    backgroundColor: '#10b981',
    color: 'white',
  },
  rejectBtn: {
    backgroundColor: '#ef4444',
    color: 'white',
  },
  refreshBtn: {
    display: 'block',
    width: '100%',
    padding: '14px',
    backgroundColor: 'white',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    color: '#334155',
  },
  footer: {
    backgroundColor: '#1e293b',
    color: '#94a3b8',
    padding: '15px',
    textAlign: 'center',
    fontSize: '13px',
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
    cursor: 'pointer',
    animation: 'slideIn 0.3s ease-out',
    maxWidth: '350px',
  },
};

export default DoctorDashboard;
