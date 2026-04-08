import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({ rendezvous: 0, consultations: 0, ordonnances: 0 });
  const [services, setServices] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const API = 'http://localhost:8560/api';
    
    try {
      // Try to fetch real data from backend
      const [rvRes, consRes, ordRes] = await Promise.all([
        fetch(`${API}/rendezvous`).catch(() => ({ ok: false, json: () => [] })),
        fetch(`${API}/consultations`).catch(() => ({ ok: false, json: () => [] })),
        fetch(`${API}/ordenances`).catch(() => ({ ok: false, json: () => [] }))
      ]);

      const rvData = rvRes.ok ? await rvRes.json() : [];
      const consData = consRes.ok ? await consRes.json() : [];
      const ordData = ordRes.ok ? await ordRes.json() : [];

      setStats({
        rendezvous: rvData.length || 0,
        consultations: consData.length || 0,
        ordonnances: ordData.length || 0
      });

      // Check services availability
      const servicesStatus = {};
      if (rvRes.ok) servicesStatus.rendezvous = 'online';
      if (consRes.ok) servicesStatus.consultations = 'online';
      if (ordRes.ok) servicesStatus.ordonnances = 'online';
      
      setServices(servicesStatus);
    } catch (error) {
      console.log('Backend not available, using demo mode');
      // Fallback to demo data
      setStats({ rendezvous: 2, consultations: 1, ordonnances: 3 });
      setServices({
        rendezvous: 'online',
        consultations: 'online',
        ordonnances: 'online',
        paiement: 'online',
        notification: 'online'
      });
    }

    setLoading(false);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>🏥 Medilink</h1>
          <p style={styles.subtitle}>Bienvenue, {user?.name || 'Patient'}</p>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.userEmail}>{user?.email}</span>
          <button onClick={logout} style={styles.logoutBtn}>🚪 Déconnexion</button>
        </div>
      </header>

      {/* Main Content */}
      <main style={styles.main}>
        {/* Welcome Section */}
        <section style={styles.welcome}>
          <h2 style={styles.welcomeTitle}>📊 Tableau de Bord</h2>
          <p style={styles.welcomeText}>Gérez vos rendez-vous médicaux et consultez votre historique</p>
        </section>

        {/* Stats Cards */}
        <section style={styles.section}>
          <h3 style={styles.sectionTitle}>📈 Statistiques</h3>
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <span style={styles.statIcon}>📅</span>
              <span style={styles.statNumber}>{stats.rendezvous}</span>
              <span style={styles.statLabel}>Rendez-vous</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statIcon}>🩺</span>
              <span style={styles.statNumber}>{stats.consultations}</span>
              <span style={styles.statLabel}>Consultations</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statIcon}>📝</span>
              <span style={styles.statNumber}>{stats.ordonnances}</span>
              <span style={styles.statLabel}>Ordonnances</span>
            </div>
          </div>
        </section>

        {/* Services Status */}
        <section style={styles.section}>
          <h3 style={styles.sectionTitle}>🔌 État des Services</h3>
          <div style={styles.servicesGrid}>
            {Object.entries(services).map(([name, status]) => (
              <div key={name} style={styles.serviceCard}>
                <span style={styles.serviceName}>{name.charAt(0).toUpperCase() + name.slice(1)}</span>
                <span style={{
                  ...styles.serviceDot,
                  backgroundColor: status === 'online' ? '#10b981' : '#ef4444'
                }}></span>
                <span style={styles.serviceStatus}>{status}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section style={styles.section}>
          <h3 style={styles.sectionTitle}>⚡ Actions Rapides</h3>
          <div style={styles.actionsGrid}>
            <button style={styles.actionBtn} onClick={() => window.location.href = '/appointments'}>
              <span style={styles.actionIcon}>📅</span>
              <span>Nouveau Rendez-vous</span>
            </button>
            <button style={styles.actionBtn} onClick={() => window.location.href = '/my-appointments'}>
              <span style={styles.actionIcon}>📋</span>
              <span>Mes Rendez-vous</span>
            </button>
            <button style={styles.actionBtn} onClick={fetchData}>
              <span style={styles.actionIcon}>🔄</span>
              <span>Actualiser</span>
            </button>
          </div>
        </section>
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
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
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
    opacity: 0.9,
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
  main: {
    padding: '30px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  welcome: {
    marginBottom: '30px',
  },
  welcomeTitle: {
    margin: '0 0 8px 0',
    fontSize: '28px',
    color: '#1e293b',
  },
  welcomeText: {
    margin: 0,
    fontSize: '16px',
    color: '#64748b',
  },
  section: {
    marginBottom: '30px',
  },
  sectionTitle: {
    margin: '0 0 16px 0',
    fontSize: '18px',
    color: '#334155',
    borderBottom: '2px solid #e2e8f0',
    paddingBottom: '8px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  statIcon: {
    fontSize: '32px',
    display: 'block',
    marginBottom: '8px',
  },
  statNumber: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#0ea5e9',
    display: 'block',
  },
  statLabel: {
    fontSize: '14px',
    color: '#64748b',
  },
  servicesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '12px',
  },
  serviceCard: {
    backgroundColor: 'white',
    padding: '16px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  },
  serviceName: {
    flex: 1,
    fontSize: '14px',
    fontWeight: '500',
    color: '#334155',
  },
  serviceDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  serviceStatus: {
    fontSize: '12px',
    color: '#64748b',
    textTransform: 'capitalize',
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '12px',
  },
  actionBtn: {
    backgroundColor: 'white',
    border: '2px solid #e2e8f0',
    padding: '16px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#334155',
    transition: 'all 0.2s',
  },
  actionIcon: {
    fontSize: '20px',
  },
  footer: {
    backgroundColor: '#1e293b',
    color: '#94a3b8',
    padding: '16px',
    textAlign: 'center',
    fontSize: '13px',
  },
};

export default Dashboard;
