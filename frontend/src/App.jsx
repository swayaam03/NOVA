import React, { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import socket from './services/socket';
import TopBar from './components/TopBar';
import CameraCard from './components/CameraCard';
import TrafficStatsPanel from './components/TrafficStatsPanel';
import BottomNavigation from './components/BottomNavigation';

function App() {
  const [trafficData, setTrafficData] = useState({
    lanes: [
      { id: 1, count: 0, density: 'LOW', signal: 'green', emergency: false },
      { id: 2, count: 0, density: 'LOW', signal: 'yellow', emergency: false },
      { id: 3, count: 0, density: 'LOW', signal: 'red', emergency: false },
      { id: 4, count: 0, density: 'LOW', signal: 'green', emergency: false },
    ],
    systemStatus: 'OPTIMAL'
  });
  const [userRole, setUserRole] = useState(null);
  const [authToken, setAuthToken] = useState(null);

  useEffect(() => {
    // Attempt to decode the stored token to get the user's role
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserRole(decoded.role);
        setAuthToken(token);
      } catch (err) {
        console.error('Invalid token found in local storage');
      }
    }

    socket.on('laneUpdate', (data) => {
      console.log('Received traffic update:', data);
      setTrafficData(data);
    });

    return () => {
      socket.off('laneUpdate');
    };
  }, []);

  // Compute aggregated stats
  const totalVehicles = trafficData.lanes.reduce((acc, lane) => acc + lane.count, 0);

  // Find highest congestion lane securely
  const maxCongestionLane = [...trafficData.lanes].sort((a, b) => b.count - a.count)[0];

  // Manual Override Handler
  const handleOverride = (laneId) => {
    if (authToken) {
      console.log(`Sending manual override for Lane ${laneId}...`);
      socket.emit('manualOverride', { laneId, token: authToken });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 font-sans">
      <div className="max-w-[1400px] mx-auto min-h-[calc(100vh-48px)] flex flex-col gap-6">

        {/* Simplified Header */}
        <TopBar />

        {/* 2x2 Independent Lane Grid Layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {trafficData.lanes.map((lane) => (
            <CameraCard
              key={lane.id}
              lane={lane.id}
              density={lane.density}
              vehicles={lane.count}
              hasAmbulance={lane.emergency}
              signalState={lane.signal}
              userRole={userRole}
              onOverride={() => handleOverride(lane.id)}
            />
          ))}
        </div>

        {/* Analytics & Navigation Footer Group */}
        <div className="flex flex-col gap-4 mt-auto">
          <TrafficStatsPanel
            totalVehicles={totalVehicles}
            maxCongestion={`Lane ${maxCongestionLane?.id || '?'}`}
            systemStatus={trafficData.systemStatus}
          />
          <BottomNavigation />
        </div>

      </div>
    </div>
  );
}

export default App;
