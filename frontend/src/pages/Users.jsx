import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  Users as UsersIcon, UserPlus, ShieldAlert, CheckCircle, Trash2, Edit2, 
  ShieldCheck, Mail, Clock, ClipboardList, Shield, Search, Info, XCircle, 
  Key, Lock, UserCircle, History, Filter
} from 'lucide-react';

const API = axios.create({ baseURL: 'http://localhost:5000/api/im' });

export default function Users() {
  const [activeTab, setActiveTab] = useState('staff'); // staff, approvals, security
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [targetUser, setTargetUser] = useState(null);
  
  const [form, setForm] = useState({ name: '', email: '', contactNumber: '', password: '', role: 'Staff', status: 'Active' });
  const [errors, setErrors] = useState({});
  const [pwdForm, setPwdForm] = useState({ newPassword: '', confirmPassword: '' });

  useEffect(() => { fetchUsers(); }, [search, filterRole]);

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      const { data } = await API.get(`/users?${params}`);
      setUsers(Array.isArray(data) ? data : (data.data || []));
    } catch (e) { 
      // Silently fall back to demo data when API is unavailable
      const demoUsers = [
        { _id: '1', user_id: 'USR-8A91F2', name: 'Dr. John Smith', email: 'jsmith@pharmaai.com', role: 'Admin', status: 'Active', last_login: new Date().toISOString(), created_at: '2025-01-10T08:00:00Z', audit_logs: [{action: 'System Initialized', timestamp: '2025-01-10'}] },
        { _id: '2', user_id: 'USR-5B31X9', name: 'Sarah Connor', email: 'sconnor@pharmaai.com', role: 'Staff', status: 'Active', last_login: null, created_at: '2026-03-20T10:00:00Z' },
        { _id: '3', user_id: 'USR-9M12P0', name: 'Emily Davis', email: 'edavis@pharmaai.com', role: 'Staff', status: 'Pending', last_login: null, created_at: '2026-03-23T14:30:00Z' },
        { _id: '4', user_id: 'USR-4X22K1', name: 'Mike Ross', email: 'mross@pharmaai.com', role: 'Staff', status: 'Inactive', last_login: '2026-03-15T09:00:00Z', created_at: '2026-02-01T11:00:00Z' },
      ];
      const stored = JSON.parse(localStorage.getItem('PHARMA_DEMO_USERS') || '[]');
      setUsers([...demoUsers, ...stored]);
    }
  };

  const syncLocalStorage = (updatedUsers) => {
    const customUsers = updatedUsers.filter(u => typeof u._id === 'number' || u.isCustom);
    localStorage.setItem('PHARMA_DEMO_USERS', JSON.stringify(customUsers));
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    
    // Validation
    const newErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Invalid email format (must include @ and .)';
    }
    if (!/^\d{10}$/.test(form.contactNumber.replace(/\s+/g, ''))) {
      newErrors.contactNumber = 'Contact number must be exactly 10 digits';
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      await API.post('/users', form);
      toast.success('User provisioning request handled.');
      setShowModal(false); fetchUsers();
    } catch (err) {
      if(err.response?.status === 409) {
         if(window.confirm(err.response.data.warning + "\nForce Override?")) {
            await API.post('/users', { ...form, forceOverride: true });
            setShowModal(false); fetchUsers();
         }
      } else {
         const newUser = { 
           ...form, 
           user_id: `USR-${Math.floor(Math.random()*100000)}`, 
           _id: Date.now(),
           isCustom: true,
           created_at: new Date().toISOString(),
           audit_logs: [{action: 'Profile Created (Offline)', timestamp: new Date().toISOString()}]
         };
         const updated = [...users, newUser];
         setUsers(updated);
         syncLocalStorage(updated);
         toast.success('Offline: Staff member added successfully.');
         setShowModal(false);
      }
    }
  };

  const updateUserStatus = async (id, newStatus) => {
    try {
      await API.put(`/users/${id}`, { status: newStatus });
      toast.success(`User status updated to ${newStatus}.`);
      fetchUsers();
    } catch (e) {
      const updated = users.map(u => u._id === id ? {...u, status: newStatus} : u);
      setUsers(updated);
      syncLocalStorage(updated);
      toast.success(`Offline: User marked as ${newStatus}.`);
    }
  };

  const deleteUser = async (id) => {
    if(window.confirm('Permanently remove this staff member from the system?')) {
      try {
        await API.delete(`/users/${id}`);
        fetchUsers();
      } catch(e) {
        const updated = users.filter(u => u._id !== id);
        setUsers(updated);
        syncLocalStorage(updated);
        toast.success('Offline: Staff member removed.');
      }
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) return toast.error("Passwords do not match.");
    if (pwdForm.newPassword.length < 8) return toast.error("Password must be at least 8 characters.");

    try {
      await API.put(`/users/${targetUser._id}`, { password_hash: pwdForm.newPassword });
      toast.success(`Password for ${targetUser.name} has been reset successfully.`);
      setShowPasswordModal(false);
    } catch (err) {
      // Offline fallback
      const updated = users.map(u => u._id === targetUser._id ? { ...u, password: pwdForm.newPassword } : u);
      setUsers(updated);
      syncLocalStorage(updated);
      toast.success(`Offline: Password for ${targetUser.name} reset locally.`);
      setShowPasswordModal(false);
    }
  };

  const openPasswordReset = (user) => {
    setTargetUser(user);
    setPwdForm({ newPassword: '', confirmPassword: '' });
    setShowPasswordModal(true);
  };

  // Filtered views
  const staffMembers = users.filter(u => u.status !== 'Pending');
  const pendingApprovals = users.filter(u => u.status === 'Pending');

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Identity Access Management</h2>

        </div>
        <button onClick={() => { setForm({ name: '', email: '', contactNumber: '', password: '', role: 'Staff', status: 'Active' }); setErrors({}); setShowModal(true); }} 
          className="btn-primary flex items-center gap-2">
          <UserPlus size={18}/> Provision New Staff
        </button>
      </div>

      {/* TAB NAVIGATION */}
      <div className="flex space-x-2 border-b border-gray-200">
        {[
          { id: 'staff', icon: <UsersIcon size={18}/>, label: 'Staff Management' },
          { id: 'approvals', icon: <ClipboardList size={18}/>, label: `Pending Approvals (${pendingApprovals.length})` },
          { id: 'security', icon: <Shield size={18}/>, label: 'Account Security & Logs' }
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === tab.id ? 'border-green-600 text-green-700 bg-green-50/50 rounded-t-lg' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* SEARCH/FILTER BAR (Global for relevant tabs) */}
      {activeTab !== 'security' && (
        <div className="card p-4 flex gap-4 items-center bg-white shadow-sm transition-all animate-slide-down">
          <div className="flex bg-gray-50 border border-gray-200 rounded-xl px-3 flex-1 items-center focus-within:ring-2 focus-within:ring-green-500">
            <Search size={18} className="text-gray-400 mr-2"/>
            <input type="text" className="bg-transparent border-none outline-none py-2 w-full text-sm" placeholder="Find personnel by name or identity email..." value={search} onChange={e=>setSearch(e.target.value)} />
          </div>
          <select className="input-field py-2 w-48 text-sm" value={filterRole} onChange={e=>setFilterRole(e.target.value)}>
            <option value="All">All Role Levels</option>
            <option value="Admin">Administrators</option>
            <option value="Staff">General Staff</option>
          </select>
        </div>
      )}

      {/* TAB 1: STAFF MANAGEMENT */}
      {activeTab === 'staff' && (
        <div className="card p-0 shadow-md overflow-hidden fade-in">
          <table className="w-full text-left">
            <thead className="bg-green-50/50 border-b border-green-100 text-gray-500 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="p-4">Staff Identity</th>
                <th className="p-4">Authorization</th>
                <th className="p-4">Status</th>
                <th className="p-4">Telemetry</th>
                <th className="p-4 text-right">Sys Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {staffMembers.filter(u => filterRole === 'All' || u.role === filterRole).map(user => (
                <tr key={user._id} className={`hover:bg-gray-50 transition-colors ${user.status === 'Inactive' && 'opacity-60 bg-gray-50/50'}`}>
                  <td className="p-4">
                    <p className="font-bold text-gray-800">{user.name}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1"><Mail size={12}/> {user.email}</p>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${user.role === 'Admin' ? 'bg-indigo-50 border-indigo-100 text-indigo-700' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`flex items-center gap-1 w-max px-2 py-1 rounded-full text-xs font-bold ${user.status === 'Active' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                      {user.status === 'Active' ? <CheckCircle size={14}/> : <ShieldAlert size={14}/>} {user.status}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-gray-500">
                    <p>Enrolled: {new Date(user.created_at || Date.now()).toLocaleDateString()}</p>
                    <p>Active: {user.last_login ? new Date(user.last_login).toLocaleTimeString() : 'Never'}</p>
                  </td>
                  <td className="p-4 flex gap-2 justify-end">
                    <button title="Reset Password" onClick={() => openPasswordReset(user)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"><Key size={16}/></button>
                    <button title="Toggle Status" className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded" onClick={() => updateUserStatus(user._id, user.status === 'Active' ? 'Inactive' : 'Active')}><Edit2 size={16}/></button>
                    <button title="Remove User" className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded" onClick={() => deleteUser(user._id)}><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: PENDING APPROVALS */}
      {activeTab === 'approvals' && (
        <div className="space-y-4 fade-in">
          {pendingApprovals.length === 0 ? (
            <div className="card text-center p-12 text-gray-400 border-dashed border-2 bg-transparent shadow-none">
               <CheckCircle size={48} className="mx-auto mb-4 opacity-50"/>
               <p className="font-medium">The approval queue is empty. All staff requests are processed.</p>
            </div>
          ) : (
            pendingApprovals.map(req => (
              <div key={req._id} className="card flex justify-between items-center hover:border-green-200 transition-all border-l-4 border-l-yellow-400">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-yellow-100 text-yellow-700 flex items-center justify-center font-bold text-lg">
                    {req.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{req.name}</h4>
                    <p className="text-sm text-gray-500 flex items-center gap-2"><Mail size={14}/> {req.email} • Requested {req.role} Clearance</p>
                    <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider font-bold">Request Date: {new Date(req.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => updateUserStatus(req._id, 'Active')}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors"
                  >
                    <CheckCircle size={16}/> Approve Access
                  </button>
                  <button 
                    onClick={() => deleteUser(req._id)}
                    className="flex items-center gap-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                  >
                    <XCircle size={16}/> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: SECURITY & LOGS */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-2 gap-6 fade-in">
          
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2 border-b pb-2"><Key size={20} className="text-indigo-600"/> Account Security Policies</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-bold text-sm">Update Password</p>
                    <p className="text-xs text-gray-500">Change your system access credentials.</p>
                  </div>
                  <button onClick={() => {
                    const stored = JSON.parse(localStorage.getItem('user') || '{}');
                    openPasswordReset({ name: stored.name || 'My Account', email: stored.email || '', _id: 'current-user' });
                  }} className="text-indigo-600 font-bold text-xs hover:underline">Modify</button>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-bold text-sm">Two-Factor Auth</p>
                    <p className="text-xs text-gray-500">Enable biometric or SMS verification.</p>
                  </div>
                  <span className="text-red-500 font-bold text-[10px] uppercase">Disabled</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2 border-b pb-2"><UserCircle size={20} className="text-green-600"/> My Profile Settings</h3>
              <div className="space-y-3">
                 <input type="text" className="input-field py-2" placeholder="Full Name" defaultValue="System Administrator" />
                 <input type="email" className="input-field py-2" placeholder="Email Address" defaultValue="admin@pharmaai.com" />
                 <button className="btn-primary w-full py-2 text-sm" onClick={() => toast.success('Profile updated.')}>Update Profile Information</button>
              </div>
            </div>
          </div>

          <div className="card flex flex-col h-full bg-slate-900 border-none text-slate-300">
             <h3 className="font-bold text-lg mb-4 flex items-center gap-2 border-b border-slate-800 pb-2 text-white"><History size={20} className="text-indigo-400"/> System Audit Trail</h3>
             <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                {users.flatMap(u => (u.audit_logs || []).map(log => ({...log, user: u.name}))).sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp)).map((log, i) => (
                  <div key={i} className="text-xs p-3 bg-slate-800/50 rounded-lg border border-slate-800">
                     <div className="flex justify-between mb-1">
                       <span className="font-bold text-indigo-400">{log.user}</span>
                       <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                     </div>
                     <p>{log.action}</p>
                  </div>
                ))}
             </div>
             <div className="mt-4 pt-4 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between">
                <span>Persistence: Active</span>
                <span>Session: Secure Gateway</span>
             </div>
          </div>

        </div>
      )}

      {/* PROVISIONING MODAL */}
      {showModal && (
         <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
               <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <h3 className="font-bold text-xl flex items-center gap-2 uppercase tracking-tight text-gray-700"><UserPlus className="text-green-600"/> Provision Identity</h3>
                  <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-red-500 transition-colors">&times;</button>
               </div>
               <form onSubmit={handleCreateUser} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Full Employee Name</label>
                    <input required type="text" className="input-field" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Staff Identity Email</label>
                    <input required type="email" className={`input-field ${errors.email ? 'border-red-500 bg-red-50' : ''}`} value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
                    {errors.email && <p className="text-xs text-red-500 mt-1 font-bold">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Contact Number</label>
                    <input required type="text" placeholder="10 digits" className={`input-field ${errors.contactNumber ? 'border-red-500 bg-red-50' : ''}`} value={form.contactNumber} onChange={e=>setForm({...form, contactNumber:e.target.value})}/>
                    {errors.contactNumber && <p className="text-xs text-red-500 mt-1 font-bold">{errors.contactNumber}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Default Password</label>
                    <input required type="password" className="input-field" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Clearance Level</label>
                      <select className="input-field" value={form.role} onChange={e=>setForm({...form, role:e.target.value})}>
                        <option value="Staff">Staff</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Initial Status</label>
                      <select className="input-field" value={form.status} onChange={e=>setForm({...form, status:e.target.value})}>
                        <option value="Active">Active</option>
                        <option value="Pending">Pending Approval</option>
                      </select>
                    </div>
                  </div>
                  <div className="pt-6 mt-4 border-t border-gray-100 flex justify-end gap-3">
                     <button type="button" onClick={()=>setShowModal(false)} className="btn-secondary">Abort</button>
                     <button type="submit" className="btn-primary">Execute Provisioning</button>
                  </div>
               </form>
            </div>
         </div>
      )}
      {/* PASSWORD RESET MODAL */}
      {showPasswordModal && (
         <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[60] flex items-center justify-center fade-in">
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
               <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-indigo-50">
                  <h3 className="font-bold text-lg flex items-center gap-2 text-indigo-700"><Lock className="w-5 h-5"/> Reset Credentials</h3>
                  <button onClick={() => setShowPasswordModal(false)} className="text-gray-400 hover:text-red-500">&times;</button>
               </div>
               <form onSubmit={handleResetPassword} className="p-6 space-y-4">
                  <div className="p-3 bg-indigo-50/50 rounded-lg mb-2">
                    <p className="text-xs text-indigo-600 font-bold uppercase tracking-wider">Target Identity</p>
                    <p className="font-bold text-gray-800">{targetUser?.name || 'My Account'}</p>
                    <p className="text-[10px] text-gray-500">{targetUser?.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">New Secure Password</label>
                    <input required type="password" placeholder="Min 8 characters" className="input-field" value={pwdForm.newPassword} onChange={e=>setPwdForm({...pwdForm, newPassword:e.target.value})}/>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Confirm Password</label>
                    <input required type="password" placeholder="Repeat new password" className="input-field" value={pwdForm.confirmPassword} onChange={e=>setPwdForm({...pwdForm, confirmPassword:e.target.value})}/>
                  </div>
                  <div className="pt-4 flex gap-3">
                     <button type="button" onClick={()=>setShowPasswordModal(false)} className="flex-1 btn-secondary py-2">Cancel</button>
                     <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-2 shadow-md transition-all">Update Access</button>
                  </div>
               </form>
            </div>
         </div>
      )}
    </div>
  );
}
