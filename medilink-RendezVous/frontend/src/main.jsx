import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Documentation from './pages/Documentation';
import Appointments from './pages/Appointments';
import MyAppointments from './pages/MyAppointments';
import DoctorDashboard from './pages/DoctorDashboard';

// Legacy App component for backward compatibility
function App() {
  const [view, setView] = React.useState('dashboard');
  const [action, setAction] = React.useState('list');
  const [loading, setLoading] = React.useState(true);
  const [services, setServices] = React.useState({});
  const [rendezVous, setRendezVous] = React.useState([]);
  const [consultations, setConsultations] = React.useState([]);
  const [ordonnances, setOrdonnances] = React.useState([]);
  const [rvForm, setRvForm] = React.useState({ patientName: '', doctorName: '', date: '', time: '' });
  const [consultForm, setConsultForm] = React.useState({ patientId: '', patientName: '', doctorId: '', diagnostic: '', prescription: '' });
  const [ordForm, setOrdForm] = React.useState({ patientId: '', patientName: '', doctorId: '', medications: '', dosage: '', instructions: '' });

  const API = 'http://localhost:8560';

  const checkServices = React.useCallback(async () => {
    const results = await Promise.allSettled([
      fetch(`${API}/rendezvous`).then(r => r.ok).catch(() => false),
      fetch(`${API}/consultations`).then(r => r.ok).catch(() => false),
      fetch(`${API}/ordenances`).then(r => r.ok).catch(() => false)
    ]);
    setServices({
      rendezvous: results[0].status === 'fulfilled' && results[0].value ? 'online' : 'offline',
      consultations: results[1].status === 'fulfilled' && results[1].value ? 'online' : 'offline',
      ordonnances: results[2].status === 'fulfilled' && results[2].value ? 'online' : 'offline'
    });
  }, []);

  const fetchData = React.useCallback(async () => {
    setLoading(true);
    await checkServices();
    try {
      const [rvRes, consultRes, ordRes] = await Promise.all([
        fetch(`${API}/rendezvous`).catch(() => ({ ok: false, json: () => [] })),
        fetch(`${API}/consultations`).catch(() => ({ ok: false, json: () => [] })),
        fetch(`${API}/ordenances`).catch(() => ({ ok: false, json: () => [] }))
      ]);
      setRendezVous(rvRes.ok ? await rvRes.json() : []);
      setConsultations(consultRes.ok ? await consultRes.json() : []);
      setOrdonnances(ordRes.ok ? await ordRes.json() : []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [checkServices]);

  React.useEffect(() => { fetchData(); }, [fetchData]);

  const handleRvChange = e => setRvForm({ ...rvForm, [e.target.name]: e.target.value });
  const handleConsultChange = e => setConsultForm({ ...consultForm, [e.target.name]: e.target.value });
  const handleOrdChange = e => setOrdForm({ ...ordForm, [e.target.name]: e.target.value });

  const submitRv = async e => {
    e.preventDefault();
    try {
      const payload = { ...rvForm, status: 'PENDING' };
      const res = await fetch(`${API}/rendezvous`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) { alert('✅ Rendez-vous créé!'); setRvForm({ patientName: '', doctorName: '', date: '', time: '' }); fetchData(); setAction('list'); }
      else alert('❌ Erreur');
    } catch { alert('❌ Erreur'); }
  };

  const submitConsult = async e => {
    e.preventDefault();
    try {
      const payload = { ...consultForm, status: 'SCHEDULED' };
      const res = await fetch(`${API}/consultations`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) { alert('✅ Consultation créée!'); setConsultForm({ patientId: '', patientName: '', doctorId: '', diagnostic: '', prescription: '' }); fetchData(); setAction('list'); }
      else alert('❌ Erreur');
    } catch { alert('❌ Erreur'); }
  };

  const submitOrd = async e => {
    e.preventDefault();
    try {
      const payload = { ...ordForm, status: 'ACTIVE' };
      const res = await fetch(`${API}/ordenances`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) { alert('✅ Ordonnance créée!'); setOrdForm({ patientId: '', patientName: '', doctorId: '', medications: '', dosage: '', instructions: '' }); fetchData(); setAction('list'); }
      else alert('❌ Erreur');
    } catch { alert('❌ Erreur'); }
  };

  function StatusBadge({ status }) {
    const colors = { PENDING: '#f59e0b', CONFIRMED: '#10b981', CANCELED: '#ef4444', SCHEDULED: '#3b82f6', COMPLETED: '#6366f1', ACTIVE: '#10b981' };
    return <span style={{ backgroundColor: colors[status] || '#6b7280', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: '600' }}>{status || 'N/A'}</span>;
  }

  function Loading() {
    return <div style={{ textAlign: 'center', padding: '40px' }}><div style={{ width: '36px', height: '36px', margin: '0 auto', border: '3px solid #e2e8f0', borderTopColor: '#0ea5e9', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div></div>;
  }

  function FormField({ label, name, value, onChange, type = 'text', required = false, options = [], placeholder = '' }) {
    if (type === 'select') {
      return <div style={styles.formGroup}><label style={styles.label}>{label}</label><select name={name} value={value} onChange={onChange} style={styles.select} required={required}><option value="">-- Sélectionner --</option>{options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>;
    }
    return <div style={styles.formGroup}><label style={styles.label}>{label}</label><input type={type} name={name} value={value} onChange={onChange} style={styles.input} required={required} placeholder={placeholder} /></div>;
  }

  function FormButton({ children, onClick, type = 'button', color = '#0ea5e9' }) {
    return <button type={type} onClick={onClick} style={{ ...styles.btn, backgroundColor: color }}>{children}</button>;
  }

  function DataTable({ columns, data, emptyMsg }) {
    if (!data || data.length === 0) return <div style={styles.empty}><p>{emptyMsg}</p></div>;
    return (
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead><tr style={styles.th}>{columns.map(c => <th key={c.key} style={styles.thCell}>{c.label}</th>)}</tr></thead>
          <tbody>{data.map((row, i) => <tr key={row.id || i} style={styles.tr}>{columns.map(c => <td key={c.key} style={styles.td}>{c.render ? c.render(row[c.key], row) : row[c.key]}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }

  const rvCols = [{ key: 'id', label: 'ID' }, { key: 'patientName', label: 'Patient' }, { key: 'doctorName', label: 'Médecin' }, { key: 'date', label: 'Date', render: v => v ? v.substring(0, 10) : '-' }, { key: 'time', label: 'Heure' }, { key: 'status', label: 'Statut', render: v => <StatusBadge status={v} /> }];
  const consultCols = [{ key: 'id', label: 'ID' }, { key: 'patientId', label: 'Patient ID' }, { key: 'patientName', label: 'Nom Patient' }, { key: 'diagnostic', label: 'Diagnostic' }, { key: 'status', label: 'Statut', render: v => <StatusBadge status={v} /> }];
  const ordCols = [{ key: 'id', label: 'ID' }, { key: 'patientId', label: 'Patient ID' }, { key: 'patientName', label: 'Patient' }, { key: 'medications', label: 'Médicaments' }, { key: 'dosage', label: 'Dosage' }];

  return (
    <div style={styles.app}>
      <header style={styles.header}><div><h1 style={styles.title}>🏥 Medilink - Médecin</h1><p style={styles.subtitle}>Gestion des patients</p></div><button style={styles.refreshBtn} onClick={fetchData}>🔄</button></header>
      <nav style={styles.nav}>
        <button style={{ ...styles.navBtn, ...(view === 'dashboard' ? styles.navBtnAct : {}) }} onClick={() => setView('dashboard')}>📊 Dashboard</button>
        <button style={{ ...styles.navBtn, ...(view === 'rendezvous' ? styles.navBtnAct : {}) }} onClick={() => { setView('rendezvous'); setAction('list'); }}>📅 Rendez-vous</button>
        <button style={{ ...styles.navBtn, ...(view === 'consultation' ? styles.navBtnAct : {}) }} onClick={() => { setView('consultation'); setAction('list'); }}>🩺 Consultations</button>
        <button style={{ ...styles.navBtn, ...(view === 'ordonnance' ? styles.navBtnAct : {}) }} onClick={() => { setView('ordonnance'); setAction('list'); }}>📝 Ordonnances</button>
        <button style={{ ...styles.navBtn, ...(view === 'patient' ? styles.navBtnAct : {}) }} onClick={() => window.location.href = '/login'}>🔐 Patient</button>
      </nav>
      <main style={styles.main}>
        {loading ? <Loading /> : (
          <>
            {view === 'dashboard' && (
              <div>
                <section style={styles.section}><h2 style={styles.sectionTitle}>🔌 Services</h2><div style={styles.svcGrid}>{Object.entries(services).map(([n, s]) => <div key={n} style={styles.svcCard}><span style={{ textTransform: 'capitalize' }}>{n}</span><span style={{ ...styles.svcDot, backgroundColor: s === 'online' ? '#10b981' : '#ef4444' }}></span></div>)}</div></section>
                <section style={styles.section}><h2 style={styles.sectionTitle}>📈 Résumé</h2><div style={styles.statGrid}><div style={styles.stat}><span style={styles.statNum}>{rendezVous.length}</span><span style={styles.statLbl}>RV</span></div><div style={styles.stat}><span style={styles.statNum}>{consultations.length}</span><span style={styles.statLbl}>Consult</span></div><div style={styles.stat}><span style={styles.statNum}>{ordonnances.length}</span><span style={styles.statLbl}>Ordonn</span></div></div></section>
              </div>
            )}
            {view === 'rendezvous' && (
              <div>
                <div style={styles.tabs}><button style={{ ...styles.tab, ...(action === 'list' ? styles.tabAct : {}) }} onClick={() => setAction('list')}>📋 Liste</button><button style={{ ...styles.tab, ...(action === 'add' ? styles.tabAct : {}) }} onClick={() => setAction('add')}>➕ Nouveau</button></div>
                {action === 'list' ? <section style={styles.section}><h2 style={styles.sectionTitle}>📅 Liste des Rendez-vous ({rendezVous.length})</h2><DataTable columns={rvCols} data={rendezVous} emptyMsg="Aucun rendez-vous" /></section> : <section style={styles.section}><h2 style={styles.sectionTitle}>➕ Nouveau Rendez-vous</h2><form onSubmit={submitRv} style={styles.form}><div style={styles.formRow}><FormField label="Patient" name="patientName" value={rvForm.patientName} onChange={handleRvChange} required placeholder="Nom du patient" /><FormField label="Médecin" name="doctorName" value={rvForm.doctorName} onChange={handleRvChange} required placeholder="Dr. Nom" /></div><div style={styles.formRow}><FormField label="Date" name="date" type="date" value={rvForm.date} onChange={handleRvChange} required /><FormField label="Heure" name="time" type="time" value={rvForm.time} onChange={handleRvChange} required /></div><FormButton>✅ Créer</FormButton></form></section>}
              </div>
            )}
            {view === 'consultation' && (
              <div>
                <div style={styles.tabs}><button style={{ ...styles.tab, ...(action === 'list' ? styles.tabAct : {}) }} onClick={() => setAction('list')}>📋 Liste</button><button style={{ ...styles.tab, ...(action === 'add' ? styles.tabAct : {}) }} onClick={() => setAction('add')}>➕ Nouvelle</button></div>
                {action === 'list' ? <section style={styles.section}><h2 style={styles.sectionTitle}>🩺 Liste des Consultations ({consultations.length})</h2><DataTable columns={consultCols} data={consultations} emptyMsg="Aucune consultation" /></section> : <section style={styles.section}><h2 style={styles.sectionTitle}>🩺 Nouvelle Consultation</h2><form onSubmit={submitConsult} style={styles.form}><div style={styles.formRow}><FormField label="Patient ID" name="patientId" type="number" value={consultForm.patientId} onChange={handleConsultChange} required /><FormField label="Nom Patient" name="patientName" value={consultForm.patientName} onChange={handleConsultChange} required placeholder="Nom complet" /></div><div style={styles.formRow}><FormField label="Médecin" name="doctorId" type="select" value={consultForm.doctorId} onChange={handleConsultChange} options={[{value:'1',label:'Dr. Martin'},{value:'2',label:'Dr. Bernard'}]} /><FormField label="Diagnostic" name="diagnostic" value={consultForm.diagnostic} onChange={handleConsultChange} placeholder="Diagnostic..." /></div><div style={styles.formGroup}><label style={styles.label}>Prescription</label><textarea name="prescription" value={consultForm.prescription} onChange={handleConsultChange} style={styles.textarea} rows="3" /></div><FormButton>✅ Enregistrer</FormButton></form></section>}
              </div>
            )}
            {view === 'ordonnance' && (
              <div>
                <div style={styles.tabs}><button style={{ ...styles.tab, ...(action === 'list' ? styles.tabAct : {}) }} onClick={() => setAction('list')}>📋 Liste</button><button style={{ ...styles.tab, ...(action === 'add' ? styles.tabAct : {}) }} onClick={() => setAction('add')}>➕ Nouvelle</button></div>
                {action === 'list' ? <section style={styles.section}><h2 style={styles.sectionTitle}>📝 Liste des Ordonnances ({ordonnances.length})</h2><DataTable columns={ordCols} data={ordonnances} emptyMsg="Aucune ordonnance" /></section> : <section style={styles.section}><h2 style={styles.sectionTitle}>📝 Nouvelle Ordonnance</h2><form onSubmit={submitOrd} style={styles.form}><div style={styles.formRow}><FormField label="Patient ID" name="patientId" type="number" value={ordForm.patientId} onChange={handleOrdChange} required /><FormField label="Nom Patient" name="patientName" value={ordForm.patientName} onChange={handleOrdChange} required placeholder="Nom complet" /></div><div style={styles.formRow}><FormField label="Médecin" name="doctorId" type="select" value={ordForm.doctorId} onChange={handleOrdChange} options={[{value:'1',label:'Dr. Martin'},{value:'2',label:'Dr. Bernard'}]} /><FormField label="Dosage" name="dosage" value={ordForm.dosage} onChange={handleOrdChange} placeholder="Ex: 500mg" /></div><div style={styles.formGroup}><label style={styles.label}>Médicaments</label><textarea name="medications" value={ordForm.medications} onChange={handleOrdChange} style={styles.textarea} rows="3" placeholder="Liste des médicaments..." /></div><div style={styles.formGroup}><label style={styles.label}>Instructions</label><input name="instructions" value={ordForm.instructions} onChange={handleOrdChange} style={styles.input} placeholder="À prendre pendant les repas" /></div><FormButton>✅ Créer l'Ordonnance</FormButton></form></section>}
              </div>
            )}
          </>
        )}
      </main>
      <footer style={styles.footer}>Medilink v1.0 - Microservices</footer>
    </div>
  );
}

const styles = {
  app: { fontFamily: "'Segoe UI', sans-serif", backgroundColor: '#f1f5f9', minHeight: '100vh' },
  header: { backgroundColor: '#0ea5e9', color: 'white', padding: '15px 25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { margin: 0, fontSize: '22px' },
  subtitle: { margin: '3px 0 0', opacity: 0.85, fontSize: '13px' },
  refreshBtn: { backgroundColor: 'white', color: '#0ea5e9', border: 'none', padding: '8px 14px', borderRadius: '5px', cursor: 'pointer', fontSize: '16px' },
  nav: { display: 'flex', gap: '4px', padding: '12px 25px', backgroundColor: 'white', borderBottom: '1px solid #e2e8f0' },
  navBtn: { padding: '8px 16px', border: 'none', backgroundColor: 'transparent', color: '#64748b', cursor: 'pointer', borderRadius: '5px', fontSize: '14px', fontWeight: '500' },
  navBtnAct: { backgroundColor: '#0ea5e9', color: 'white' },
  main: { padding: '20px 25px' },
  section: { marginBottom: '25px' },
  sectionTitle: { margin: '0 0 15px', fontSize: '18px', color: '#334155', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' },
  svcGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' },
  svcCard: { backgroundColor: 'white', padding: '12px 15px', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', fontWeight: '500' },
  svcDot: { width: '10px', height: '10px', borderRadius: '50%' },
  statGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' },
  stat: { backgroundColor: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' },
  statNum: { display: 'block', fontSize: '32px', fontWeight: '700', color: '#0ea5e9' },
  statLbl: { display: 'block', fontSize: '13px', color: '#64748b', marginTop: '3px' },
  tabs: { display: 'flex', gap: '4px', marginBottom: '20px' },
  tab: { padding: '8px 16px', border: 'none', backgroundColor: '#e2e8f0', color: '#64748b', cursor: 'pointer', borderRadius: '5px', fontSize: '14px' },
  tabAct: { backgroundColor: '#0ea5e9', color: 'white' },
  form: { backgroundColor: 'white', padding: '20px', borderRadius: '8px' },
  formGroup: { marginBottom: '14px' },
  formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' },
  label: { display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '13px', color: '#374151' },
  input: { width: '100%', padding: '9px', border: '1px solid #d1d5db', borderRadius: '5px', fontSize: '14px' },
  select: { width: '100%', padding: '9px', border: '1px solid #d1d5db', borderRadius: '5px', fontSize: '14px' },
  textarea: { width: '100%', padding: '9px', border: '1px solid #d1d5db', borderRadius: '5px', fontSize: '14px', resize: 'vertical' },
  btn: { color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' },
  tableWrap: { backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { backgroundColor: '#f8fafc' },
  thCell: { padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569', borderBottom: '1px solid #e2e8f0' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '12px', fontSize: '13px', color: '#334155' },
  empty: { backgroundColor: 'white', padding: '40px', textAlign: 'center', color: '#94a3b8', borderRadius: '8px' },
  footer: { backgroundColor: '#1e293b', color: '#94a3b8', padding: '12px', textAlign: 'center', fontSize: '13px' }
};

// Main App with Router
function MainApp() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          
          {/* Legacy route - redirects to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Protected routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/appointments" element={
            <ProtectedRoute>
              <Appointments />
            </ProtectedRoute>
          } />
          <Route path="/my-appointments" element={
            <ProtectedRoute>
              <MyAppointments />
            </ProtectedRoute>
          } />
          
          <Route path="/documentation" element={
            <ProtectedRoute>
              <Documentation />
            </ProtectedRoute>
          } />
          
          {/* Doctor Dashboard - for doctors to accept/reject appointments */}
          <Route path="/doctor" element={
            <ProtectedRoute>
              <DoctorDashboard />
            </ProtectedRoute>
          } />
          
          {/* Legacy admin view */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <App />
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

const style = document.createElement('style');
style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
document.head.appendChild(style);
createRoot(document.getElementById('root')).render(<MainApp />);
