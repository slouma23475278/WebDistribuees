import React from 'react';

const Documentation = () => {
  const docs = [
    { name: 'Architecture Microservices', file: 'architecture-microservices.html' },
    { name: 'Diagramme de Classe', file: 'diagramme-classe.html' },
    { name: 'Diagramme de Classe par Domaine', file: 'diagramme-classe-domaine.html' },
    { name: 'Principe de Keycloak', file: 'keycloak-principe.html' },
    { name: 'Communication Asynchrone', file: 'async-communication.html' },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>📚 Documentation Technique</h1>
        <p style={styles.subtitle}>Architecture et Diagrammes du Système Medilink</p>
      </div>
      
      <div style={styles.grid}>
        {docs.map((doc, index) => (
          <a 
            key={index}
            href={`../../documentation/${doc.file}`}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.card}
          >
            <div style={styles.cardIcon}>📄</div>
            <h3 style={styles.cardTitle}>{doc.name}</h3>
            <p style={styles.cardDesc}>Ouvrir dans nouvel onglet</p>
          </a>
        ))}
      </div>

      <div style={styles.footer}>
        <p>Fichiers hébergés dans <code>medilink-RendezVous/documentation/</code></p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    padding: '40px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1e293b',
    margin: '0 0 12px 0',
  },
  subtitle: {
    fontSize: '18px',
    color: '#64748b',
    margin: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px',
    maxWidth: '1200px',
    width: '100%',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '32px',
    textDecoration: 'none',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    color: '#1e293b',
  },
  cardHover: {
    transform: 'translateY(-8px)',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
  },
  cardIcon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: '600',
    margin: '0 0 8px 0',
  },
  cardDesc: {
    fontSize: '14px',
    color: '#64748b',
    margin: 0,
  },
  footer: {
    marginTop: '40px',
    padding: '20px',
    background: 'white',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    textAlign: 'center',
  },
};

export default Documentation;

