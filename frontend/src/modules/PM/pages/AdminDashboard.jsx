import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';

/* ─── Global Styles ─────────────────────────────────────── */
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
  .action-btn-hover { transition: all 0.2s; }
  .action-btn-hover:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
  .table-row-hover:hover { background: rgba(45,106,79,0.03) !important; }
  .submit-green:hover:not(:disabled) { background: #1b4332 !important; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(27,67,50,0.3) !important; }
  .pending-card:hover { border-color: rgba(45,106,79,0.3) !important; box-shadow: 0 4px 16px rgba(45,106,79,0.08) !important; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes slideIn { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
  @keyframes spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }
  @keyframes pulse { 0%,100%{opacity:0.7;transform:scale(1)} 50%{opacity:1;transform:scale(1.15)} }
  .fade-in { animation: fadeIn 0.35s ease forwards; }
  .slide-in { animation: slideIn 0.35s ease forwards; }
  .spin-icon { animation: spin 1s linear infinite; display:inline-block; }
  .badge-pulse { animation: pulse 2s ease-in-out infinite; }
`;

/* ─── Input ─────────────────────────────────────────────── */
const Input = ({ label, error, leftIcon, rightElement, ...props }) => (
  <div>
    {label && <label style={{ display:'block', fontSize:'0.65rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#2d6a4f', marginBottom:'0.4rem' }}>{label}</label>}
    <div style={{ position:'relative' }}>
      {leftIcon && <span style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#40916c', fontSize:'0.9rem', pointerEvents:'none' }}>{leftIcon}</span>}
      <input className="field-input"
        style={{ width:'100%', background:error?'#fff5f5':'#fafcfa', border:`1.5px solid ${error?'#fca5a5':'#d4e6da'}`, borderRadius:'10px', padding:`0.75rem ${rightElement?'2.5rem':'1rem'} 0.75rem ${leftIcon?'2.7rem':'1rem'}`, color:'#1a2e28', fontSize:'0.875rem', fontFamily:"'Lato', sans-serif", transition:'all 0.25s' }}
        {...props} />
      {rightElement && <div style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)' }}>{rightElement}</div>}
    </div>
    {error && <p style={{ color:'#ef4444', fontSize:'0.7rem', marginTop:'0.3rem' }}>⚠ {error}</p>}
  </div>
);

/* ─── Button ─────────────────────────────────────────────── */
const Btn = ({ children, variant='primary', disabled, type='button', onClick, style={} }) => {
  const base = { border:'none', borderRadius:'10px', padding:'0.65rem 1.25rem', fontWeight:700, fontSize:'0.82rem', cursor:disabled?'not-allowed':'pointer', fontFamily:"'Lato', sans-serif", transition:'all 0.25s', opacity:disabled?0.6:1, letterSpacing:'0.04em', ...style };
  if (variant==='primary') return <button type={type} disabled={disabled} onClick={onClick} className="submit-green action-btn-hover" style={{ ...base, background:'#2d6a4f', color:'white', boxShadow:'0 3px 10px rgba(45,106,79,0.2)' }}>{children}</button>;
  if (variant==='outline') return <button type={type} disabled={disabled} onClick={onClick} className="action-btn-hover" style={{ ...base, background:'white', border:'1.5px solid #b7e4c7', color:'#2d6a4f' }}>{children}</button>;
  if (variant==='danger') return <button type={type} disabled={disabled} onClick={onClick} className="action-btn-hover" style={{ ...base, background:'white', border:'1.5px solid #fecaca', color:'#ef4444' }}>{children}</button>;
};

/* ─── Toast ─────────────────────────────────────────────── */
const Toast = ({ toast, onDismiss }) => {
  useEffect(() => { if(toast){ const t=setTimeout(onDismiss,3500); return ()=>clearTimeout(t); } }, [toast]);
  if (!toast) return null;
  const isSuccess = toast.type === 'success';
  return (
    <div className="fade-in" style={{ position:'fixed', top:'1.25rem', right:'1.25rem', zIndex:999, padding:'0.875rem 1.25rem', borderRadius:'12px', boxShadow:'0 8px 30px rgba(0,0,0,0.12)', display:'flex', alignItems:'center', gap:'0.625rem', fontSize:'0.85rem', fontWeight:700, maxWidth:'320px', background: isSuccess?'white':'white', border:`1.5px solid ${isSuccess?'#b7e4c7':'#fecaca'}`, borderLeft:`4px solid ${isSuccess?'#2d6a4f':'#ef4444'}`, color:isSuccess?'#1b4332':'#b91c1c', fontFamily:"'Lato', sans-serif" }}>
      <span style={{ fontSize:'1.1rem' }}>{isSuccess ? '✅' : '⚠️'}</span>
      <span style={{ flex:1 }}>{toast.msg}</span>
      <button onClick={onDismiss} style={{ background:'none', border:'none', cursor:'pointer', color:'inherit', opacity:0.5, fontSize:'1.1rem', marginLeft:'0.25rem' }}>×</button>
    </div>
  );
};

/* ─── Stat Card ─────────────────────────────────────────── */
const StatCard = ({ label, value, sub, accent, icon }) => (
  <div style={{ background:'white', border:'1px solid #e8f0ea', borderRadius:'16px', padding:'1.25rem 1.5rem', position:'relative', overflow:'hidden', boxShadow:'0 2px 8px rgba(45,106,79,0.05)' }}>
    <div style={{ position:'absolute', top:0, left:0, right:0, height:'3px', background: accent || 'linear-gradient(90deg, #2d6a4f, #40916c)' }} />
    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
      <div>
        <div style={{ fontSize:'0.62rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#6b7c7a', marginBottom:'0.5rem' }}>{label}</div>
        <div style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.75rem', color:'#1b4332', letterSpacing:'-0.02em' }}>{value}</div>
        <div style={{ fontSize:'0.72rem', color:'#94a3a2', marginTop:'0.2rem', fontWeight:300 }}>{sub}</div>
      </div>
      {icon && <span style={{ fontSize:'1.75rem', opacity:0.6 }}>{icon}</span>}
    </div>
  </div>
);

/* ─── Create Staff Form ─────────────────────────────────── */
const CreateStaffForm = ({ onSuccess, setToast }) => {
  const { register, handleSubmit, reset, formState:{ errors, isSubmitting } } = useForm();
  const onSubmit = async (data) => {
    try {
      await axios.post('http://localhost:5000/api/admin/staff', data);
      setToast({ msg:'Staff member created successfully', type:'success' });
      reset(); onSuccess();
    } catch(err) { setToast({ msg:err.response?.data?.message||'Error creating staff', type:'error' }); }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
        <Input label="Full Name" placeholder="Dr. Sarah Ahmed" leftIcon="👤" error={errors.name?.message} {...register('name',{required:'Name is required'})} />
        <Input label="Email Address" type="email" placeholder="staff@pharmacy.com" leftIcon="✉" error={errors.email?.message} {...register('email',{required:'Email required',pattern:{value:/^\S+@\S+\.\S+$/,message:'Invalid email'}})} />
      </div>
      <Input label="Password" type="password" placeholder="Minimum 6 characters" leftIcon="🔒" error={errors.password?.message} {...register('password',{required:'Password required',minLength:{value:6,message:'Min 6 characters'}})} />
      <div><Btn type="submit" disabled={isSubmitting}>{isSubmitting ? '⏳ Creating...' : '+ Add Staff Member'}</Btn></div>
    </form>
  );
};

/* ─── Edit Staff Modal ──────────────────────────────────── */
const EditStaffModal = ({ staff, onClose, onSuccess, setToast }) => {
  const { register, handleSubmit, formState:{ errors, isSubmitting } } = useForm({ defaultValues:{ name:staff.name, email:staff.email } });
  const onSubmit = async (data) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/staff/${staff._id}`, data);
      setToast({ msg:'Staff updated successfully', type:'success' });
      onSuccess(); onClose();
    } catch(err) { setToast({ msg:err.response?.data?.message||'Error updating staff', type:'error' }); }
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:100, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', background:'rgba(27,67,50,0.3)', backdropFilter:'blur(8px)' }}>
      <div className="fade-in" style={{ background:'white', borderRadius:'20px', padding:'2rem', width:'100%', maxWidth:'440px', boxShadow:'0 20px 60px rgba(0,0,0,0.15)', border:'1px solid #e8f0ea' }}>
        <div style={{ height:'3px', background:'linear-gradient(90deg, #1b4332, #2d6a4f, #40916c)', borderRadius:'3px', marginBottom:'1.5rem', margin:'-2rem -2rem 1.5rem' }} />
        <h3 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.2rem', color:'#1b4332', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
          ✏️ Edit Staff Member
        </h3>
        <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <Input label="Full Name" error={errors.name?.message} leftIcon="👤" {...register('name',{required:'Name required'})} />
          <Input label="Email Address" type="email" error={errors.email?.message} leftIcon="✉" {...register('email',{required:'Email required',pattern:{value:/^\S+@\S+\.\S+$/,message:'Invalid email'}})} />
          <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end', marginTop:'0.5rem' }}>
            <Btn variant="outline" onClick={onClose}>Cancel</Btn>
            <Btn type="submit" disabled={isSubmitting}>{isSubmitting?'⏳ Saving...':'✓ Save Changes'}</Btn>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ─── Admin Change Password ─────────────────────────────── */
