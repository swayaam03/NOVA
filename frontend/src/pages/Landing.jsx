import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ScrollControls, Scroll, Environment, Float, Preload } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import TrafficSignal3D from '../components/TrafficSignal3D';
import LandingOverlay from '../components/LandingOverlay';

const Landing = () => {
    return (
        <div style={{ background: 'linear-gradient(to bottom, #ffffff, #f7f9fc)' }} className="w-full h-screen overflow-hidden m-0 p-0 font-sans relative">
            <Canvas shadows camera={{ position: [0, 0, 10], fov: 35 }}>
                <fog attach="fog" args={['#ffffff', 10, 25]} />
                <ambientLight intensity={1.5} />
                <directionalLight 
                    position={[5, 10, 5]} 
                    intensity={2} 
                    castShadow 
                    shadow-mapSize={[2048, 2048]} 
                    shadow-bias={-0.0001}
                />
                <directionalLight 
                    position={[-5, 5, -5]} 
                    intensity={1} 
                    color="#e2e8f0" 
                />
                
                <Suspense fallback={null}>
                    <Environment preset="studio" />

                    {/* We increase pages to 3.5 to allow viewing the footer comfortably */}
                    <ScrollControls pages={3.5} damping={0.2}>
                        {/* 3D Scene - NOT inside <Scroll> so it stays pinned */}
                        <Float 
                            speed={1.5} 
                            rotationIntensity={0.1} 
                            floatIntensity={0.2} 
                        >
                            <group position={[-2.5, 0, 0]}> 
                                <TrafficSignal3D />
                            </group>
                        </Float>

                        {/* HTML Overlay */}
                        <Scroll html style={{ width: '100%' }}>
                            <LandingOverlay />
                        </Scroll>
                    </ScrollControls>

                    {/* Post Processing for Cinematic Glow */}
                    <EffectComposer disableNormalPass>
                        <Bloom 
                            luminanceThreshold={1.2} // Avoid blooming white background
                            mipmapBlur 
                            intensity={1.0} 
                        />
                    </EffectComposer>
                    <Preload all />
                </Suspense>
            </Canvas>
        </div>
    );
};

export default Landing;
