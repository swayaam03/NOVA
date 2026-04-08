import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Preload } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import TrafficSignal3D from '../components/TrafficSignal3D';
import LandingOverlay from '../components/LandingOverlay';

const Landing = () => {
    const [section, setSection] = useState(0);

    return (
        <div style={{ backgroundColor: '#0A0A0A', fontFamily: "'Inter', sans-serif" }} className="w-full flex flex-col m-0 p-0 relative overflow-x-hidden min-h-screen text-white">

            {/* Hero Section */}
            <div className="w-full h-screen relative">
                {/* Subtle grid background texture */}
                <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                {/* 3D Canvas Layer */}
                <div className="absolute inset-0 z-0">
                    <Canvas shadows camera={{ position: [0, 0, 10], fov: 45 }}>
                        {/* Dramatic lighting for black background */}
                        <ambientLight intensity={0.2} />
                        <directionalLight
                            position={[5, 10, 5]}
                            color="#ffffff"
                            intensity={0.8}
                            castShadow
                            shadow-mapSize={[1024, 1024]}
                            shadow-bias={-0.0005}
                        />

                        <Suspense fallback={null}>
                            {/* Dark city reflection */}
                            <Environment preset="night" />

                            {/* Signal Model - Dynamic section */}
                            <TrafficSignal3D section={section} />

                            {/* Cinematic glow for emissive lights */}
                            <EffectComposer disableNormalPass>
                                <Bloom
                                    luminanceThreshold={0.5}
                                    mipmapBlur
                                    intensity={1.5}
                                    radius={0.8}
                                />
                            </EffectComposer>
                            <Preload all />
                        </Suspense>
                    </Canvas>
                </div>

                {/* HTML Overlay text/controls Layer */}
                <div className="absolute inset-0 z-10 pointer-events-none">
                    <LandingOverlay section={section} setSection={setSection} />
                </div>
            </div>

        </div>
    );
};

export default Landing;
