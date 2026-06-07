import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Pill, ActivitySquare, ShoppingCart, Truck, Users, LogOut, LineChart, Star, BrainCircuit } from 'lucide-react';

export default function Sidebar({ setAuth }) {
  const menuItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Medicine Management', path: '/medicines', icon: <Pill size={20} /> },
    { name: 'Inventory', path: '/inventory', icon: <ActivitySquare size={20} /> },
    { name: 'Sales & Billing', path: '/sales', icon: <ShoppingCart size={20} /> },
    { name: 'Purchases', path: '/purchases', icon: <Truck size={20} /> },
    { name: 'Reports', path: '/reports', icon: <LineChart size={20} /> },
    { name: 'AI Predictions', path: '/ai-predictions', icon: <BrainCircuit size={20} /> },
    { name: 'System Reviews', path: '/reviews', icon: <Star size={20} /> },
    { name: 'Users', path: '/users', icon: <Users size={20} /> },
  ];

  return (
    <aside style={{ backgroundColor: '#06402B' }} className="w-64 text-white flex flex-col h-screen fixed">
      <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ActivitySquare className="text-white opacity-80" />
          PharmaAI
        </h1>
        <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.7)' }}>Smart Inventory System</p>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                isActive 
                  ? 'font-medium shadow-md' 
                  : 'hover:bg-white/10'
              }`
            }
            style={({ isActive }) => ({
              color: '#ffffff',
              textDecoration: 'none',
              backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : undefined,
            })}
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
        <button 
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (setAuth) setAuth(false);
          }}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-colors hover:bg-white/10"
          style={{ color: '#ffffff' }}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
