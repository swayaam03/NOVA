import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import PeopleLayout from './layouts/PeopleLayout';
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
import ViolationDetection from './pages/ViolationDetection';
import ChallanManagement from './pages/ChallanManagement';
import Logs from './pages/Logs';
import HospitalManagement from './pages/HospitalManagement';
import SmartDispatch from './pages/SmartDispatch';
import PeopleDashboard from './pages/PeopleDashboard';
import PeopleProfile from './pages/PeopleProfile';
import PeopleRequestHistory from './pages/PeopleRequestHistory';

function App() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <ThemeProvider>
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Route */}
            <Route path="/landing" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Routes Wrapper (Operators, Admin, Police, Ambulance) */}
            <Route element={<DashboardLayout />}>
              {/* Accessible to everyone who is authenticated (except People) */}
              <Route element={<ProtectedRoute allowedRoles={['Admin', 'Traffic Police', 'Operator', 'ambulance']} />}>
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
                <Route path="/hospitals" element={<HospitalManagement />} />
                <Route path="/dispatch" element={<SmartDispatch />} />
                <Route path="/violations" element={<ViolationDetection />} />
                <Route path="/challans" element={<ChallanManagement />} />
                <Route path="/logs" element={<Logs />} />
              </Route>
            </Route>

            {/* People Role — Standalone Layout */}
            <Route element={<PeopleLayout />}>
              <Route element={<ProtectedRoute allowedRoles={['People']} />}>
                <Route path="/people" element={<PeopleDashboard />} />
                <Route path="/people/history" element={<PeopleRequestHistory />} />
                <Route path="/people/profile" element={<PeopleProfile />} />
              </Route>
            </Route>

            {/* Fallback routing */}
            <Route path="/" element={<Navigate to="/landing" replace />} />
            <Route path="*" element={<Navigate to="/landing" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
