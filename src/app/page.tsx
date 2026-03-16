import Link from 'next/link';

export default function Home() {
  return (
    <>
      <div className="marquee-container" style={{ borderRadius: 'var(--radius)' }}>
        <div className="marquee-content">
          🚨 IMPORTANT ANNOUNCEMENT: Fall 2026 Course Registration is now OPEN. Students must declare their priorities before the deadline on 27th March 2026.
        </div>
      </div>
      
      {/* Background Campus Banner Hero */}
      <div style={{
        position: 'relative',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: '6vh',
        background: 'linear-gradient(to bottom, rgba(244, 247, 246, 0.2), rgba(244, 247, 246, 1)), url("/campus-bg.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'top center',
        minHeight: '400px',
        borderBottom: '1px solid var(--border)'
      }}>
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          padding: '3rem 2rem',
        borderRadius: 'var(--radius)',
        maxWidth: '800px',
        width: '100%',
        boxShadow: 'var(--shadow-md)'
      }}>
        <h1 className="serif-heading" style={{ fontSize: '3rem', marginBottom: '1rem', textAlign: 'center' }}>
          Welcome to the Portal
        </h1>
        <p className="subtitle" style={{ maxWidth: 650, margin: '0 auto 2rem auto', color: 'var(--text-secondary)', textAlign: 'center' }}>
          The official Vignan University Course Registration and Preference system. 
          Use this portal to declare your academic intentions, view prerequisite statuses, and participate in the automated allocation process.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
          <Link href="/student" className="btn btn-student" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>
            Enter Student Portal
          </Link>
          <Link href="/admin" className="btn btn-student" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>
            Faculty Portal
          </Link>
        </div>
      </div>

      <div className="flex gap-6 justify-center" style={{ marginTop: '4rem', maxWidth: '1000px', width: '100%' }}>
        <div className="card text-left flex-col" style={{ flex: 1, borderTop: '4px solid var(--secondary)', minHeight: '220px', justifyContent: 'flex-start' }}>
          <h3 className="serif-heading" style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>Top 100 National Ranking</h3>
          <p className="text-secondary" style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>Consistently ranked among the top 100 universities in India by NIRF (National Institutional Ranking Framework) for excellence in engineering and technology.</p>
        </div>
        <div className="card text-left flex-col" style={{ flex: 1, borderTop: '4px solid var(--primary)', minHeight: '220px', justifyContent: 'flex-start' }}>
          <h3 className="serif-heading" style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>NAAC A+ Accreditation</h3>
          <p className="text-secondary" style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>Recognized with the prestigious A+ grade by the National Assessment and Accreditation Council for outstanding academic standards, infrastructure, and teaching methodologies.</p>
        </div>
        <div className="card text-left flex-col" style={{ flex: 1, borderTop: '4px solid var(--text-muted)', minHeight: '220px', justifyContent: 'flex-start' }}>
          <h3 className="serif-heading" style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>Highest Placement Records</h3>
          <p className="text-secondary" style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>Achieving near 100% placements year over year with top multinational corporations, empowering students through comprehensive industry-aligned training programs.</p>
        </div>
      </div>
    </div>
    </>
  )
}
