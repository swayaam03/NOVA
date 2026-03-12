import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Preload } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import TrafficSignal3D from '../components/TrafficSignal3D';
import LandingOverlay from '../components/LandingOverlay';

const Landing = () => {
    const [section, setSection] = useState(0);

    return (
        <div style={{ background: '#ffffff' }} className="w-full h-screen overflow-hidden m-0 p-0 font-sans relative">
            
            {/* 3D Canvas Layer */}
            <div className="absolute inset-0 z-0">
                <Canvas shadows camera={{ position: [0, 0, 10], fov: 45 }}>
                    {/* Soft atmospheric fog */}
                    <fog attach="fog" args={['#fafafa', 10, 25]} />
                    
                    {/* Soft natural lighting without glaring backlight */}
                    <ambientLight intensity={0.5} />
                    <directionalLight 
                        position={[3, 10, 5]} 
                        intensity={1.0} 
                        castShadow 
                        shadow-mapSize={[1024, 1024]} 
                        shadow-bias={-0.0005}
                    />
                    
                    <Suspense fallback={null}>
                        {/* City env adds subtle reflections to the dark metal casing */}
                        <Environment preset="city" />

                        {/* Signal Model */}
                        <TrafficSignal3D section={section} />

                        {/* Cinematic glow for emissive lights */}
                        <EffectComposer disableNormalPass>
                            <Bloom 
                                luminanceThreshold={1.2} // Exclude the white background
                                mipmapBlur 
                                intensity={2.0} 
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
    );
};

export default Landing;
