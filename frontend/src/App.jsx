import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import LoadingScreen from './components/LoadingScreen';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import Control from './pages/Control';
import NavigationInsights from './pages/NavigationInsights';
import Performance from './pages/Performance';
import AmbulanceMap from './pages/AmbulanceMap';
import MissionHistory from './pages/MissionHistory';
import Analytics from './pages/Analytics';
import MLTest from './pages/MLTest';
import Logs from './pages/Logs';

function App() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Route */}
            <Route path="/landing" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Routes Wrapper */}
            <Route element={<DashboardLayout />}>
              {/* Accessible to everyone who is authenticated */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/mission-history" element={<MissionHistory />} />
                <Route path="/performance" element={<Performance />} />
                <Route path="/settings" element={<Settings />} />
              </Route>

              {/* Accessible to Admin, Police, and Ambulance */}
              <Route element={<ProtectedRoute allowedRoles={['Admin', 'Traffic Police', 'ambulance']} />}>
                <Route path="/control" element={<Control />} />
                <Route path="/navigation-insights" element={<NavigationInsights />} />
                <Route path="/ambulance-map" element={<AmbulanceMap />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/ml-test" element={<MLTest />} />
                <Route path="/logs" element={<Logs />} />
              </Route>
            </Route>

            {/* Fallback routing */}
            <Route path="/" element={<Navigate to="/landing" replace />} />
            <Route path="*" element={<Navigate to="/landing" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </>
  );
}

export default App;
