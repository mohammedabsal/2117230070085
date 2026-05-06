export default function BackendHomePage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: '#f8fafc',
        fontFamily: 'Arial, sans-serif',
        padding: '2rem',
      }}
    >
      <section style={{ maxWidth: 720, textAlign: 'center' }}>
        <p style={{ letterSpacing: '0.24em', textTransform: 'uppercase', color: '#94a3b8' }}>
          Notification API
        </p>
        <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', margin: '0.5rem 0 1rem' }}>
          Backend services are online.
        </h1>
        <p style={{ fontSize: '1.1rem', lineHeight: 1.7, color: '#cbd5e1' }}>
          REST endpoints, socket support, response helpers, and custom logging middleware are
          ready for the frontend application.
        </p>
      </section>
    </main>
  );
}
