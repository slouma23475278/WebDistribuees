import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      // Check if user is a doctor - redirect to doctor dashboard
      // Doctor emails contain "medilink.com" in this demo
      if (email && email.includes('medilink.com')) {
        navigate('/doctor');
      } else {
        navigate('/dashboard');
      }
    } else {
      setError(result.error || 'Erreur de connexion');
    }

    setLoading(false);
  };

  const handlePatientClick = () => {
    setEmail('jean.dupont@example.com');
    setPassword('password');
  };

  const handleDoctorClick = () => {
    setEmail('dr.martin@medilink.com');
    setPassword('password');
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🏥</span>
          <h1 style={styles.title}>Medilink</h1>
          <p style={styles.subtitle}>Connexion à votre espace patient</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {error && (
            <div style={styles.error}>
              ⚠️ {error}
            </div>
          )}
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              placeholder="jean.dupont@example.com"
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              placeholder="••••••••"
              required
            />
          </div>

          <button 
            type="submit" 
            style={loading ? {...styles.button, ...styles.buttonDisabled} : styles.button}
            disabled={loading}
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>

          <div style={styles.demo}>
            <p style={styles.demoTitle}>🔑 Comptes démo:</p>
            <div style={styles.demoSection} onClick={handlePatientClick} onKeyDown={(e) => e.key === 'Enter' && handlePatientClick()} role="button" tabIndex={0}>
              <p style={styles.demoRole}>👤 Patient:</p>
              <p style={styles.demoCredentials}>Email: jean.dupont@example.com</p>
              <p style={styles.demoCredentials}>Mot de passe: password</p>
            </div>
            <div style={styles.demoSection} onClick={handleDoctorClick} onKeyDown={(e) => e.key === 'Enter' && handleDoctorClick()} role="button" tabIndex={0}>
              <p style={styles.demoRole}>👨‍⚕️ Médecin:</p>
              <p style={styles.demoCredentials}>Email: dr.martin@medilink.com</p>
              <p style={styles.demoCredentials}>Mot de passe: password</p>
            </div>
          </div>
          
          <div style={styles.docLinkContainer}>
            <Link to="/documentation" style={styles.docLink}>📚 Documentation Technique</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    padding: '20px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
    padding: '40px',
    width: '100%',
    maxWidth: '420px',
  },
  logo: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  logoIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '12px',
  },
  title: {
    margin: '0 0 8px 0',
    fontSize: '28px',
    fontWeight: '700',
    color: '#1e293b',
  },
  subtitle: {
    margin: 0,
    fontSize: '14px',
    color: '#64748b',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  error: {
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    padding: '12px 16px',
    borderRadius: '8px',
    fontSize: '14px',
    border: '1px solid #fecaca',
  },
  inputGroup: {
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
    padding: '12px 16px',
    fontSize: '15px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  button: {
    padding: '14px 24px',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    backgroundColor: '#0ea5e9',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    marginTop: '8px',
  },
  buttonDisabled: {
    backgroundColor: '#94a3b8',
    cursor: 'not-allowed',
  },
  demo: {
    marginTop: '24px',
    padding: '16px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
  demoTitle: {
    margin: '0 0 12px 0',
    fontSize: '14px',
    fontWeight: '600',
    color: '#475569',
  },
  demoSection: {
    marginBottom: '12px',
    paddingBottom: '12px',
    borderBottom: '1px solid #e2e8f0',
    cursor: 'pointer',
  },
  demoRole: {
    margin: '0 0 4px 0',
    fontSize: '13px',
    fontWeight: '600',
    color: '#0ea5e9',
  },
  demoCredentials: {
    margin: '0 0 2px 0',
    fontSize: '12px',
    color: '#64748b',
    fontFamily: 'monospace',
  },
  docLinkContainer: {
    marginTop: '16px',
    textAlign: 'center',
  },
  docLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#f1f5f9',
    color: '#0ea5e9',
    padding: '12px 24px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'all 0.2s',
    border: '2px solid transparent',
  },
};

export default Login;

