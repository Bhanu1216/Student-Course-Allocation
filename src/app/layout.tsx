import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'University Portal | Course Allocation',
  description: 'Official University Course Registration System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <header className="univ-header">
          <div className="container flex justify-between items-center" style={{ padding: '0 2rem' }}>
            <div className="flex items-center gap-4">
              {/* Fake University Logo Mark */}
              <div style={{
                width: '40px', 
                height: '40px', 
                backgroundColor: 'var(--secondary)', 
                color: 'var(--primary)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontWeight: 'bold', 
                fontFamily: 'Merriweather',
                fontSize: '1.2rem',
                borderRadius: '4px'
              }}>
                VU
              </div>
              <div className="title" style={{fontSize: '1.5rem', marginBottom: 0, color: 'white'}}>
                Vignan University
              </div>
            </div>
            
            <nav className="nav-links flex gap-2">
              <a href="/">Home</a>
              <a href="/student">Student Portal</a>
              <a href="/admin">Admin Dashboard</a>
            </nav>
          </div>
        </header>

        <main className="container" style={{ flex: 1 }}>
          {children}
        </main>

        <footer className="univ-footer">
          <p>&copy; {new Date().getFullYear()} Vignan University. All rights reserved.</p>
          <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', opacity: 0.7 }}>
            Automated Course Allocation System version 1.0
          </p>
        </footer>
      </body>
    </html>
  )
}
