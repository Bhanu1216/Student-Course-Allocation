"use client";
import { useState, useEffect } from 'react';

export default function AdminPortal() {
  const [allocations, setAllocations] = useState<any[]>([]);
  const [preferences, setPreferences] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{insertedCount: number} | null>(null);

  // Authentication State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [passcode, setPasscode] = useState('');

  const loadAllocations = () => {
    fetch('/api/allocations').then(r => r.json()).then(setAllocations);
    fetch('/api/preferences').then(r => r.json()).then(setPreferences);
  };

  useEffect(() => {
    if (isAdminLoggedIn) {
      loadAllocations();
    }
  }, [isAdminLoggedIn]);

  const triggerAllocation = async () => {
    if (!confirm('FACULTY WARNING: This overrides the current operational allocation data and forces a complete recalculation standard. Do you wish to proceed?')) return;
    
    setLoading(true);
    setResults(null);
    try {
      const res = await fetch('/api/admin/allocate', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setResults({ insertedCount: data.insertedCount });
        loadAllocations();
      } else {
        alert('Exception in Allocation Engine: ' + data.error);
      }
    } catch (e) {
      console.error(e);
      alert('Critical Communication Error with Allocation Server');
    }
    setLoading(false);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === 'admin123') {
      setIsAdminLoggedIn(true);
    } else {
      alert("Invalid Admin Passcode.");
      setPasscode('');
    }
  };

  if (!isAdminLoggedIn) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', background: '#f0f2f5', margin: '-2rem', marginTop: '0', fontFamily: 'Arial, sans-serif', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#fff', borderTop: '4px solid #1a73e8', padding: '3rem 2rem', width: '100%', maxWidth: '400px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', textAlign: 'center', borderRadius: '4px' }}>
          <h2 style={{ margin: '0 0 1rem 0', color: '#444', fontSize: '1.8rem', fontWeight: 'normal' }}>
            <span style={{ color: '#2b3a4a', fontWeight: 'bold' }}>Faculty</span> <span style={{ color: '#777' }}>Login</span>
          </h2>
          <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '2rem' }}>Restricted faculty access.</p>
          
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#333', marginBottom: '0.5rem' }}>Secure Faculty Passcode</label>
              <input 
                type="password" 
                value={passcode}
                onChange={e => setPasscode(e.target.value)}
                placeholder="Enter passcode" 
                style={{ width: '100%', padding: '0.9rem', border: '1px solid #ddd', fontSize: '1rem', borderRadius: '4px' }} 
                required 
              />
            </div>
            <button type="submit" style={{ width: '100%', background: '#1a82e2', color: 'white', border: 'none', padding: '0.9rem', fontSize: '0.95rem', cursor: 'pointer', fontWeight: 'bold', letterSpacing: '0.05em', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', borderRadius: '4px' }}>
              AUTHENTICATE
            </button>
          </form>
          <div style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: '#999' }}>
            Hint for local testing: `admin123`
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginTop: '2rem' }}>
      <div className="flex justify-between items-center" style={{ borderBottom: '2px solid var(--border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 className="title serif-heading">Faculty Dashboard</h1>
          <p className="subtitle" style={{ margin: 0 }}>System Control & Report Dashboard</p>
        </div>
        <button 
          className="btn btn-primary" 
          style={{ padding: '0.8rem 1.5rem', boxShadow: '0 4px 6px rgba(0, 51, 102, 0.2)' }} 
          onClick={triggerAllocation} 
          disabled={loading}
        >
          {loading ? 'Engine Running...' : 'Execute Allocation Batch Engine'}
        </button>
      </div>

      {results && (
        <div className="card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--success)', background: '#ecfdf5' }}>
          <h3 className="serif-heading" style={{ color: 'var(--success)', marginBottom: '0.5rem', fontSize: '1.25rem' }}>Batch Execution Complete</h3>
          <p style={{ color: '#064e3b', margin: 0 }}>The automated engine successfully validated constraints and pushed <strong>{results.insertedCount}</strong> official roster records into the registry.</p>
        </div>
      )}

      {/* Live Registrations Feed */}
      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2rem', borderTop: '4px solid #0369a1' }}>
        <div style={{ padding: '1.5rem', background: '#e0f2fe', borderBottom: '1px solid #bae6fd' }}>
          <h2 className="serif-heading" style={{ fontSize: '1.25rem', margin: 0, color: '#0369a1' }}>Live Priority Registrations Feed (Pre-Allocation)</h2>
        </div>
        
        {preferences.length === 0 ? (
           <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
             <i>No students have registered course preferences yet. The dashboard will instantly update when preferences are submitted.</i>
           </div>
        ) : (
          <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
            <table className="univ-table" style={{ margin: 0 }}>
              <thead style={{ position: 'sticky', top: 0, background: '#f8fafc', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <tr>
                  <th style={{ paddingLeft: '1.5rem' }}>Student ID & Name</th>
                  <th>Priority Rank</th>
                  <th>Requested Subject</th>
                </tr>
              </thead>
              <tbody>
                {preferences.map((p, i) => (
                  <tr key={i}>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                      {p.studentId.toUpperCase()} - {p.studentName || 'Mock Demo Student'}
                    </td>
                    <td>
                      <span style={{ display: 'inline-block', background: '#0f172a', color: 'white', width: '22px', height: '22px', borderRadius: '50%', textAlign: 'center', lineHeight: '22px', fontSize: '12px', fontWeight: 'bold' }}>
                        {p.rank}
                      </span>
                    </td>
                    <td style={{ color: 'var(--secondary)', fontWeight: '600' }}>
                      {p.courseTitle || p.courseId}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', background: 'var(--background)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="serif-heading" style={{ fontSize: '1.25rem', margin: 0 }}>Official Allocation Roster</h2>
          {allocations.length > 0 && (
            <button 
              onClick={() => window.print()}
              style={{ background: '#16a34a', color: 'white', border: 'none', padding: '0.6rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              className="print-hide"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              DOWNLOAD PDF REPORT
            </button>
          )}
        </div>
        
        {allocations.length === 0 ? (
           <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
             <i>The registry is currently empty. Run the allocation engine to generate rosters.</i>
           </div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: '2rem', padding: '1rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
              <div><strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Total Allocated</strong><div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>{allocations.filter(a => a.status === 'Allocated').length}</div></div>
              <div><strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Total Unallocated</strong><div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626' }}>{allocations.filter(a => a.status === 'Failed').length}</div></div>
            </div>
            <table className="univ-table" style={{ margin: 0 }}>
            <thead>
              <tr>
                <th style={{ paddingLeft: '1.5rem' }}>Student Reference</th>
                <th>Assigned Course Code</th>
                <th>Registry Status</th>
              </tr>
            </thead>
            <tbody>
              {allocations.map((a, i) => (
                <tr key={i}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                    {a.studentName || a.studentId}
                  </td>
                  <td style={{ color: a.status === 'Failed' ? 'var(--error)' : 'inherit' }}>
                    {a.courseTitle || a.courseId}
                  </td>
                  <td>
                    <span 
                       className={`badge ${a.status === 'Allocated' ? 'badge-success' : 'badge-danger'}`}
                       style={{ cursor: a.status === 'Failed' ? 'pointer' : 'default' }}
                       onClick={() => {
                         if (a.status === 'Failed') {
                           alert(`ALLOCATION FAILED LOG:\n\nStudent: ${a.studentName || a.studentId}\nRequested Course: ${a.courseTitle || a.courseId}\nReason for Rejection: ${a.reason || 'Unhandled error. Check logs.'}`);
                         }
                       }}
                       title={a.status === 'Failed' ? "Click to view failure reasoning" : ""}
                    >
                      {a.status.toUpperCase()}
                      {a.status === 'Failed' && " ⓘ"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </>
        )}
      </div>
    </div>
  );
}
