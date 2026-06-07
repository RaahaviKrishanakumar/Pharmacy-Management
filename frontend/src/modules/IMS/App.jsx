import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <nav className="navbar">
          <div className="nav-inner">
            <span className="nav-logo">PharmCare - Medicine Management</span>
          </div>
        </nav>
        <div className="layout">
          <aside className="sidebar">
            <div className="sidebar-section">
              <p className="sidebar-section-title">Overview</p>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
              >
                Dashboard
              </NavLink>
            </div>
            <div className="sidebar-section">
              <p className="sidebar-section-title">Medicine Management</p>
              <NavLink
                to="/add-medicine"
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
              >
                Add Medicine
              </NavLink>
              <NavLink
                to="/stock"
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
              >
                Stock List
              </NavLink>
              <NavLink
                to="/expiry-alerts"
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
              >
                Expiry Alerts
              </NavLink>
            </div>
          </aside>
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              {/* For now these routes reuse the main dashboard but auto-scroll to sections */}
              <Route path="/add-medicine" element={<Dashboard initialSection="form" />} />
              <Route path="/stock" element={<Dashboard initialSection="table" />} />
              <Route path="/expiry-alerts" element={<Dashboard initialSection="alerts" />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
