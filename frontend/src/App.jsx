import React from 'react';
import TopBar from './components/TopBar';
import CameraCard from './components/CameraCard';
import TrafficStatsPanel from './components/TrafficStatsPanel';
import BottomNavigation from './components/BottomNavigation';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 font-sans">
      <div className="max-w-[1400px] mx-auto min-h-[calc(100vh-48px)] flex flex-col gap-6">

        {/* Simplified Header */}
        <TopBar />

        {/* 2x2 Independent Lane Grid Layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <CameraCard lane="1" density="LOW" vehicles={12} hasAmbulance={false} signalState="green" />
          <CameraCard lane="2" density="MEDIUM" vehicles={45} hasAmbulance={false} signalState="yellow" />
          <CameraCard lane="3" density="HIGH" vehicles={89} hasAmbulance={true} signalState="red" />
          <CameraCard lane="4" density="LOW" vehicles={8} hasAmbulance={false} signalState="green" />
        </div>

        {/* Analytics & Navigation Footer Group */}
        <div className="flex flex-col gap-4 mt-auto">
          <TrafficStatsPanel />
          <BottomNavigation />
        </div>

      </div>
    </div>
  );
}

export default App;
