import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ActivitySquare, Lock, Mail, AlertCircle, TrendingUp } from 'lucide-react';

export default function Login({ setAuth }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const { data } = await axios.post('http://localhost:5000/api/users/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setAuth(true);
      navigate('/');
    } catch (err) {
      // 1. Check for hardcoded master admin
      if (email === 'admin@pharmaai.com' && password === 'admin123') {
        localStorage.setItem('token', 'offline-demo-token');
        localStorage.setItem('user', JSON.stringify({ name: 'System Admin', role: 'Admin' }));
        setAuth(true);
        navigate('/');
        return;
      }

      // 2. Dynamic Demo Registry Check (Users added via User Management)
      const storedUsers = JSON.parse(localStorage.getItem('PHARMA_DEMO_USERS') || '[]');
      const foundUser = storedUsers.find(u => u.email === email && u.password === password);

      if (foundUser) {
        if (foundUser.status === 'Inactive') {
          setError('This account has been suspended. Please contact your administrator.');
        } else if (foundUser.status === 'Pending') {
          setError('Your account is awaiting administrative approval. Please try again later.');
        } else {
          localStorage.setItem('token', 'offline-demo-token');
          localStorage.setItem('user', JSON.stringify({ name: foundUser.name, role: foundUser.role, email: foundUser.email }));
          setAuth(true);
          navigate('/');
        }
      } else {
        setError(err.response?.data?.error || 'Invalid credentials. Please verify your identity.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: `
          linear-gradient(135deg, rgba(240, 253, 244, 0.82) 0%, rgba(224, 247, 236, 0.90) 100%), 
          url("https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80")
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {/* Background Analytics Chart Overlay */}
      <div className="absolute inset-0 z-0 opacity-[0.04] pointer-events-none flex items-center justify-center">
        <svg viewBox="0 0 800 400" className="w-full h-full text-[#00b894]" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M50 350 L150 250 L250 280 L350 150 L450 180 L550 80 L650 120 L750 40" />
          <path d="M50 350 L150 200 L250 220 L350 100 L450 140 L550 50 L650 90 L750 20" strokeDasharray="5,5" />
          <line x1="50" y1="50" x2="50" y2="350" strokeWidth="1" />
          <line x1="50" y1="350" x2="750" y2="350" strokeWidth="1" />
        </svg>
      </div>

      {/* Subtle Capsules randomly floating in corners */}
      <div className="absolute top-12 left-12 w-8 h-12 rounded-full border-4 border-[#ffffff] bg-[#00b894] opacity-20 rotate-45 z-0 shadow-lg"></div>
      <div className="absolute bottom-24 right-16 w-6 h-10 rounded-full border-2 border-[#ffffff] bg-[#26de81] opacity-30 -rotate-12 z-0"></div>
      <div className="absolute top-32 right-32 w-10 h-16 rounded-full border-4 border-[#00b894] bg-[#ffffff] opacity-20 rotate-12 z-0 shadow-xl"></div>

      <div className="w-full max-w-md bg-[#ffffff] rounded-2xl p-8 shadow-[0_15px_40px_rgba(0,184,148,0.15)] border border-[#e0f7ec] relative z-10 transition-transform hover:scale-[1.01]">
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#e0f7ec] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#26de81]/30">
            <ActivitySquare className="text-[#00b894]" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-[#2c3e50]">PharmaAI Secure Login</h1>
          <p className="text-[#7f8c8d] text-sm mt-2">Intelligent Pharmacy Management System</p>
        </div>

        {error && (
          <div className="mb-6 bg-[#e74c3c]/10 border-l-4 border-[#e74c3c] p-4 rounded-r-lg flex items-start gap-3 fade-in">
            <AlertCircle className="text-[#e74c3c] shrink-0 mt-0.5" size={18} />
            <p className="text-[#e74c3c] text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-[#2c3e50] mb-2">Staff Email Address</label>
            <div className="relative group">
              <span className="absolute left-3 top-3 text-[#7f8c8d] transition-colors group-focus-within:text-[#00b894]">
                <Mail size={18} />
              </span>
              <input 
                type="email" 
                required
                className="w-full bg-[#fdfdfd] border border-[#d1d5db] text-[#2c3e50] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#00b894] focus:ring-2 focus:ring-[#00b894]/20 transition-all font-medium placeholder:text-[#9ca3af] placeholder:font-normal"
                placeholder="identity@pharmaai.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-bold text-[#2c3e50]">Secure Password</label>
              <a href="#" className="text-xs font-bold text-[#00b894]/70 hover:text-[#00b894] transition-colors cursor-not-allowed">
                Forgot Password?
              </a>
            </div>
            <div className="relative group">
              <span className="absolute left-3 top-3 text-[#7f8c8d] transition-colors group-focus-within:text-[#00b894]">
                <Lock size={18} />
              </span>
              <input 
                type="password" 
                required
                className="w-full bg-[#fdfdfd] border border-[#d1d5db] text-[#2c3e50] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#00b894] focus:ring-2 focus:ring-[#00b894]/20 transition-all font-medium placeholder:text-[#9ca3af] placeholder:font-normal"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#00b894] hover:bg-[#00916e] text-[#ffffff] font-bold rounded-xl py-3.5 px-4 shadow-[0_4px_14px_rgba(0,184,148,0.39)] transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98]"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              'Sign In to Dashboard'
            )}
          </button>
          
          <div className="pt-6 mt-6 border-t border-[#e0f7ec]">
            <p className="text-center text-xs text-[#7f8c8d] font-medium leading-relaxed">
              Only authorized staff may log in. <br/>
              Contact your administrator for access.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
