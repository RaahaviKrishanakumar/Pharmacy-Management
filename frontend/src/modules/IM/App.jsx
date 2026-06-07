import React, { useState } from 'react';
import { InventoryProvider } from './contexts/InventoryContext';
import InventoryManagement from './modules/InventoryManagement';

const APP_CSS = `
* { box-sizing: border-box; }
:root {
  --navy: #0f172a;      /* Deep Slate for text */
  --primary: #0d9488;   /* Professional Medical Teal */
  --primary-l: #14b8a6; /* Lighter Teal */
  --accent: #10b981;    /* Health Green */
  --light: #f8fafc;     /* Clean background */
  --grey: #e2e8f0;      /* Subtle borders */
  --muted: #64748b;     /* Slate for secondary text */
}
body { margin: 0; font-family: 'Sora', sans-serif; background: var(--light); color: var(--navy); }
.app-container { display: flex; height: 100vh; overflow: hidden; }
.sidebar { width: 260px; background: #134e4a; color: #f0fdfa; display: flex; flex-direction: column; flex-shrink: 0; }
.sidebar-header { padding: 24px; border-bottom: 1px solid rgba(255,255,255,0.1); font-weight: 800; font-size: 18px; color: #ffffff; letter-spacing: -0.5px; }
.nav-item { padding: 14px 24px; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 600; color: #99f6e4; transition: all 0.2s; border: none; background: none; width: 100%; text-align: left; }
.nav-item:hover { background: rgba(255,255,255,0.05); color: #fff; }
.nav-item.active { background: #0d9488; color: #fff; box-shadow: inset 4px 0 0 #5eead4; }
.main-content { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.top-nav { height: 60px; background: #fff; border-bottom: 1px solid var(--grey); display: flex; align-items: center; padding: 0 24px; font-weight: 700; font-size: 16px; color: var(--primary); }
`;

function App() {
  return (
    <InventoryProvider>
      <div className="app-container">
        <style>{APP_CSS}</style>

        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-header">MediPredict Pro</div>
          <nav style={{ flex: 1, paddingTop: '20px' }}>
            <div className="nav-item active">
              Stock Management
            </div>
          </nav>
          <div style={{ padding: '20px', fontSize: '12px', opacity: 0.5, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            v1.2.0-pro
          </div>
        </aside>

        {/* Main Area */}
        <main className="main-content">
          <header className="top-nav">
            Stock Management
          </header>
          <div style={{ flex: 1, overflow: 'auto' }}>
            <InventoryManagement />
          </div>
        </main>
      </div>
    </InventoryProvider>
  );
}

export default App;
