const startSimulation = (io) => {
    console.log('Starting real-time traffic simulation...');

    setInterval(() => {
        const lanes = [];
        const signalStates = ['red', 'yellow', 'green'];

        for (let i = 1; i <= 4; i++) {
            const count = Math.floor(Math.random() * 101); // 0-100

            let density = 'LOW';
            if (count >= 30 && count <= 60) density = 'MEDIUM';
            if (count > 60) density = 'HIGH';

            const isEmergency = Math.random() < 0.1; // 10% chance
            const randomSignal = signalStates[Math.floor(Math.random() * signalStates.length)];

            lanes.push({
                id: i,
                count,
                density,
                signal: randomSignal,
                emergency: isEmergency
            });
        }

        const data = {
            lanes,
            systemStatus: 'OPTIMAL' // Static for now per Phase 3 scope
        };

        io.emit('laneUpdate', data);
    }, 4000); // Emit every 4 seconds
};

module.exports = { startSimulation };
