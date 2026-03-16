"use client";
import { useState, useEffect } from 'react';

export default function StudentPortal() {
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [currentStudentId, setCurrentStudentId] = useState('');
  
  const [preferences, setPreferences] = useState<any[]>([]);
  const [allocationInfo, setAllocationInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/students').then(r => r.json()).then(setStudents);
    fetch('/api/courses').then(r => r.json()).then(setCourses);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('studentSessionId');
    localStorage.removeItem('studentSessionTime');
    setCurrentStudentId('');
    setPreferences([]);
    setAllocationInfo(null);
    setMessage('');
  };

  useEffect(() => {
    // Check for existing session on load
    const savedId = localStorage.getItem('studentSessionId');
    const savedTime = localStorage.getItem('studentSessionTime');
    if (savedId && savedTime) {
      if (Date.now() - parseInt(savedTime) < 30 * 60 * 1000) {
        setCurrentStudentId(savedId);
        // Refresh timer so navigating resets the 30m timeout
        localStorage.setItem('studentSessionTime', Date.now().toString());
      } else {
        handleLogout();
      }
    }

    // Interval to actively check if session naturally expired (30m)
    const interval = setInterval(() => {
      const time = localStorage.getItem('studentSessionTime');
      if (time && Date.now() - parseInt(time) >= 30 * 60 * 1000) {
        handleLogout();
        alert('Your session has expired due to inactivity limits. Please log in again.');
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (currentStudentId) {
      fetch(`/api/preferences?studentId=${currentStudentId}`)
        .then(r => r.json())
        .then(setPreferences);
        
      fetch('/api/allocations')
        .then(r => r.json())
        .then(data => {
            const myAlloc = data.find((d: any) => d.studentId === currentStudentId);
            setAllocationInfo(myAlloc || null);
        });
    } else {
      setPreferences([]);
      setAllocationInfo(null);
    }
  }, [currentStudentId]);

  const addPreference = (courseId: string) => {
    if (!courseId) return;
    if (preferences.find(p => p.courseId === courseId)) return;
    setPreferences([...preferences, { courseId, rank: preferences.length + 1 }]);
  };

  const removePreference = (index: number) => {
    const newPrefs = [...preferences];
    newPrefs.splice(index, 1);
    newPrefs.forEach((p, i) => p.rank = i + 1);
    setPreferences(newPrefs);
  };

  const submitPreferences = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: currentStudentId, preferences })
      });
      if (res.ok) setMessage('Preferences filed successfully.');
      else setMessage('Registration error.');
    } catch (e) {
      setMessage('Network communication error.');
    }
    setLoading(false);
  };

  const currentStudent = students.find(s => s.id === currentStudentId);

  return (
    <>
      <div className="marquee-container" style={{ margin: '0 -2rem', width: 'auto' }}>
        <div className="marquee-content">
          🚨 IMPORTANT ANNOUNCEMENT: Fall 2026 Course Registration is now OPEN. Students must declare their priorities before the deadline on 27th March 2026.
        </div>
      </div>
      <div style={{ display: 'flex', minHeight: '80vh', background: '#f0f2f5', margin: '-2rem', marginTop: '0', fontFamily: 'Arial, sans-serif' }}>
      
      {/* Main Content Dashboard Area */}
      <div style={{ flex: 1, padding: '1.5rem' }}>
        
        {/* Breadcrumbs & Header */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0, color: '#002147', fontSize: '1.4rem' }}>Course Registration Module</h2>
            <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.85rem', color: '#666' }}>Home &raquo; Academics &raquo; Registration</p>
          </div>
          {currentStudentId && (
            <button 
              onClick={handleLogout}
              style={{ background: '#dc2626', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
            >
              LOGOUT
            </button>
          )}
        </div>

        {/* Auth Selection (acting as login map for demo) */}
        {!currentStudentId && (
          <div style={{ background: '#fff', borderTop: '4px solid #1a73e8', padding: '3rem 2rem', margin: '4rem auto', maxWidth: '450px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', textAlign: 'center' }}>
            <h2 style={{ margin: '0 0 2rem 0', color: '#444', fontSize: '2rem', fontWeight: 'normal' }}>
              <span style={{ color: '#2b3a4a', fontWeight: 'bold' }}>SignIn</span> To <span style={{ color: '#777' }}>Your Account</span>
            </h2>

            <form onSubmit={(e) => {
              e.preventDefault();
              const regValue = (document.getElementById('mockId') as HTMLInputElement).value;
              const passValue = (document.getElementById('mockPass') as HTMLInputElement).value;
              const userType = (document.getElementById('mockUserType') as HTMLSelectElement).value;
              
              if(!userType) {
                alert("Please select a valid User Type (Student, etc.) to login.");
                return;
              }

              if(!regValue || !passValue) {
                alert("Registerno and Password are required.");
                return;
              }

              // Validation: Password must exactly match Registration Number
              if (regValue !== passValue) {
                alert("Authentication Failed: Password must be your Registration Number.");
                return;
              }

              // Registerno and Password inputs must be ALL CAPS to proceed
              if (regValue !== regValue.toUpperCase() || passValue !== passValue.toUpperCase()) {
                alert("Authentication Failed: Registerno and Password must be in ALL CAPS.");
                return;
              }

              // Normalizing the check
              const lowerRegValue = regValue.toLowerCase();

              // Check if student exists
              let match = students.find(s => s.id === lowerRegValue);
              
              if (!match) {
                 // Create a temporary student session if any new reg is entered
                 const tempStudent = { 
                   id: lowerRegValue || 'temp-id', 
                   name: 'Demo Student', 
                   email: `${lowerRegValue}@example.com`, 
                   academicProfile: 'Section TBA' 
                 };
                 setStudents([...students, tempStudent]);
                 match = tempStudent;

                 // Persist to database so foreign keys don't fail later
                 fetch('/api/students', {
                   method: 'POST',
                   headers: { 'Content-Type': 'application/json' },
                   body: JSON.stringify(tempStudent)
                 }).catch(console.error);
              }

              localStorage.setItem('studentSessionId', match.id);
              localStorage.setItem('studentSessionTime', Date.now().toString());
              setCurrentStudentId(match.id);
              setMessage('');
            }}>
              <div style={{ marginBottom: '1rem' }}>
                <input id="mockId" placeholder="Registerno or Empcode" style={{ width: '100%', padding: '0.9rem', border: '1px solid #ddd', fontSize: '0.95rem', color: '#333' }} required />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <select id="mockUserType" style={{ width: '100%', padding: '0.9rem', border: '1px solid #ddd', fontSize: '0.95rem', color: '#555', backgroundColor: '#fff', appearance: 'none', backgroundImage: 'linear-gradient(45deg, transparent 50%, gray 50%), linear-gradient(135deg, gray 50%, transparent 50%)', backgroundPosition: 'calc(100% - 20px) calc(1em + 2px), calc(100% - 15px) calc(1em + 2px)', backgroundSize: '5px 5px, 5px 5px', backgroundRepeat: 'no-repeat' }}>
                  <option value="">Select User</option>
                  <option value="student">Student</option>
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <input id="mockPass" type="password" placeholder="Password" style={{ width: '100%', padding: '0.9rem', border: '1px solid #ddd', fontSize: '0.95rem', color: '#333' }} required />
              </div>

              <button type="submit" style={{ width: '100%', background: '#1a82e2', color: 'white', border: 'none', padding: '0.9rem', fontSize: '0.95rem', cursor: 'pointer', fontWeight: 'bold', letterSpacing: '0.05em', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                SIGNIN
              </button>
            </form>

            <div style={{ marginTop: '1.5rem' }}>
              <a href="#" style={{ color: '#4a8bbe', textDecoration: 'none', fontSize: '1rem' }}>Forgottten or Set password?</a>
            </div>

            <div style={{ marginTop: '2.5rem', fontSize: '0.75rem', color: '#999', borderTop: '1px dashed #eee', paddingTop: '1rem', textAlign: 'left' }}>
              <strong>Demo login enabled:</strong> Enter ANY Registerno (in ALL CAPS). Your password must match your Registerno exactly.
            </div>
          </div>
        )}

        {currentStudentId && (
          <>
            {/* Student Info Box */}
            <div style={{ background: '#fff', border: '1px solid #ddd', borderTop: '3px solid #cc9900', padding: '1rem', marginBottom: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', fontSize: '0.85rem' }}>
               <div><strong style={{ color: '#555' }}>Name:</strong> {currentStudent?.name}</div>
               <div><strong style={{ color: '#555' }}>Reg ID:</strong> {currentStudent?.id.toUpperCase()}</div>
               <div><strong style={{ color: '#555' }}>Program:</strong> B.Tech / Fall 2026</div>
               <div><strong style={{ color: '#555' }}>CGPA:</strong> <span style={{ color: '#0369a1', fontWeight: 'bold' }}>{currentStudent?.cgpa?.toFixed(2) || 'N/A'}</span></div>
               <div><strong style={{ color: '#555' }}>Section:</strong> {currentStudent?.academicProfile}</div>
               <div>
                  <strong style={{ color: '#555' }}>Reg. Status:</strong> 
                  <span style={{ color: allocationInfo ? (allocationInfo.status === 'Allocated' ? 'green' : 'red') : 'green', fontWeight: 'bold' }}>
                    {allocationInfo ? allocationInfo.status.toUpperCase() : 'Eligible'}
                  </span>
               </div>
            </div>

            {/* Allocation Notification Banner */}
            {allocationInfo && allocationInfo.status === 'Allocated' && (
              <div style={{ background: '#dcfce7', color: '#166534', padding: '1rem', borderLeft: '4px solid #16a34a', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>✅ Official Seat Secured!</strong><br />
                  You have been successfully allocated to <strong>{allocationInfo.courseTitle || allocationInfo.courseId}</strong>. 
                  <div style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                    <i>Note: {allocationInfo.reason}</i>
                  </div>
                </div>
                <button 
                  onClick={() => window.print()}
                  style={{ background: '#16a34a', color: 'white', border: 'none', padding: '0.6rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                  DOWNLOAD PDF
                </button>
              </div>
            )}
            
            {allocationInfo && allocationInfo.status === 'Failed' && (
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '1rem', borderLeft: '4px solid #dc2626', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <strong>❌ Allocation Declined</strong><br />
                Unfortunately, you could not be allocated a seat during this batch execution.
                <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', background: 'rgba(255,255,255,0.5)', padding: '0.5rem', borderRadius: '4px' }}>
                  <strong>Reason:</strong> {allocationInfo.reason}
                </div>
              </div>
            )}

            {/* Course Selection Form */}
            <div style={{ background: '#fff', borderTop: '4px solid #1a73e8', marginBottom: '2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ padding: '1.2rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <div style={{ background: '#1a73e8', color: 'white', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px' }}>+</div>
                <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem', fontWeight: '600' }}>Add Course to Registration Cart</h3>
              </div>
              <div style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', background: '#fff' }}>
                <select id="courseSelect" style={{ padding: '0.8rem 1rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.95rem', flex: 1, color: '#334155', backgroundColor: '#f8fafc', cursor: 'pointer', appearance: 'none', backgroundImage: 'linear-gradient(45deg, transparent 50%, #64748b 50%), linear-gradient(135deg, #64748b 50%, transparent 50%)', backgroundPosition: 'calc(100% - 20px) calc(1em + 2px), calc(100% - 15px) calc(1em + 2px)', backgroundSize: '5px 5px, 5px 5px', backgroundRepeat: 'no-repeat' }}>
                  <option value="">-- Select Subject from Official Catalog --</option>
                  {courses.map(c => {
                    const filled = c.filledSeats || 0;
                    const available = c.maxCapacity - filled;
                    const prereqText = c.prerequisites ? ` [Requires: ${c.prerequisites}]` : ' [No Pre-reqs]';
                    return (
                      <option key={c.id} value={c.id}>
                        {c.title}{prereqText} — Available: {available} / Filled: {filled}
                      </option>
                    )
                  })}
                </select>
                <button 
                  style={{ background: '#1a73e8', color: 'white', border: 'none', padding: '0.85rem 2rem', fontSize: '0.95rem', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', boxShadow: '0 2px 4px rgba(26, 115, 232, 0.2)', transition: 'background 0.2s' }}
                  onMouseOver={e => e.currentTarget.style.background = '#155db1'}
                  onMouseOut={e => e.currentTarget.style.background = '#1a73e8'}
                  onClick={() => {
                    const select = document.getElementById('courseSelect') as HTMLSelectElement;
                    addPreference(select.value);
                    select.value = '';
                  }}
                >
                  ADD SUBJECT
                </button>
              </div>
            </div>

            {/* Selected Courses Table */}
            <div style={{ background: '#fff', borderTop: '4px solid #0f172a', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ padding: '1.2rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem', fontWeight: '600' }}>Official Priority Ranking Sheet</h3>
                <span style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  Order is strictly evaluated by the Allocation Engine
                </span>
              </div>
              
              <div style={{ padding: '1.5rem' }}>
                {preferences.length === 0 ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b', fontSize: '0.95rem', background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '4px' }}>
                    <svg style={{ margin: '0 auto 1rem auto', display: 'block', color: '#94a3b8' }} width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
                    No subjects currently in your cart. Select courses using the catalog above.
                  </div>
                ) : (
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                      <thead>
                        <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '1rem', textAlign: 'center', color: '#475569', fontWeight: '600', width: '80px' }}>Rank</th>
                          <th style={{ padding: '1rem', textAlign: 'left', color: '#475569', fontWeight: '600' }}>Subject Code & Title</th>
                          <th style={{ padding: '1rem', textAlign: 'left', color: '#475569', fontWeight: '600' }}>Schedule Group</th>
                          <th style={{ padding: '1rem', textAlign: 'center', color: '#475569', fontWeight: '600', width: '100px' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preferences.map((p, index) => {
                          const course = courses.find(c => c.id === p.courseId);
                          return (
                            <tr key={index} style={{ borderBottom: '1px solid #e2e8f0', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                              <td style={{ padding: '1rem', textAlign: 'center' }}>
                                <div style={{ background: '#0f172a', color: 'white', width: '26px', height: '26px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', fontWeight: 'bold', fontSize: '0.8rem' }}>
                                  {p.rank}
                                </div>
                              </td>
                              <td style={{ padding: '1rem', color: '#1e293b', fontWeight: '500' }}>{course?.title || 'Unknown Subject'}</td>
                              <td style={{ padding: '1rem', color: '#64748b' }}>
                                <span style={{ background: '#f1f5f9', padding: '0.3rem 0.6rem', borderRadius: '4px', border: '1px solid #e2e8f0', fontSize: '0.8rem', fontWeight: '600' }}>
                                  {course?.scheduleTime || 'TBA'}
                                </span>
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center' }}>
                                <button 
                                  style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #f87171', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600', transition: 'all 0.2s' }}
                                  onMouseOver={e => { e.currentTarget.style.background = '#dc2626'; e.currentTarget.style.color = 'white'; }}
                                  onMouseOut={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#dc2626'; }}
                                  onClick={() => removePreference(index)}
                                >
                                  DROP
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Submission Footer */}
                <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: 1, marginRight: '2rem' }}>
                    {message && (
                      <div style={{ padding: '0.8rem 1.2rem', background: message.includes('success') ? '#ecfdf5' : '#fef2f2', color: message.includes('success') ? '#065f46' : '#991b1b', borderLeft: `4px solid ${message.includes('success') ? '#10b981' : '#ef4444'}`, borderRadius: '4px', fontSize: '0.9rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {message.includes('success') ? (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                        ) : (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                        )}
                        {message}
                      </div>
                    )}
                  </div>
                  
                  <button 
                    style={{ background: '#059669', color: 'white', border: 'none', padding: '0.9rem 2.5rem', fontSize: '1rem', borderRadius: '4px', cursor: preferences.length === 0 ? 'not-allowed' : 'pointer', fontWeight: '600', boxShadow: '0 4px 6px rgba(5, 150, 105, 0.2)', transition: 'all 0.2s', opacity: (preferences.length === 0 || loading) ? 0.6 : 1 }}
                    onMouseOver={e => { if(preferences.length > 0 && !loading) e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                    disabled={preferences.length === 0 || loading}
                    onClick={submitPreferences}
                  >
                    {loading ? 'PROCESSING TRANSACTION...' : 'CONFIRM & SUBMIT REGISTRATION'}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
    </>
  );
}
