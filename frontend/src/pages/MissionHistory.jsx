import React, { useState } from 'react';
import TopBar from '../components/TopBar';
import BottomNavigation from '../components/BottomNavigation';

const MissionHistory = () => {
    const [sortBy, setSortBy] = useState('latest');

    // Mock data for demonstration
    const initialMissions = [
        { id: '1025', source: 'City Hospital', destination: 'Central Clinic', distance: 12.4, timeTaken: '15 min', signalsCleared: 22, timeSaved: 8 },
        { id: '1024', source: 'Westside ER', destination: 'Metro Care', distance: 5.2, timeTaken: '8 min', signalsCleared: 8, timeSaved: 4 },
        { id: '1023', source: 'Andheri Hospital', destination: 'Bandra Clinic', distance: 9.8, timeTaken: '12 min', signalsCleared: 15, timeSaved: 6 },
        { id: '1022', source: 'North General', destination: 'South Wing', distance: 15.1, timeTaken: '20 min', signalsCleared: 28, timeSaved: 12 },
        { id: '1021', source: 'Eastside Med', destination: 'Downtown Trauma', distance: 7.5, timeTaken: '10 min', signalsCleared: 12, timeSaved: 5 },
    ];

    const sortedMissions = [...initialMissions].sort((a, b) => {
        if (sortBy === 'latest') {
            return parseInt(b.id) - parseInt(a.id);
        } else if (sortBy === 'timeSaved') {
            return b.timeSaved - a.timeSaved;
        } else if (sortBy === 'longestRoute') {
            return b.distance - a.distance;
        }
        return 0;
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 font-sans">
            <div className="max-w-[1400px] mx-auto min-h-[calc(100vh-48px)] flex flex-col gap-6">

                {/* Header */}
                <div className="relative z-50">
                    <TopBar />
                </div>

                <div className="flex-1 w-full flex flex-col gap-4">
                    {/* Controls Card */}
                    <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800">Mission History</h2>
                        <select
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-all cursor-pointer font-medium"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="latest">Latest Mission</option>
                            <option value="timeSaved">Highest Time Saved</option>
                            <option value="longestRoute">Longest Route</option>
                        </select>
                    </div>

                    {/* Table Card */}
                    <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-200 uppercase text-xs tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">Mission ID</th>
                                        <th className="px-6 py-4">Source Location</th>
                                        <th className="px-6 py-4">Destination Location</th>
                                        <th className="px-6 py-4">Route Distance</th>
                                        <th className="px-6 py-4">Time Taken</th>
                                        <th className="px-6 py-4">Signals Cleared</th>
                                        <th className="px-6 py-4">Time Saved</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedMissions.map((mission) => (
                                        <tr key={mission.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-semibold text-gray-900">Mission #{mission.id}</td>
                                            <td className="px-6 py-4 font-medium text-gray-700">{mission.source}</td>
                                            <td className="px-6 py-4 font-medium text-gray-700">{mission.destination}</td>
                                            <td className="px-6 py-4">{mission.distance} km</td>
                                            <td className="px-6 py-4">{mission.timeTaken}</td>
                                            <td className="px-6 py-4">
                                                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                                                    {mission.signalsCleared}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-bold text-green-600 bg-green-50/50">
                                                {mission.timeSaved} min saved
                                            </td>
                                        </tr>
                                    ))}
                                    {sortedMissions.length === 0 && (
                                        <tr>
                                            <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                                No mission history found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Navigation Footer */}
                <div className="flex flex-col gap-4 mt-auto">
                    <BottomNavigation />
                </div>
            </div>
        </div>
    );
};

export default MissionHistory;
