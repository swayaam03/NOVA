import React from 'react';
import TopBar from './components/TopBar';
import SignalStatusPanel from './components/SignalStatusPanel';
import CameraGrid from './components/CameraGrid';
import TrafficStatsPanel from './components/TrafficStatsPanel';
import BottomNavigation from './components/BottomNavigation';

function App() {
  return (
    <div className="w-full min-h-screen bg-dashboard-dark text-gray-800 font-sans p-6 overflow-hidden flex flex-col gap-6">

      {/* Top Navigation Bar */}
      <TopBar />

      {/* Main Content Area */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 h-full">

        {/* Left Panel: Signal Status */}
        <div className="col-span-1 md:col-span-3">
          <SignalStatusPanel />
        </div>

        {/* Right Panel: Camera Grid & Analytics */}
        <div className="col-span-1 md:col-span-9 h-full flex flex-col gap-6">

          <CameraGrid />

          <TrafficStatsPanel />

        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation />

    </div>
  );
}

export default App;
