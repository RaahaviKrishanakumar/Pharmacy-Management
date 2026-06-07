import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const password = watch('password', '');

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthColors = ['transparent', '#ef4444', '#f59e0b', '#10b981'];
  const strengthBg = ['transparent', '#fef2f2', '#fffbeb', '#f0fdf4'];
  const strengthLabels = ['', 'Weak', 'Moderate', 'Strong'];

  const onSubmit = async (data) => {
    setServerError('');
    const result = await registerUser(data);
    if (result.success) { setSuccess(true); setTimeout(() => navigate('/login'), 4000); }
    else { setServerError(result.message); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', fontFamily:"'DM Sans', sans-serif", background:'#f0fdf9' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&family=Space+Grotesk:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::placeholder { color: #94a3b8; font-size: 0.875rem; }
        .pharma-input:focus { outline: none; border-color: #0d9488 !important; box-shadow: 0 0 0 3px rgba(13,148,136,0.1); }
        .pharma-input { transition: all 0.2s ease; }
        .submit-btn { transition: all 0.25s ease; }
        .submit-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(13,148,136,0.4) !important; }
        .feature-item { transition: background 0.2s; }
        .feature-item:hover { background: rgba(255,255,255,0.15) !important; }
        @keyframes float-slow { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-15px)} }
        @keyframes fade-up { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes check-pop { 0%{transform:scale(0);opacity:0} 60%{transform:scale(1.2)} 100%{transform:scale(1);opacity:1} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse-dot { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .card-enter { animation: fade-up 0.6s cubic-bezier(0.22,1,0.36,1) forwards; }
        .check-anim { animation: check-pop 0.5s cubic-bezier(0.22,1,0.36,1) forwards; }
      `}</style>

      {/* Left Panel */}
      <div style={{ flex:'0 0 42%', display:'flex', flexDirection:'column', justifyContent:'space-between', background:'linear-gradient(160deg, #0d9488 0%, #0f766e 50%, #065f46 100%)', padding:'3rem', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:'-80px', right:'-80px', width:'300px', height:'300px', borderRadius:'50%', background:'rgba(255,255,255,0.05)', animation:'float-slow 8s ease-in-out infinite' }} />
        <div style={{ position:'absolute', bottom:'-60px', left:'-60px', width:'250px', height:'250px', borderRadius:'50%', background:'rgba(255,255,255,0.04)', animation:'float-slow 10s ease-in-out infinite 3s' }} />
        <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)', backgroundSize:'28px 28px' }} />

        <div style={{ position:'relative', zIndex:2 }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <div style={{ width:'48px', height:'48px', background:'rgba(255,255,255,0.15)', backdropFilter:'blur(10px)', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', border:'1px solid rgba(255,255,255,0.25)', overflow:'hidden' }}>
              <img src="/logo.png" alt="PharmaCare" style={{ width:'32px', height:'32px', objectFit:'contain', filter:'brightness(0) invert(1)' }} onError={e=>{e.target.style.display='none';}} />
            </div>
            <div>
              <div style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.35rem', color:'white' }}>PharmaCare</div>
              <div style={{ fontSize:'0.65rem', fontWeight:600, letterSpacing:'0.15em', textTransform:'uppercase', color:'rgba(255,255,255,0.6)' }}>Management Suite</div>
            </div>
          </div>
        </div>

        <div style={{ position:'relative', zIndex:2 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.2)', borderRadius:'50px', padding:'0.4rem 0.875rem', marginBottom:'1.5rem' }}>
            <span style={{ width:'7px', height:'7px', background:'#86efac', borderRadius:'50%', animation:'pulse-dot 2s ease-in-out infinite' }} />
            <span style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.85)', fontWeight:500 }}>System Online</span>
          </div>
          <h2 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'2.25rem', color:'white', lineHeight:1.25, marginBottom:'1rem' }}>
            Join the Future of Pharmacy Management
          </h2>
          <p style={{ fontSize:'0.9rem', color:'rgba(255,255,255,0.7)', lineHeight:1.7, marginBottom:'2rem' }}>
            Streamline operations, manage inventory, and serve patients better with our comprehensive platform.
          </p>
          {[
            { icon:'💊', text:'Medicine inventory management' },
            { icon:'📊', text:'Real-time analytics & reports' },
            { icon:'🧾', text:'Integrated billing & sales' },
            { icon:'🔒', text:'Secure, HIPAA-compliant system' },
          ].map((f, i) => (
            <div key={i} className="feature-item" style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.6rem 0.875rem', background:'rgba(255,255,255,0.08)', borderRadius:'10px', marginBottom:'0.5rem', border:'1px solid rgba(255,255,255,0.12)' }}>
              <span style={{ fontSize:'1.1rem' }}>{f.icon}</span>
              <span style={{ fontSize:'0.84rem', color:'rgba(255,255,255,0.85)', fontWeight:500 }}>{f.text}</span>
            </div>
          ))}
        </div>

        <div style={{ position:'relative', zIndex:2, display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1rem' }}>
          {[{ val:'200+', label:'Pharmacies' }, { val:'99.9%', label:'Uptime' }, { val:'4.9★', label:'Rating' }].map((s, i) => (
            <div key={i} style={{ textAlign:'center' }}>
              <div style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.4rem', color:'white' }}>{s.val}</div>
              <div style={{ fontSize:'0.7rem', color:'rgba(255,255,255,0.55)', fontWeight:500, letterSpacing:'0.05em', textTransform:'uppercase' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem', overflowY:'auto' }}>
        <div className="card-enter" style={{ width:'100%', maxWidth:'420px' }}>
          {success ? (
            <div style={{ textAlign:'center', padding:'3rem 2rem' }}>
              <div className="check-anim" style={{ width:'80px', height:'80px', margin:'0 auto 1.5rem', background:'linear-gradient(135deg, #10b981, #0d9488)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 12px 30px rgba(13,148,136,0.4)' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <h2 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.6rem', color:'#0f172a', marginBottom:'0.75rem' }}>Application Submitted!</h2>
              <p style={{ color:'#64748b', fontSize:'0.9rem', lineHeight:1.7, marginBottom:'1.5rem' }}>Your staff account request has been submitted. An administrator will review and approve your account shortly.</p>
              <div style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:'50px', padding:'0.5rem 1rem', fontSize:'0.8rem', color:'#059669', fontWeight:500 }}>
                <span style={{ width:'6px', height:'6px', background:'#10b981', borderRadius:'50%', animation:'pulse-dot 1.5s ease-in-out infinite' }} />
                Redirecting to login...
              </div>
            </div>
          ) : (
            <>
              <div style={{ marginBottom:'2rem' }}>
                <h1 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.9rem', color:'#0f172a', marginBottom:'0.5rem' }}>Create account</h1>
                <p style={{ fontSize:'0.875rem', color:'#64748b' }}>
                  Already have an account?{' '}
                  <Link to="/login" style={{ color:'#0d9488', fontWeight:600, textDecoration:'none' }}>Sign in</Link>
                </p>
              </div>

              {serverError && (
                <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', padding:'0.75rem 1rem', marginBottom:'1.25rem', fontSize:'0.84rem', color:'#dc2626', display:'flex', alignItems:'center', gap:'0.5rem' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <div>
                  <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#374151', marginBottom:'0.4rem' }}>Full Name</label>
                  <div style={{ position:'relative' }}>
                    <div style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#94a3b8', display:'flex' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </div>
                    <input type="text" placeholder="Dr. Sarah Ahmed" className="pharma-input"
                      style={{ width:'100%', background:'#f8fafc', border:`1.5px solid ${errors.name?'#f87171':'#e2e8f0'}`, borderRadius:'10px', padding:'0.7rem 1rem 0.7rem 2.75rem', color:'#1e293b', fontSize:'0.875rem', fontFamily:"'DM Sans', sans-serif" }}
                      {...register('name', { required:'Full name is required', minLength:{ value:2, message:'Name too short' } })} />
                  </div>
                  {errors.name && <p style={{ color:'#ef4444', fontSize:'0.72rem', marginTop:'0.3rem' }}>⚠ {errors.name.message}</p>}
                </div>

                <div>
                  <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#374151', marginBottom:'0.4rem' }}>Email Address</label>
                  <div style={{ position:'relative' }}>
                    <div style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#94a3b8', display:'flex' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                    </div>
                    <input type="email" placeholder="staff@pharmacy.com" className="pharma-input"
                      style={{ width:'100%', background:'#f8fafc', border:`1.5px solid ${errors.email?'#f87171':'#e2e8f0'}`, borderRadius:'10px', padding:'0.7rem 1rem 0.7rem 2.75rem', color:'#1e293b', fontSize:'0.875rem', fontFamily:"'DM Sans', sans-serif" }}
                      {...register('email', { required:'Email is required', pattern:{ value:/^\S+@\S+\.\S+$/, message:'Enter a valid email' } })} />
                  </div>
                  {errors.email && <p style={{ color:'#ef4444', fontSize:'0.72rem', marginTop:'0.3rem' }}>⚠ {errors.email.message}</p>}
                </div>

                <div>
                  <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#374151', marginBottom:'0.4rem' }}>Password</label>
                  <div style={{ position:'relative' }}>
                    <div style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#94a3b8', display:'flex' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    </div>
                    <input type="password" placeholder="Min. 6 characters" className="pharma-input"
                      style={{ width:'100%', background:'#f8fafc', border:`1.5px solid ${errors.password?'#f87171':'#e2e8f0'}`, borderRadius:'10px', padding:'0.7rem 1rem 0.7rem 2.75rem', color:'#1e293b', fontSize:'0.875rem', fontFamily:"'DM Sans', sans-serif" }}
                      {...register('password', { required:'Password is required', minLength:{ value:6, message:'Minimum 6 characters' } })} />
                  </div>
                  {password.length > 0 && (
                    <div style={{ marginTop:'0.5rem' }}>
                      <div style={{ display:'flex', gap:'4px', marginBottom:'0.3rem' }}>
                        {[1,2,3].map(i => <div key={i} style={{ flex:1, height:'4px', borderRadius:'2px', transition:'all 0.3s', background: strength >= i ? strengthColors[strength] : '#e2e8f0' }} />)}
                      </div>
                      <span style={{ fontSize:'0.72rem', color:strengthColors[strength], fontWeight:600, background:strengthBg[strength], padding:'1px 7px', borderRadius:'4px' }}>{strengthLabels[strength]}</span>
                    </div>
                  )}
                  {errors.password && <p style={{ color:'#ef4444', fontSize:'0.72rem', marginTop:'0.3rem' }}>⚠ {errors.password.message}</p>}
                </div>

                <div style={{ background:'#f0fdf9', border:'1px solid #a7f3d0', borderRadius:'10px', padding:'0.75rem 1rem', display:'flex', gap:'0.625rem' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" style={{ flexShrink:0, marginTop:'1px' }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  <p style={{ fontSize:'0.79rem', color:'#0f766e', lineHeight:1.5 }}>Your account will require <strong>admin approval</strong> before you can log in.</p>
                </div>

                <label style={{ display:'flex', alignItems:'flex-start', gap:'0.625rem', cursor:'pointer' }}>
                  <input type="checkbox" {...register('terms', { required: true })} style={{ marginTop:'3px', width:'15px', height:'15px', accentColor:'#0d9488', cursor:'pointer', flexShrink:0 }} />
                  <span style={{ fontSize:'0.8rem', color:'#64748b', lineHeight:1.5 }}>
                    I agree to the <a href="#" style={{ color:'#0d9488', textDecoration:'none', fontWeight:600 }}>Terms of Service</a> and <a href="#" style={{ color:'#0d9488', textDecoration:'none', fontWeight:600 }}>Privacy Policy</a>
                  </span>
                </label>
                {errors.terms && <p style={{ color:'#ef4444', fontSize:'0.72rem', marginTop:'-0.5rem' }}>⚠ You must accept the terms</p>}

                <button type="submit" disabled={isSubmitting} className="submit-btn"
                  style={{ width:'100%', background:'linear-gradient(135deg, #0d9488, #0f766e)', border:'none', borderRadius:'10px', padding:'0.875rem', color:'white', fontWeight:600, fontSize:'0.95rem', cursor:isSubmitting?'not-allowed':'pointer', opacity:isSubmitting?0.75:1, fontFamily:"'DM Sans', sans-serif", boxShadow:'0 4px 15px rgba(13,148,136,0.3)', marginTop:'0.25rem' }}>
                  {isSubmitting
                    ? <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation:'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                        Creating account...
                      </span>
                    : <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem' }}>
                        Create Staff Account
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
                      </span>
                  }
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
