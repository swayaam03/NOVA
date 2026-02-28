import React from 'react';
import CameraCard from './CameraCard';

const CameraGrid = () => {
    const lanesInfo = [
        { lane: 1, density: 'LOW', vehicles: 12, hasAmbulance: false },
        { lane: 2, density: 'MEDIUM', vehicles: 45, hasAmbulance: false },
        { lane: 3, density: 'HIGH', vehicles: 89, hasAmbulance: true },
        { lane: 4, density: 'LOW', vehicles: 8, hasAmbulance: false },
    ];

    return (
        <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-6">
            {lanesInfo.map((info) => (
                <CameraCard
                    key={info.lane}
                    lane={info.lane}
                    density={info.density}
                    vehicles={info.vehicles}
                    hasAmbulance={info.hasAmbulance}
                />
            ))}
        </div>
    );
};

export default CameraGrid;