const AdminChangePasswordForm = ({ setToast }) => {
  const { register, handleSubmit, reset, watch, formState:{ errors, isSubmitting } } = useForm();
  const newPassword = watch('newPassword','');
  const strength = newPassword.length===0?0:newPassword.length<6?1:newPassword.length<10?2:3;
  const strengthColors = ['transparent','#ef4444','#f59e0b','#22c55e'];
  const strengthLabels = ['','Weak','Moderate','Strong'];
  const onSubmit = async (data) => {
    try {
      await axios.put('http://localhost:5000/api/admin/change-password',{ currentPassword:data.currentPassword, newPassword:data.newPassword });
      setToast({ msg:'Password changed successfully', type:'success' }); reset();
    } catch(err) { setToast({ msg:err.response?.data?.message||'Error changing password', type:'error' }); }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
      <Input label="Current Password" type="password" leftIcon="🔑" error={errors.currentPassword?.message} {...register('currentPassword',{required:'Current password required'})} />
      <div>
        <Input label="New Password" type="password" leftIcon="🔒" error={errors.newPassword?.message} {...register('newPassword',{required:'New password required',minLength:{value:6,message:'Min 6 characters'}})} />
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

/* ─── Main AdminDashboard ───────────────────────────────── */
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('pending');
  const [pending, setPending] = useState([]);
  const [staff, setStaff] = useState([]);
  const [toast, setToast] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);

  useEffect(() => { fetchPending(); fetchStaff(); }, []);

  const fetchPending = async () => {
    try { const res=await axios.get('http://localhost:5000/api/admin/pending'); setPending(res.data); } catch{}
  };
  const fetchStaff = async () => {
    try { const res=await axios.get('http://localhost:5000/api/admin/staff'); setStaff(res.data); } catch{}
  };
  const approve = async (id, name) => {
    try { await axios.put(`http://localhost:5000/api/admin/approve/${id}`); setToast({msg:`${name} has been approved`,type:'success'}); fetchPending(); fetchStaff(); }
    catch { setToast({msg:'Error approving staff',type:'error'}); }
  };
  const deleteStaff = async (id, name) => {
    if (!window.confirm(`Remove ${name} from staff?`)) return;
    try { await axios.delete(`http://localhost:5000/api/admin/staff/${id}`); setToast({msg:'Staff member removed',type:'success'}); fetchStaff(); }
    catch { setToast({msg:'Error removing staff',type:'error'}); }
  };

  const navItems = [
    { id:'pending', icon:'⏳', label:'Pending Approvals', badge:pending.length },
    { id:'staff', icon:'👥', label:'Manage Staff' },
    { id:'password', icon:'🔐', label:'Account Security' },
  ];

  return (
    <div style={{ minHeight:'100vh', background:'#f0faf4', fontFamily:"'Lato', sans-serif", color:'#1a2e28' }}>
      <style>{STYLES}</style>

      {/* ── Sidebar ── */}
      <aside style={{ position:'fixed', top:0, left:0, width:'260px', height:'100vh', background:'white', borderRight:'1px solid #e0ede5', display:'flex', flexDirection:'column', zIndex:50, boxShadow:'2px 0 12px rgba(45,106,79,0.06)' }}>
        {/* Logo */}
        <div style={{ padding:'1.5rem 1.25rem', borderBottom:'1px solid #f0f5f2', display:'flex', alignItems:'center', gap:'0.875rem' }}>
          <div style={{ width:'46px', height:'46px', background:'#f0faf4', border:'1.5px solid #b7e4c7', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <img src="/logo.png" alt="Logo" style={{ width:'32px', height:'32px', objectFit:'contain' }}
              onError={e => { e.target.style.display='none'; e.target.parentElement.innerHTML='<span style="font-size:1.4rem;color:#2d6a4f">⚕</span>'; }} />
          </div>
          <div>
            <div style={{ fontFamily:"'Playfair Display', serif", fontWeight:800, fontSize:'1rem', color:'#1b4332' }}>MediPharm</div>
            <div style={{ fontSize:'0.58rem', color:'#6b7c7a', letterSpacing:'0.18em', textTransform:'uppercase', marginTop:'1px' }}>Admin Panel</div>
          </div>
        </div>

        {/* Admin info */}
        <div style={{ margin:'1rem 0.875rem', padding:'0.875rem', background:'linear-gradient(135deg, #1b4332, #2d6a4f)', borderRadius:'12px', color:'white' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.625rem' }}>
            <div style={{ width:'34px', height:'34px', background:'rgba(255,255,255,0.2)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.9rem', flexShrink:0 }}>
              {user?.name?.charAt(0).toUpperCase()||'A'}
            </div>
            <div>
              <div style={{ fontWeight:700, fontSize:'0.8rem', color:'white' }}>{user?.name||'Admin'}</div>
              <div style={{ fontSize:'0.65rem', color:'rgba(255,255,255,0.6)' }}>Administrator</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'0.5rem 0.75rem', display:'flex', flexDirection:'column', gap:'3px' }}>
          <div style={{ fontSize:'0.58rem', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'#94a3a2', padding:'0 0.75rem', marginBottom:'0.5rem' }}>Main Navigation</div>
          {navItems.map(item => (
            <button key={item.id} onClick={()=>setActiveTab(item.id)}
              className={`sidebar-nav-btn${activeTab===item.id?' active':''}`}
              style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.7rem 0.875rem', borderRadius:'10px', color:'#6b7c7a', fontFamily:"'Lato', sans-serif", fontWeight:600, fontSize:'0.875rem' }}>
              <span style={{ fontSize:'1rem' }}>{item.icon}</span>
              <span style={{ flex:1 }}>{item.label}</span>
              {item.badge > 0 && (
                <span className="badge-pulse" style={{ background:'#2d6a4f', color:'white', fontSize:'0.62rem', fontWeight:700, padding:'2px 7px', borderRadius:'20px', minWidth:'20px', textAlign:'center' }}>{item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding:'1rem 0.75rem', borderTop:'1px solid #f0f5f2' }}>
          <button onClick={()=>{ logout(); window.location.href='/login'; }}
            style={{ width:'100%', display:'flex', alignItems:'center', gap:'0.625rem', padding:'0.7rem 0.875rem', borderRadius:'10px', border:'1.5px solid #fecaca', background:'#fff5f5', color:'#ef4444', cursor:'pointer', fontFamily:"'Lato', sans-serif", fontWeight:700, fontSize:'0.82rem', transition:'all 0.2s' }}
            onMouseEnter={e=>{ e.currentTarget.style.background='#fee2e2'; }}
            onMouseLeave={e=>{ e.currentTarget.style.background='#fff5f5'; }}>
            🚪 <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main style={{ marginLeft:'260px', minHeight:'100vh' }}>
        {/* Header */}
        <header style={{ position:'sticky', top:0, background:'rgba(240,250,244,0.9)', backdropFilter:'blur(20px)', borderBottom:'1px solid #e0ede5', padding:'1rem 2rem', display:'flex', justifyContent:'space-between', alignItems:'center', zIndex:30 }}>
          <div>
            <h1 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.4rem', color:'#1b4332' }}>
              {activeTab==='pending'&&'Pending Approvals'}{activeTab==='staff'&&'Staff Management'}{activeTab==='password'&&'Account Security'}
            </h1>
            <p style={{ fontSize:'0.75rem', color:'#6b7c7a', marginTop:'1px', fontWeight:300 }}>
              {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
            </p>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'0.875rem' }}>
            <div style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'8px', padding:'0.4rem 0.875rem', fontSize:'0.72rem', color:'#40916c', fontWeight:700, letterSpacing:'0.04em' }}>
              ● System Active
            </div>
            <div style={{ width:'36px', height:'36px', background:'linear-gradient(135deg, #1b4332, #2d6a4f)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.875rem', color:'white' }}>
              {user?.name?.charAt(0).toUpperCase()||'A'}
            </div>
          </div>
        </header>

        <div style={{ padding:'2rem' }}>
          {/* Stats Row */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', marginBottom:'2rem' }}>
            <StatCard label="Total Staff" value={staff.length} sub="Active members" icon="👥" accent="linear-gradient(90deg, #2d6a4f, #40916c)" />
            <StatCard label="Pending" value={pending.length} sub="Awaiting approval" icon="⏳" accent="linear-gradient(90deg, #d97706, #f59e0b)" />
            <StatCard label="System" value="Active" sub="All systems nominal" icon="✅" accent="linear-gradient(90deg, #16a34a, #22c55e)" />
            <StatCard label="Version" value="v2.0" sub="MediPharm Suite" icon="💊" accent="linear-gradient(90deg, #0369a1, #0ea5e9)" />
          </div>

          {/* ── Pending Tab ── */}
          {activeTab==='pending' && (
            <div className="fade-in">
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
                <div style={{ width:'4px', height:'22px', background:'linear-gradient(#1b4332, #40916c)', borderRadius:'2px' }} />
                <h2 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.1rem', color:'#1b4332' }}>Staff Approval Queue</h2>
              </div>

              {pending.length === 0 ? (
                <div style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'16px', padding:'3.5rem', textAlign:'center', boxShadow:'0 2px 8px rgba(45,106,79,0.04)' }}>
                  <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>✅</div>
                  <h3 style={{ fontFamily:"'Playfair Display', serif", color:'#1b4332', fontWeight:700, marginBottom:'0.3rem' }}>All Caught Up!</h3>
                  <p style={{ color:'#6b7c7a', fontSize:'0.875rem', fontWeight:300 }}>No pending staff approvals at this time.</p>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
                  {pending.map(u => (
                    <div key={u._id} className="pending-card" style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'14px', padding:'1.1rem 1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', transition:'all 0.2s', boxShadow:'0 2px 6px rgba(45,106,79,0.04)' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
                        <div style={{ width:'46px', height:'46px', background:'linear-gradient(135deg, #d1fae5, #a7f3d0)', border:'1.5px solid #b7e4c7', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.1rem', color:'#1b4332', flexShrink:0 }}>
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight:700, color:'#1b4332', fontSize:'0.9rem' }}>{u.name}</div>
                          <div style={{ fontSize:'0.75rem', color:'#6b7c7a', marginTop:'1px', fontWeight:300 }}>{u.email}</div>
                        </div>
                        <span style={{ background:'#fffbeb', color:'#d97706', border:'1.5px solid #fde68a', fontSize:'0.68rem', fontWeight:700, padding:'0.2rem 0.625rem', borderRadius:'20px', display:'flex', alignItems:'center', gap:'0.3rem', letterSpacing:'0.06em' }}>
                          <span style={{ width:'6px', height:'6px', background:'#d97706', borderRadius:'50%' }} /> PENDING
                        </span>
                      </div>
                      <div style={{ display:'flex', gap:'0.625rem' }}>
                        <Btn onClick={()=>approve(u._id, u.name)} style={{ fontSize:'0.8rem', padding:'0.5rem 1.1rem' }}>✓ Approve</Btn>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Staff Tab ── */}
          {activeTab==='staff' && (
            <div className="fade-in">
              {/* Create form */}
              <div style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'16px', padding:'1.5rem', marginBottom:'2rem', boxShadow:'0 2px 8px rgba(45,106,79,0.04)' }}>
                <div style={{ height:'3px', background:'linear-gradient(90deg, #1b4332, #2d6a4f, #40916c)', borderRadius:'3px', margin:'-1.5rem -1.5rem 1.5rem' }} />
                <div style={{ display:'flex', alignItems:'center', gap:'0.625rem', marginBottom:'1.25rem' }}>
                  <span style={{ fontSize:'1.1rem' }}>➕</span>
                  <h3 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, color:'#1b4332', fontSize:'1rem' }}>Add New Staff Member</h3>
                </div>
                <CreateStaffForm onSuccess={fetchStaff} setToast={setToast} />
              </div>

              {/* Staff table */}
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.25rem' }}>
                <div style={{ width:'4px', height:'22px', background:'linear-gradient(#1b4332, #40916c)', borderRadius:'2px' }} />
                <h2 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, fontSize:'1.1rem', color:'#1b4332' }}>
                  Staff Directory <span style={{ color:'#94a3a2', fontWeight:400, fontSize:'0.9rem' }}>({staff.length} members)</span>
                </h2>
              </div>

              <div style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'16px', overflow:'hidden', boxShadow:'0 2px 8px rgba(45,106,79,0.04)' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.875rem' }}>
                  <thead>
                    <tr style={{ background:'#f0faf4', borderBottom:'1px solid #e0ede5' }}>
                      {['Staff Member','Email Address','Status','Actions'].map(h => (
                        <th key={h} style={{ padding:'0.875rem 1.25rem', textAlign:'left', fontSize:'0.62rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#2d6a4f' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map(s => (
                      <tr key={s._id} className="table-row-hover" style={{ borderBottom:'1px solid #f0f5f2', transition:'background 0.15s' }}>
                        <td style={{ padding:'1rem 1.25rem' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:'0.625rem' }}>
                            <div style={{ width:'32px', height:'32px', background:'linear-gradient(135deg, #d1fae5, #a7f3d0)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.8rem', fontWeight:700, color:'#1b4332', flexShrink:0 }}>
                              {s.name?.charAt(0).toUpperCase()}
                            </div>
                            <span style={{ fontWeight:700, color:'#1b4332' }}>{s.name}</span>
                          </div>
                        </td>
                        <td style={{ padding:'1rem 1.25rem', color:'#6b7c7a', fontWeight:300 }}>{s.email}</td>
                        <td style={{ padding:'1rem 1.25rem' }}>
                          <span style={{ background:'#f0fdf4', color:'#16a34a', border:'1.5px solid #bbf7d0', fontSize:'0.68rem', fontWeight:700, padding:'0.2rem 0.625rem', borderRadius:'20px', display:'inline-flex', alignItems:'center', gap:'0.3rem', letterSpacing:'0.06em' }}>
                            <span style={{ width:'5px', height:'5px', background:'#16a34a', borderRadius:'50%' }} /> ACTIVE
                          </span>
                        </td>
                        <td style={{ padding:'1rem 1.25rem' }}>
                          <div style={{ display:'flex', gap:'0.5rem' }}>
                            <Btn variant="outline" onClick={()=>setEditingStaff(s)} style={{ fontSize:'0.75rem', padding:'0.375rem 0.75rem' }}>✏️ Edit</Btn>
                            <Btn variant="danger" onClick={()=>deleteStaff(s._id, s.name)} style={{ fontSize:'0.75rem', padding:'0.375rem 0.75rem' }}>🗑 Remove</Btn>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {staff.length === 0 && (
                  <div style={{ textAlign:'center', padding:'3rem', color:'#94a3a2', fontSize:'0.875rem', fontWeight:300 }}>
                    <p style={{ fontSize:'2rem', marginBottom:'0.5rem' }}>👥</p>
                    No staff members added yet
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Password Tab ── */}
          {activeTab==='password' && (
            <div className="fade-in" style={{ maxWidth:'460px' }}>
              <div style={{ background:'white', border:'1px solid #e0ede5', borderRadius:'16px', padding:'1.5rem', boxShadow:'0 2px 8px rgba(45,106,79,0.04)' }}>
                <div style={{ height:'3px', background:'linear-gradient(90deg, #1b4332, #2d6a4f, #40916c)', borderRadius:'3px', margin:'-1.5rem -1.5rem 1.5rem' }} />
                <div style={{ display:'flex', alignItems:'center', gap:'0.625rem', marginBottom:'1.5rem' }}>
                  <span style={{ fontSize:'1.1rem' }}>🔐</span>
                  <h3 style={{ fontFamily:"'Playfair Display', serif", fontWeight:700, color:'#1b4332', fontSize:'1rem' }}>Change Password</h3>
                </div>
                <AdminChangePasswordForm setToast={setToast} />
              </div>
            </div>
          )}
        </div>
      </main>

      <Toast toast={toast} onDismiss={()=>setToast(null)} />
      {editingStaff && <EditStaffModal staff={editingStaff} onClose={()=>setEditingStaff(null)} onSuccess={fetchStaff} setToast={setToast} />}
    </div>
  );
};

export default AdminDashboard;
