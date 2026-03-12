import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import * as THREE from 'three';

const TrafficSignal3D = () => {
    const scroll = useScroll();
    const group = useRef();
    
    // Light materials refs to animate their glowing intensity
    const redLightMat = useRef();
    const yellowLightMat = useRef();
    const greenLightMat = useRef();

    useFrame((state, delta) => {
        if (!scroll) return;

        // scroll.offset goes from 0 to 1
        const r1 = scroll.range(0, 1 / 3);
        const r2 = scroll.range(1 / 3, 1 / 3);
        const r3 = scroll.range(2 / 3, 1 / 3);

        // Determine active light based on scroll sections
        // Section 1: Red (0 to 0.33)
        // Section 2: Yellow (0.33 to 0.66)
        // Section 3: Green (0.66 to 1)

        const isRed = scroll.offset < 0.33;
        const isYellow = scroll.offset >= 0.33 && scroll.offset < 0.66;
        const isGreen = scroll.offset >= 0.66;

        // Smooth transition the emissive intensity
        if (redLightMat.current) {
            redLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(
                redLightMat.current.emissiveIntensity,
                isRed ? 4 : 0.1,
                delta * 5
            );
        }
        
        if (yellowLightMat.current) {
            yellowLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(
                yellowLightMat.current.emissiveIntensity,
                isYellow ? 4 : 0.1,
                delta * 5
            );
        }

        if (greenLightMat.current) {
            greenLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(
                greenLightMat.current.emissiveIntensity,
                isGreen ? 4 : 0.1,
                delta * 5
            );
        }

        // Slight rotation or floating effect based on scroll
        if (group.current) {
            group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, scroll.offset * -2, delta * 2);
            group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, (scroll.offset - 0.5) * 0.5, delta * 2);
        }
    });

    const boxMaterial = <meshStandardMaterial color="#1a1a1a" roughness={0.2} metalness={0.8} />;
    
    return (
        <group ref={group} position={[0, 0, 0]}>
            {/* Main Body */}
            <mesh position={[0, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.5, 4.5, 1.5]} />
                {boxMaterial}
            </mesh>

            {/* Top Cap */}
            <mesh position={[0, 2.3, 0]} castShadow>
                <cylinderGeometry args={[0.75, 0.75, 0.2, 32]} />
                {boxMaterial}
            </mesh>
            
            {/* Bottom Cap */}
            <mesh position={[0, -2.3, 0]} castShadow>
                <cylinderGeometry args={[0.75, 0.75, 0.2, 32]} />
                {boxMaterial}
            </mesh>

            {/* Sun Visors & Lights */}
            {/* RED (Top) */}
            <group position={[0, 1.2, 0.76]}>
                {/* Visor */}
                <mesh position={[0, 0.2, 0.2]} rotation={[Math.PI / 8, 0, 0]}>
                    <cylinderGeometry args={[0.55, 0.55, 0.4, 32, 1, true, 0, Math.PI]} />
                    <meshStandardMaterial color="#111" roughness={0.5} side={THREE.DoubleSide} />
                </mesh>
                {/* Light */}
                <mesh>
                    <cylinderGeometry args={[0.45, 0.45, 0.1, 32]} />
                    <meshStandardMaterial 
                        ref={redLightMat} 
                        color="#ff0000" 
                        emissive="#ff0000" 
                        emissiveIntensity={4} 
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* YELLOW (Middle) */}
            <group position={[0, 0, 0.76]}>
                <mesh position={[0, 0.2, 0.2]} rotation={[Math.PI / 8, 0, 0]}>
                    <cylinderGeometry args={[0.55, 0.55, 0.4, 32, 1, true, 0, Math.PI]} />
                    <meshStandardMaterial color="#111" roughness={0.5} side={THREE.DoubleSide} />
                </mesh>
                <mesh>
                    <cylinderGeometry args={[0.45, 0.45, 0.1, 32]} />
                    <meshStandardMaterial 
                        ref={yellowLightMat} 
                        color="#ffaa00" 
                        emissive="#ffaa00" 
                        emissiveIntensity={0.1} 
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* GREEN (Bottom) */}
            <group position={[0, -1.2, 0.76]}>
                <mesh position={[0, 0.2, 0.2]} rotation={[Math.PI / 8, 0, 0]}>
                    <cylinderGeometry args={[0.55, 0.55, 0.4, 32, 1, true, 0, Math.PI]} />
                    <meshStandardMaterial color="#111" roughness={0.5} side={THREE.DoubleSide} />
                </mesh>
                <mesh>
                    <cylinderGeometry args={[0.45, 0.45, 0.1, 32]} />
                    <meshStandardMaterial 
                        ref={greenLightMat} 
                        color="#00ff00" 
                        emissive="#00ff00" 
                        emissiveIntensity={0.1} 
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* Pole */}
            <mesh position={[0, -4.5, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.3, 0.3, 5, 32]} />
                <meshStandardMaterial color="#333" metalness={0.6} roughness={0.4} />
            </mesh>
        </group>
    );
};

export default TrafficSignal3D;
