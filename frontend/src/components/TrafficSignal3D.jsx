import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

const TrafficSignal3D = () => {
    const scroll = useScroll();
    const group = useRef();
    
    const redLightMat = useRef();
    const yellowLightMat = useRef();
    const greenLightMat = useRef();

    useFrame((state, delta) => {
        if (!scroll) return;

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
        // The scale is 1.8. Red is at y=1.8, Yellow is y=0, Green is y=-1.8.
        // We want the active light to perfectly center in the viewport vertically.
        // 1.8 * 1.8 = 3.24. So target ranges from -3.24 to 3.24.
        const targetY = (offset * 6.48) - 3.24; 
        
        if (group.current) {
            group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, targetY, delta * 5);
        }
    });

    const boxMaterial = <meshStandardMaterial color="#111111" roughness={0.15} metalness={0.9} />;
    
    // Scale up the signal so it heavily dominates the left viewport
    return (
        <group ref={group} position={[0, 0, 0]} scale={[1.8, 1.8, 1.8]}>
            {/* Main Body - sleek minimalistic rounded box */}
            <RoundedBox args={[2.4, 6.4, 0.8]} radius={0.3} smoothness={8} castShadow receiveShadow>
                {boxMaterial}
            </RoundedBox>

            {/* Lights */}
            {/* RED (Top) */}
            <group position={[0, 1.8, 0.4]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.75, 0.75, 0.1, 64]} />
                    <meshStandardMaterial 
                        ref={redLightMat} 
                        color="#cc0000" 
                        emissive="#ff3b30" 
                        emissiveIntensity={5} 
                        roughness={0.2}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* YELLOW (Middle) */}
            <group position={[0, 0, 0.4]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.75, 0.75, 0.1, 64]} />
                    <meshStandardMaterial 
                        ref={yellowLightMat} 
                        color="#ccaa00" 
                        emissive="#ffcc00" 
                        emissiveIntensity={0.05} 
                        roughness={0.2}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* GREEN (Bottom) */}
            <group position={[0, -1.8, 0.4]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.75, 0.75, 0.1, 64]} />
                    <meshStandardMaterial 
                        ref={greenLightMat} 
                        color="#00aa00" 
                        emissive="#34c759" 
                        emissiveIntensity={0.05} 
                        roughness={0.2}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* Minimal support pole */}
            <mesh position={[0, -5.2, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.2, 0.2, 4, 32]} />
                <meshStandardMaterial color="#333" metalness={0.8} roughness={0.3} />
            </mesh>
        </group>
    );
};

export default TrafficSignal3D;
