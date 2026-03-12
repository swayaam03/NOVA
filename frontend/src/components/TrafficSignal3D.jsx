import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import * as THREE from 'three';

const TrafficSignal3D = () => {
    const scroll = useScroll();
    const group = useRef();
    
    const redLightMat = useRef();
    const yellowLightMat = useRef();
    const greenLightMat = useRef();

    useFrame((state, delta) => {
        if (!scroll) return;

        // Note: scroll.offset ranges from 0 to 1
        // Because pages is 3.5, the offset behaves relatively over the entire height.
        // We still have 3 logical sections for lights.
        const offset = scroll.offset;
        
        let redTarget = 0.05;
        let yellowTarget = 0.05;
        let greenTarget = 0.05;

        // Tune activation thresholds
        if (offset < 0.25) { 
            redTarget = 5;
        } else if (offset >= 0.25 && offset < 0.6) {
            yellowTarget = 5;
        } else if (offset >= 0.6) {
            greenTarget = 5;
        }

        if (redLightMat.current) {
            redLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(
                redLightMat.current.emissiveIntensity, redTarget, delta * 8
            );
        }
        if (yellowLightMat.current) {
            yellowLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(
                yellowLightMat.current.emissiveIntensity, yellowTarget, delta * 8
            );
        }
        if (greenLightMat.current) {
            greenLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(
                greenLightMat.current.emissiveIntensity, greenTarget, delta * 8
            );
        }

        // Camera smoothly moves down -> Signal smoothly moves up!
        // Red is near top, Yellow is middle, Green is near bottom
        // This subtle shift keeps the active light vertically centered nicely
        const targetY = (offset * 1.5) - 0.75; 
        
        if (group.current) {
            group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, targetY, delta * 4);
        }
    });

    const boxMaterial = <meshStandardMaterial color="#000000" roughness={0.15} metalness={0.9} />;
    
    // Scale up the signal so it takes ~50-60% of screen height
    return (
        <group ref={group} position={[0, 0, 0]} scale={[0.85, 0.85, 0.85]}>
            {/* Main Body */}
            <mesh position={[0, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.6, 4.8, 1.6]} />
                {boxMaterial}
            </mesh>

            {/* Top Cap */}
            <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.8, 0.8, 0.2, 32]} />
                {boxMaterial}
            </mesh>
            
            {/* Bottom Cap */}
            <mesh position={[0, -2.4, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.8, 0.8, 0.2, 32]} />
                {boxMaterial}
            </mesh>

            {/* Lights */}
            {/* RED (Top) */}
            <group position={[0, 1.4, 0.81]}>
                <mesh position={[0, 0.2, 0.2]} rotation={[Math.PI / 8, 0, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.6, 0.6, 0.5, 32, 1, true, 0, Math.PI]} />
                    <meshStandardMaterial color="#000" roughness={0.5} side={THREE.DoubleSide} />
                </mesh>
                <mesh>
                    <cylinderGeometry args={[0.5, 0.5, 0.1, 32]} />
                    <meshStandardMaterial 
                        ref={redLightMat} 
                        color="#cc0000" 
                        emissive="#ff3b30" 
                        emissiveIntensity={5} 
                        roughness={0.1}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* YELLOW (Middle) */}
            <group position={[0, 0, 0.81]}>
                <mesh position={[0, 0.2, 0.2]} rotation={[Math.PI / 8, 0, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.6, 0.6, 0.5, 32, 1, true, 0, Math.PI]} />
                    <meshStandardMaterial color="#000" roughness={0.5} side={THREE.DoubleSide} />
                </mesh>
                <mesh>
                    <cylinderGeometry args={[0.5, 0.5, 0.1, 32]} />
                    <meshStandardMaterial 
                        ref={yellowLightMat} 
                        color="#ccaa00" 
                        emissive="#ffcc00" 
                        emissiveIntensity={0.05} 
                        roughness={0.1}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* GREEN (Bottom) */}
            <group position={[0, -1.4, 0.81]}>
                <mesh position={[0, 0.2, 0.2]} rotation={[Math.PI / 8, 0, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.6, 0.6, 0.5, 32, 1, true, 0, Math.PI]} />
                    <meshStandardMaterial color="#000" roughness={0.5} side={THREE.DoubleSide} />
                </mesh>
                <mesh>
                    <cylinderGeometry args={[0.5, 0.5, 0.1, 32]} />
                    <meshStandardMaterial 
                        ref={greenLightMat} 
                        color="#00aa00" 
                        emissive="#34c759" 
                        emissiveIntensity={0.05} 
                        roughness={0.1}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* Pole */}
            <mesh position={[0, -3.9, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.15, 0.15, 3, 32]} />
                <meshStandardMaterial color="#444" metalness={0.8} roughness={0.3} />
            </mesh>
        </group>
    );
};

export default TrafficSignal3D;
