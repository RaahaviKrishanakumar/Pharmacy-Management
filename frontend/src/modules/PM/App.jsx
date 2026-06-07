import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import StaffDashboard from './pages/StaffDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Billing from './pages/Billing';
import SalesHistory from './pages/SalesHistory';
import Invoice from './pages/Invoice';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Authentication routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Dashboard routes */}
          <Route
            path="/staff"
            element={
              <PrivateRoute allowedRoles={['staff']}>
                <StaffDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />

          {/* --- SALES & BILLING MODULE --- */}
          {/* Billing route (staff only) */}
          <Route
            path="/billing"
            element={
              <PrivateRoute allowedRoles={['staff']}>
                <Billing />
              </PrivateRoute>
            }
          />

          {/* Sales history (staff + admin) */}
          <Route
            path="/sales"
            element={
              <PrivateRoute allowedRoles={['staff','admin']}>
                <SalesHistory />
              </PrivateRoute>
            }
          />

          {/* Invoice (staff + admin) */}
          <Route
            path="/invoice/:id"
            element={
              <PrivateRoute allowedRoles={['staff','admin']}>
                <Invoice />
              </PrivateRoute>
            }
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;