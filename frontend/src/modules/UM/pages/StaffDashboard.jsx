import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { useForm } from 'react-hook-form';

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=Lato:wght@300;400;700;900&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  ::placeholder { color: #94a3a2; font-weight: 300; }
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: #f0faf4; }
  ::-webkit-scrollbar-thumb { background: #b7e4c7; border-radius: 3px; }
  body { background: #f0faf4; }
  .field-input { transition: all 0.25s; }
  .field-input:focus { outline: none; border-color: #2d6a4f !important; box-shadow: 0 0 0 3px rgba(45,106,79,0.1) !important; }
  .sidebar-nav-btn { transition: all 0.2s; cursor: pointer; text-align: left; width: 100%; border: 1px solid transparent; background: transparent; }
  .sidebar-nav-btn:hover { background: rgba(45,106,79,0.06) !important; color: #1b4332 !important; }
  .sidebar-nav-btn.active { background: rgba(45,106,79,0.1) !important; color: #1b4332 !important; border-color: rgba(45,106,79,0.2) !important; }
  .module-card:hover { border-color: rgba(45,106,79,0.3) !important; box-shadow: 0 8px 24px rgba(45,106,79,0.12) !important; transform: translateY(-3px); }
  .module-card { transition: all 0.25s; cursor: pointer; }
  .module-card:hover .module-icon { transform: scale(1.2) rotate(5deg); }
  .module-icon { transition: transform 0.25s; display: inline-block; }
  .submit-green:hover:not(:disabled) { background: #1b4332 !important; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(27,67,50,0.3) !important; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .fade-in { animation: fadeIn 0.35s ease forwards; }
`;

const Input = ({ label, error, leftIcon, ...props }) => (
  <div>
    {label && <label style={{ display:'block', fontSize:'0.65rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#2d6a4f', marginBottom:'0.4rem' }}>{label}</label>}
    <div style={{ position:'relative' }}>
      {leftIcon && <span style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#40916c', fontSize:'0.9rem', pointerEvents:'none' }}>{leftIcon}</span>}
      <input className="field-input"
        style={{ width:'100%', background:error?'#fff5f5':'#fafcfa', border:`1.5px solid ${error?'#fca5a5':'#d4e6da'}`, borderRadius:'10px', padding:`0.75rem 1rem 0.75rem ${leftIcon?'2.7rem':'1rem'}`, color:'#1a2e28', fontSize:'0.875rem', fontFamily:"'Lato', sans-serif", transition:'all 0.25s' }}
        {...props} />
    </div>
    {error && <p style={{ color:'#ef4444', fontSize:'0.7rem', marginTop:'0.3rem' }}>⚠ {error}</p>}
  </div>
);

const Btn = ({ children, variant='primary', disabled, type='button', onClick, style={} }) => {
  const base = { border:'none', borderRadius:'10px', padding:'0.65rem 1.25rem', fontWeight:700, fontSize:'0.82rem', cursor:disabled?'not-allowed':'pointer', fontFamily:"'Lato', sans-serif", transition:'all 0.25s', opacity:disabled?0.6:1, ...style };
  if (variant==='primary') return <button type={type} disabled={disabled} onClick={onClick} className="submit-green" style={{ ...base, background:'#2d6a4f', color:'white', boxShadow:'0 3px 10px rgba(45,106,79,0.2)' }}>{children}</button>;
  if (variant==='outline') return <button type={type} disabled={disabled} onClick={onClick} style={{ ...base, background:'white', border:'1.5px solid #b7e4c7', color:'#2d6a4f' }}>{children}</button>;
};

const Toast = ({ toast, onDismiss }) => {
  React.useEffect(() => { if(toast){ const t=setTimeout(onDismiss,3500); return ()=>clearTimeout(t); } }, [toast]);
  if (!toast) return null;
  const ok = toast.type === 'success';
  return (
    <div className="fade-in" style={{ position:'fixed', top:'1.25rem', right:'1.25rem', zIndex:999, padding:'0.875rem 1.25rem', borderRadius:'12px', boxShadow:'0 8px 30px rgba(0,0,0,0.1)', display:'flex', alignItems:'center', gap:'0.625rem', fontSize:'0.85rem', fontWeight:700, maxWidth:'320px', background:'white', border:`1.5px solid ${ok?'#b7e4c7':'#fecaca'}`, borderLeft:`4px solid ${ok?'#2d6a4f':'#ef4444'}`, color:ok?'#1b4332':'#b91c1c', fontFamily:"'Lato', sans-serif" }}>
      <span>{ok ? '✅' : '⚠️'}</span>
      <span style={{ flex:1 }}>{toast.msg}</span>
      <button onClick={onDismiss} style={{ background:'none', border:'none', cursor:'pointer', color:'inherit', opacity:0.5, fontSize:'1.1rem' }}>×</button>
    </div>
  );
};

const EditProfileForm = ({ user, updateProfile, setToast }) => {
  const { register, handleSubmit, formState:{ errors, isSubmitting } } = useForm({ defaultValues:{ name:user?.name, email:user?.email } });
  const onSubmit = async (data) => {
    const result = await updateProfile(data);
    if (result?.success) setToast({ msg:'Profile updated successfully', type:'success' });
    else setToast({ msg:result?.message||'Error updating profile', type:'error' });
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
      <Input label="Full Name" leftIcon="👤" error={errors.name?.message} {...register('name',{ required:'Name is required' })} />
      <Input label="Email Address" type="email" leftIcon="✉" error={errors.email?.message} {...register('email',{ required:'Email required', pattern:{ value:/^\S+@\S+\.\S+$/, message:'Invalid email' } })} />
      <div><Btn type="submit" disabled={isSubmitting}>{isSubmitting?'⏳ Saving...':'✓ Update Profile'}</Btn></div>
    </form>
  );
};

const ChangePasswordForm = ({ setToast }) => {
  const { register, handleSubmit, reset, watch, formState:{ errors, isSubmitting } } = useForm();
  const newPassword = watch('newPassword','');
  const strength = newPassword.length===0?0:newPassword.length<6?1:newPassword.length<10?2:3;
  const strengthColors = ['transparent','#ef4444','#f59e0b','#22c55e'];
  const strengthLabels = ['','Weak','Moderate','Strong'];
  const onSubmit = async (data) => {
    try {
      await axios.put('http://localhost:5000/api/auth/change-password',{ currentPassword:data.currentPassword, newPassword:data.newPassword });
      setToast({ msg:'Password changed successfully', type:'success' }); reset();
    } catch(err) { setToast({ msg:err.response?.data?.message||'Error changing password', type:'error' }); }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
      <Input label="Current Password" type="password" leftIcon="🔑" error={errors.currentPassword?.message} {...register('currentPassword',{ required:'Current password required' })} />
      <div>
        <Input label="New Password" type="password" leftIcon="🔒" error={errors.newPassword?.message} {...register('newPassword',{ required:'New password required', minLength:{ value:6, message:'Min 6 characters' } })} />
        {newPassword.length > 0 && (
          <div style={{ marginTop:'0.5rem' }}>
            <div style={{ display:'flex', gap:'4px' }}>
              {[1,2,3].map(i=><div key={i} style={{ flex:1, height:'4px', borderRadius:'2px', transition:'background 0.3s', background:strength>=i?strengthColors[strength]:'#e5e7eb' }} />)}
            </div>
            <p style={{ fontSize:'0.72rem', marginTop:'0.3rem', color:strengthColors[strength], fontWeight:700 }}>{strengthLabels[strength]}</p>
          </div>
        )}
      </div>
      <div style={{ display:'flex', gap:'0.75rem' }}>
        <Btn type="submit" disabled={isSubmitting}>{isSubmitting?'⏳ Updating...':'🔒 Update Password'}</Btn>
        <Btn variant="outline" onClick={()=>reset()}>Clear</Btn>
      </div>
    </form>
  );
};

const StaffDashboard = () => {
  const { user, updateProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [toast, setToast] = useState(null);
  const initials = user?.name ? user.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase() : 'ST';

  const navItems = [
    { id:'profile', icon:'👤', label:'My Profile' },
    { id:'password', icon:'🔐', label:'Change Password' },
  ];

  const modules = [
    { icon:'💰', name:'Sales & Billing', desc:'Process transactions' },
    { icon:'💊', name:'Medicines', desc:'Drug inventory' },
    { icon:'📦', name:'Stock Control', desc:'Inventory levels' },
    { icon:'🛒', name:'Purchasing', desc:'Supplier orders' },
    { icon:'📊', name:'Reports', desc:'Analytics & insights' },
  ];

  return (
    <div style={{ minHeight:'100vh', background:'#f0faf4', fontFamily:"'Lato', sans-serif", color:'#1a2e28' }}>
      <style>{STYLES}</style>

      <aside style={{ position:'fixed', top:0, left:0, width:'260px', height:'100vh', background:'white', borderRight:'1px solid #e0ede5', display:'flex', flexDirection:'column', zIndex:50, boxShadow:'2px 0 12px rgba(45,106,79,0.06)' }}>
        <div style={{ padding:'1.5rem 1.25rem', borderBottom:'1px solid #f0f5f2', display:'flex', alignItems:'center', gap:'0.875rem' }}>
          <div style={{ width:'46px', height:'46px', background:'#f0faf4', border:'1.5px solid #b7e4c7', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <img src="/logo.png" alt="Logo" style={{ width:'32px', height:'32px', objectFit:'contain' }}
              onError={e => { e.target.style.display='none'; e.target.parentElement.innerHTML='<span style="font-size:1.4rem;color:#2d6a4f">⚕</span>'; }} />
          </div>
          <div>
            <div style={{ fontFamily:"'Playfair Display', serif", fontWeight:800, fontSize:'1rem', color:'#1b4332' }}>MediPharm</div>
            <div style={{ fontSize:'0.58rem', color:'#6b7c7a', letterSpacing:'0.18em', textTransform:'uppercase', marginTop:'1px' }}>Staff Portal</div>
          </div>
        </div>

        <div style={{ margin:'1rem 0.875rem', padding:'1rem', background:'#f0faf4', border:'1.5px solid #b7e4c7', borderRadius:'12px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <div style={{ width:'42px', height:'42px', background:'linear-gradient(135deg, #1b4332, #2d6a4f)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.95rem', color:'white', flexShrink:0 }}>{initials}</div>
            <div style={{ overflow:'hidden' }}>
              <div style={{ fontWeight:700, fontSize:'0.82rem', color:'#1b4332', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.name||'Staff Member'}</div>
              <div style={{ fontSize:'0.65rem', color:'#6b7c7a', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', fontWeight:300 }}>{user?.email}</div>
            </div>
          </div>
          <div style={{ marginTop:'0.75rem', paddingTop:'0.75rem', borderTop:'1px solid #d4e6da', display:'flex', alignItems:'center', gap:'0.4rem' }}>
            <span style={{ width:'7px', height:'7px', background:'#16a34a', borderRadius:'50%', display:'inline-block' }} />
            <span style={{ fontSize:'0.7rem', color:'#16a34a', fontWeight:700, letterSpacing:'0.08em' }}>ACTIVE MEMBER</span>
          </div>
        </div>

        <nav style={{ flex:1, padding:'0 0.75rem', display:'flex', flexDirection:'column', gap:'3px' }}>
          <div style={{ fontSize:'0.58rem', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'#94a3a2', padding:'0 0.75rem', marginBottom:'0.5rem' }}>My Account</div>
          {navItems.map(item => (
            <button key={item.id} onClick={()=>setActiveTab(item.id)}
              className={`sidebar-nav-btn${activeTab===item.id?' active':''}`}
              style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.7rem 0.875rem', borderRadius:'10px', color:'#6b7c7a', fontFamily:"'Lato', sans-serif", fontWeight:600, fontSize:'0.875rem' }}>
              <span>{item.icon}</span><span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div style={{ padding:'1rem 0.75rem', borderTop:'1px solid #f0f5f2' }}>
          <button onClick={()=>{ logout(); window.location.href='/login'; }}
            style={{ width:'100%', display:'flex', alignItems:'center', gap:'0.625rem', padding:'0.7rem 0.875rem', borderRadius:'10px', border:'1.5px solid #fecaca', background:'#fff5f5', color:'#ef4444', cursor:'pointer', fontFamily:"'Lato', sans-serif", fontWeight:700, fontSize:'0.82rem', transition:'all 0.2s' }}
            onMouseEnter={e=>e.currentTarget.style.background='#fee2e2'}
            onMouseLeave={e=>e.currentTarget.style.background='#fff5f5'}>
            🚪 <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main style={{ marginLeft:'260px', minHeight:'100vh' }}>
        <header style={{ position:'sticky', top:0, background:'rgba(240,250,244,0.9)', backdropFilter:'blur(20px)', borderBottom:'1px solid #e0ede5', padding:'1rem 2rem', display:'flex', justifyContent:'space-between', alignItems:'center', zIndex:30 }}>
          <div>
            <h1 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.4rem', color:'#1b4332' }}>
              {activeTab==='profile'?'My Profile':'Account Security'}
            </h1>
            <p style={{ fontSize:'0.75rem', color:'#6b7c7a', marginTop:'1px', fontWeight:300 }}>
              {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
            </p>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'0.875rem' }}>
            <div style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'8px', padding:'0.4rem 0.875rem', fontSize:'0.72rem', color:'#40916c', fontWeight:700 }}>● System Active</div>
            <div style={{ width:'36px', height:'36px', background:'linear-gradient(135deg, #1b4332, #2d6a4f)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.875rem', color:'white' }}>{initials}</div>
          </div>
        </header>

        <div style={{ padding:'2rem' }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', marginBottom:'2rem' }}>
            {[
              { label:'Role', val:'Staff', sub:'Pharmacy staff member', icon:'👤', accent:'linear-gradient(90deg, #2d6a4f, #40916c)' },
              { label:'Account Status', val:'Active', sub:'Verified & approved', icon:'✅', accent:'linear-gradient(90deg, #16a34a, #22c55e)' },
              { label:'Modules', val:'5', sub:'Coming soon', icon:'📦', accent:'linear-gradient(90deg, #0369a1, #0ea5e9)' },
            ].map(({ label, val, sub, icon, accent }) => (
              <div key={label} style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'16px', padding:'1.25rem 1.5rem', position:'relative', overflow:'hidden', boxShadow:'0 2px 8px rgba(45,106,79,0.05)' }}>
                <div style={{ position:'absolute', top:0, left:0, right:0, height:'3px', background:accent }} />
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div>
                    <div style={{ fontSize:'0.62rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#6b7c7a', marginBottom:'0.5rem' }}>{label}</div>
                    <div style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.5rem', color:'#1b4332' }}>{val}</div>
                    <div style={{ fontSize:'0.72rem', color:'#94a3a2', marginTop:'0.2rem', fontWeight:300 }}>{sub}</div>
                  </div>
                  <span style={{ fontSize:'1.6rem', opacity:0.5 }}>{icon}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Welcome Banner */}
          <div style={{ background:'linear-gradient(135deg, #1b4332, #2d6a4f, #40916c)', borderRadius:'16px', padding:'1.5rem 2rem', marginBottom:'2rem', position:'relative', overflow:'hidden', boxShadow:'0 4px 20px rgba(45,106,79,0.2)' }}>
            <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize:'28px 28px', pointerEvents:'none' }} />
            <div style={{ position:'absolute', right:'-40px', top:'-40px', width:'200px', height:'200px', borderRadius:'50%', background:'rgba(255,255,255,0.05)', pointerEvents:'none' }} />
            <div style={{ display:'flex', alignItems:'center', gap:'1.25rem', position:'relative' }}>
              <div style={{ width:'54px', height:'54px', background:'rgba(255,255,255,0.15)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'1.2rem', color:'white', border:'2px solid rgba(255,255,255,0.2)', flexShrink:0 }}>{initials}</div>
              <div>
                <h2 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.1rem', color:'white', marginBottom:'0.25rem' }}>Welcome back, {user?.name?.split(' ')[0]||'Staff'}! 👋</h2>
                <p style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.65)', fontWeight:300 }}>{user?.email} · Pharmacy Staff Member</p>
              </div>
            </div>
          </div>

          {activeTab==='profile' && (
            <div className="fade-in" style={{ maxWidth:'520px' }}>
              <div style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'16px', padding:'1.5rem', boxShadow:'0 2px 8px rgba(45,106,79,0.05)' }}>
                <div style={{ height:'3px', background:'linear-gradient(90deg, #1b4332, #2d6a4f, #40916c)', borderRadius:'3px', margin:'-1.5rem -1.5rem 1.5rem' }} />
                <div style={{ display:'flex', alignItems:'center', gap:'0.625rem', marginBottom:'1.25rem' }}>
                  <span>✏️</span>
                  <h3 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, color:'#1b4332', fontSize:'1rem' }}>Edit Profile</h3>
                </div>
                <EditProfileForm user={user} updateProfile={updateProfile} setToast={setToast} />
              </div>
            </div>
          )}

          {activeTab==='password' && (
            <div className="fade-in" style={{ maxWidth:'460px' }}>
              <div style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'16px', padding:'1.5rem', boxShadow:'0 2px 8px rgba(45,106,79,0.05)' }}>
                <div style={{ height:'3px', background:'linear-gradient(90deg, #1b4332, #2d6a4f, #40916c)', borderRadius:'3px', margin:'-1.5rem -1.5rem 1.5rem' }} />
                <div style={{ display:'flex', alignItems:'center', gap:'0.625rem', marginBottom:'1.5rem' }}>
                  <span>🔐</span>
                  <h3 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, color:'#1b4332', fontSize:'1rem' }}>Change Password</h3>
                </div>
                <ChangePasswordForm setToast={setToast} />
              </div>
            </div>
          )}

          <div style={{ marginTop:'2.5rem' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.25rem' }}>
              <div style={{ width:'4px', height:'22px', background:'linear-gradient(#1b4332, #40916c)', borderRadius:'2px' }} />
              <h2 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.1rem', color:'#1b4332' }}>Pharmacy Modules</h2>
              <span style={{ background:'#fffbeb', color:'#d97706', border:'1px solid #fde68a', fontSize:'0.65rem', fontWeight:700, padding:'0.15rem 0.6rem', borderRadius:'20px', letterSpacing:'0.08em' }}>COMING SOON</span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:'1rem' }}>
              {modules.map((mod, idx) => (
                <div key={idx} className="module-card" style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'14px', padding:'1.5rem 1rem', textAlign:'center', boxShadow:'0 2px 6px rgba(45,106,79,0.04)' }}>
                  <div className="module-icon" style={{ fontSize:'2rem', marginBottom:'0.75rem', display:'block' }}>{mod.icon}</div>
                  <div style={{ fontWeight:700, fontSize:'0.82rem', color:'#1b4332', marginBottom:'0.25rem', fontFamily:"'Playfair Display', serif" }}>{mod.name}</div>
                  <div style={{ fontSize:'0.68rem', color:'#94a3a2', fontWeight:300 }}>{mod.desc}</div>
                  <div style={{ marginTop:'0.75rem', padding:'0.2rem 0.5rem', background:'#f0faf4', borderRadius:'6px', fontSize:'0.62rem', color:'#40916c', fontWeight:700, letterSpacing:'0.08em' }}>SOON</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Toast toast={toast} onDismiss={()=>setToast(null)} />
    </div>
  );
};

export default StaffDashboard;
