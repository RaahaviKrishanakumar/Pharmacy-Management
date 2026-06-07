import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data) => {
    setServerError('');
    const result = await login(data.email, data.password);
    if (result.success) {
      navigate(result.user.role === 'admin' ? '/admin' : '/staff');
    } else {
      setServerError(result.message);
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(160deg, #f0fdf9 0%, #e6f7f2 40%, #f5fffe 100%)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', position:'relative', overflow:'hidden', fontFamily:"'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::placeholder { color: #94a3b8; font-size: 0.875rem; }
        input:-webkit-autofill { -webkit-box-shadow: 0 0 0 100px #f0fdf9 inset; -webkit-text-fill-color: #1e293b; }
        .pharma-input:focus { outline: none; border-color: #0d9488 !important; box-shadow: 0 0 0 3px rgba(13,148,136,0.12); }
        .pharma-input { transition: all 0.2s ease; }
        .login-btn { transition: all 0.25s ease; position: relative; overflow: hidden; }
        .login-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 35px rgba(13,148,136,0.4) !important; }
        .login-btn:active:not(:disabled) { transform: translateY(0); }
        .toggle-pw { background: none; border: none; cursor: pointer; color: #64748b; padding: 0; transition: color 0.2s; display: flex; align-items: center; justify-content: center; }
        .toggle-pw:hover { color: #0d9488; }
        .social-proof-dot { width: 8px; height: 8px; background: #10b981; border-radius: 50%; display: inline-block; margin-right: 6px; animation: pulse-dot 2s ease-in-out infinite; }
        @keyframes float-slow { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }
        @keyframes fade-up { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse-dot { 0%,100%{box-shadow:0 0 0 0 rgba(16,185,129,0.4)} 50%{box-shadow:0 0 0 6px rgba(16,185,129,0)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .card-enter { animation: fade-up 0.6s cubic-bezier(0.22,1,0.36,1) forwards; }
        .deco-cross { position: absolute; opacity: 0.07; color: #0d9488; font-size: 3rem; font-weight: 900; line-height: 1; user-select: none; pointer-events: none; }
      `}</style>

      <div style={{ position:'fixed', width:'500px', height:'500px', borderRadius:'50%', background:'radial-gradient(circle, rgba(13,148,136,0.08) 0%, transparent 70%)', top:'-150px', right:'-120px', animation:'float-slow 10s ease-in-out infinite', pointerEvents:'none' }} />
      <div style={{ position:'fixed', width:'400px', height:'400px', borderRadius:'50%', background:'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)', bottom:'-120px', left:'-80px', animation:'float-slow 12s ease-in-out infinite 3s', pointerEvents:'none' }} />
      <div style={{ position:'fixed', inset:0, backgroundImage:'radial-gradient(circle, rgba(13,148,136,0.07) 1px, transparent 1px)', backgroundSize:'32px 32px', pointerEvents:'none' }} />

      <span className="deco-cross" style={{ top:'12%', left:'8%' }}>+</span>
      <span className="deco-cross" style={{ top:'70%', right:'6%', fontSize:'2rem' }}>+</span>
      <span className="deco-cross" style={{ bottom:'15%', left:'15%', fontSize:'1.5rem' }}>+</span>
      <div style={{ position:'fixed', top:'20%', left:'5%', width:'60px', height:'24px', background:'linear-gradient(90deg, rgba(13,148,136,0.15), rgba(16,185,129,0.1))', borderRadius:'50px', border:'1px solid rgba(13,148,136,0.2)', transform:'rotate(-25deg)', animation:'float-slow 7s ease-in-out infinite', pointerEvents:'none' }} />
      <div style={{ position:'fixed', bottom:'30%', right:'8%', width:'80px', height:'30px', background:'linear-gradient(90deg, rgba(13,148,136,0.1), rgba(16,185,129,0.08))', borderRadius:'50px', border:'1px solid rgba(13,148,136,0.15)', transform:'rotate(15deg)', animation:'float-slow 9s ease-in-out infinite 1.5s', pointerEvents:'none' }} />

      <div className="card-enter" style={{ position:'relative', zIndex:10, width:'100%', maxWidth:'460px' }}>
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.75rem', marginBottom:'0.75rem' }}>
            <div style={{ width:'52px', height:'52px', background:'linear-gradient(135deg, #0d9488, #10b981)', borderRadius:'14px', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 20px rgba(13,148,136,0.35)', position:'relative', overflow:'hidden' }}>
              <img src="/logo.png" alt="PharmaCare" style={{ width:'36px', height:'36px', objectFit:'contain', filter:'brightness(0) invert(1)' }} onError={e=>{e.target.style.display='none';}} />
            </div>
            <div style={{ textAlign:'left' }}>
              <div style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.5rem', color:'#0f172a', lineHeight:1.1 }}>PharmaCare</div>
              <div style={{ fontSize:'0.65rem', fontWeight:600, letterSpacing:'0.18em', textTransform:'uppercase', color:'#0d9488' }}>Management System</div>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.4rem', fontSize:'0.78rem', color:'#64748b' }}>
            <span className="social-proof-dot" />
            Trusted by 200+ pharmacy professionals
          </div>
        </div>

        <div style={{ background:'white', borderRadius:'20px', overflow:'hidden', border:'1px solid rgba(13,148,136,0.1)', boxShadow:'0 4px 6px rgba(0,0,0,0.04), 0 20px 60px rgba(13,148,136,0.1)' }}>
          <div style={{ height:'4px', background:'linear-gradient(90deg, #0d9488, #10b981, #06b6d4)' }} />
          <div style={{ padding:'2.25rem 2.5rem 2rem' }}>
            <div style={{ marginBottom:'1.75rem' }}>
              <h1 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.6rem', color:'#0f172a', marginBottom:'0.35rem' }}>Welcome back</h1>
              <p style={{ fontSize:'0.875rem', color:'#64748b' }}>Sign in to access your pharmacy dashboard</p>
            </div>

            {serverError && (
              <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', padding:'0.7rem 1rem', marginBottom:'1.25rem', fontSize:'0.84rem', color:'#dc2626', display:'flex', alignItems:'center', gap:'0.5rem' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
              <div>
                <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#374151', marginBottom:'0.45rem' }}>Email Address</label>
                <div style={{ position:'relative' }}>
                  <div style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#94a3b8', display:'flex' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  </div>
                  <input type="email" placeholder="you@pharmacy.com" className="pharma-input"
                    style={{ width:'100%', background:'#f8fafc', border:`1.5px solid ${errors.email ? '#f87171' : '#e2e8f0'}`, borderRadius:'10px', padding:'0.75rem 1rem 0.75rem 2.75rem', color:'#1e293b', fontSize:'0.9rem', fontFamily:"'DM Sans', sans-serif" }}
                    {...register('email', { required: 'Email is required', pattern: { value:/^\S+@\S+\.\S+$/, message:'Invalid email address' } })} />
                </div>
                {errors.email && <p style={{ color:'#ef4444', fontSize:'0.72rem', marginTop:'0.3rem' }}>⚠ {errors.email.message}</p>}
              </div>

              <div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.45rem' }}>
                  <label style={{ fontSize:'0.78rem', fontWeight:600, color:'#374151' }}>Password</label>
                  <a href="#" style={{ fontSize:'0.75rem', color:'#0d9488', textDecoration:'none', fontWeight:500 }}>Forgot password?</a>
                </div>
                <div style={{ position:'relative' }}>
                  <div style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#94a3b8', display:'flex' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </div>
                  <input type={showPassword ? 'text' : 'password'} placeholder="Enter your password" className="pharma-input"
                    style={{ width:'100%', background:'#f8fafc', border:`1.5px solid ${errors.password ? '#f87171' : '#e2e8f0'}`, borderRadius:'10px', padding:'0.75rem 3rem 0.75rem 2.75rem', color:'#1e293b', fontSize:'0.9rem', fontFamily:"'DM Sans', sans-serif" }}
                    {...register('password', { required: 'Password is required' })} />
                  <button type="button" className="toggle-pw" onClick={() => setShowPassword(!showPassword)} style={{ position:'absolute', right:'0.875rem', top:'50%', transform:'translateY(-50%)' }}>
                    {showPassword
                      ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    }
                  </button>
                </div>
                {errors.password && <p style={{ color:'#ef4444', fontSize:'0.72rem', marginTop:'0.3rem' }}>⚠ {errors.password.message}</p>}
              </div>

              <label style={{ display:'flex', alignItems:'center', gap:'0.625rem', cursor:'pointer' }}>
                <input type="checkbox" style={{ width:'16px', height:'16px', accentColor:'#0d9488', cursor:'pointer' }} />
                <span style={{ fontSize:'0.82rem', color:'#64748b' }}>Remember me for 30 days</span>
              </label>

              <button type="submit" disabled={isSubmitting} className="login-btn"
                style={{ width:'100%', background:'linear-gradient(135deg, #0d9488, #0f766e)', border:'none', borderRadius:'10px', padding:'0.875rem', color:'white', fontWeight:600, fontSize:'0.95rem', cursor:isSubmitting?'not-allowed':'pointer', opacity:isSubmitting?0.75:1, fontFamily:"'DM Sans', sans-serif", marginTop:'0.25rem', boxShadow:'0 4px 15px rgba(13,148,136,0.3)' }}>
                {isSubmitting
                  ? <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation:'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                      Signing in...
                    </span>
                  : <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem' }}>
                      Sign In
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
                    </span>
                }
              </button>
            </form>

            <div style={{ display:'flex', alignItems:'center', gap:'1rem', margin:'1.5rem 0 1.25rem' }}>
              <div style={{ flex:1, height:'1px', background:'#e2e8f0' }} />
              <span style={{ fontSize:'0.75rem', color:'#94a3b8', fontWeight:500 }}>New to PharmaCare?</span>
              <div style={{ flex:1, height:'1px', background:'#e2e8f0' }} />
            </div>

            <Link to="/register" style={{ display:'block', width:'100%', textAlign:'center', background:'white', border:'1.5px solid #e2e8f0', borderRadius:'10px', padding:'0.75rem', color:'#0d9488', fontWeight:600, fontSize:'0.875rem', textDecoration:'none', fontFamily:"'DM Sans', sans-serif" }}>
              Create Staff Account
            </Link>
          </div>

          <div style={{ padding:'1rem 2.5rem 1.25rem', background:'#f8fafc', borderTop:'1px solid #f1f5f9', display:'flex', alignItems:'center', justifyContent:'center', gap:'1.5rem' }}>
            {['🔒 256-bit SSL', '🏥 HIPAA Compliant', '✅ Verified'].map(item => (
              <span key={item} style={{ fontSize:'0.7rem', color:'#94a3b8', fontWeight:500 }}>{item}</span>
            ))}
          </div>
        </div>

        <p style={{ textAlign:'center', fontSize:'0.7rem', color:'#94a3b8', marginTop:'1.5rem', fontFamily:"'Space Grotesk', sans-serif", letterSpacing:'0.05em' }}>
          © 2025 PharmaCare Management System · All rights reserved
        </p>
      </div>
    </div>
  );
};

export default Login;