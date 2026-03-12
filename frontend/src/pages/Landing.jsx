import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ScrollControls, Scroll, Environment, Float, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import TrafficSignal3D from '../components/TrafficSignal3D';
import LandingOverlay from '../components/LandingOverlay';

const Landing = () => {
    return (
        <div className="w-full h-screen bg-black overflow-hidden m-0 p-0 font-sans">
            <Canvas shadows camera={{ position: [0, 0, 10], fov: 45 }}>
                <color attach="background" args={['#050505']} />
                <fog attach="fog" args={['#050505', 10, 25]} />
                
                {/* Cinematic Lighting */}
                <ambientLight intensity={0.2} />
                <spotLight 
                    position={[10, 10, 10]} 
                    angle={0.15} 
                    penumbra={1} 
                    intensity={2} 
                    castShadow 
                    shadow-mapSize={[1024, 1024]} 
                />
                <spotLight 
                    position={[-10, 5, 10]} 
                    angle={0.2} 
                    penumbra={1} 
                    intensity={1} 
                    color="#4a5568" 
                />

                <Suspense fallback={null}>
                    <Environment preset="night" />
                    
                    {/* Background Particles/Stars for cinematic feel */}
                    <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />

                    <ScrollControls pages={3} damping={0.2}>
                        {/* 3D Scene */}
                        <Scroll>
                            <Float 
                                speed={1.5} // Animation speed
                                rotationIntensity={0.2} // XYZ rotation intensity
                                floatIntensity={0.5} // Up/down float intensity
                            >
                                <group position={[2, 0, 0]}> {/* Shift signal to right */}
                                    <TrafficSignal3D />
                                </group>
                            </Float>
                        </Scroll>

                        {/* HTML Overlay */}
                        <Scroll html style={{ width: '100%' }}>
                            <LandingOverlay />
                        </Scroll>
                    </ScrollControls>

                    {/* Post Processing for Cinematic Glow and Bloom */}
                    <EffectComposer disableNormalPass>
                        <Bloom 
                            luminanceThreshold={1.5} // Only glow really bright things (lights)
                            mipmapBlur 
                            intensity={2.5} 
                        />
                        <Noise opacity={0.02} />
                        <Vignette eskil={false} offset={0.1} darkness={1.1} />
                    </EffectComposer>
                </Suspense>
            </Canvas>
        </div>
    );
};

export default Landing;
