import React, { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

const TrafficSignal3D = ({ section }) => {
    const group = useRef();
    const { camera } = useThree();
    
    const [prevSection, setPrevSection] = useState(section);
    const rotationOffset = useRef(0);

    const redLightMat = useRef();
    const yellowLightMat = useRef();
    const greenLightMat = useRef();

    useEffect(() => {
        if (section !== prevSection) {
            // Apply slight physical swing on state change
            rotationOffset.current += (section > prevSection ? 0.25 : -0.25);
            setPrevSection(section);
        }
    }, [section, prevSection]);

    useFrame((state, delta) => {
        
        let redTarget = 0.0;
        let yellowTarget = 0.0;
        let greenTarget = 0.0;

        const time = state.clock.getElapsedTime();

        if (section === 0) {
            // Add subtle pulse to red light
            redTarget = 7.0 + Math.sin(time * 4.0) * 1.5;
        }
        if (section === 1) yellowTarget = 8.0;
        if (section === 2) greenTarget = 8.0;

        const lerpFactor = delta * 5;

        if (redLightMat.current) redLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(redLightMat.current.emissiveIntensity, redTarget, lerpFactor);
        if (yellowLightMat.current) yellowLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(yellowLightMat.current.emissiveIntensity, yellowTarget, lerpFactor);
        if (greenLightMat.current) greenLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(greenLightMat.current.emissiveIntensity, greenTarget, lerpFactor);

        if (group.current) {
            rotationOffset.current = THREE.MathUtils.lerp(rotationOffset.current, 0, delta * 4.0);

            // Subtle parallax and breathing
            const idleRotY = Math.sin(time * 0.4) * 0.08 + 0.35 + rotationOffset.current;
            const idleRotX = Math.sin(time * 0.3) * 0.03;
            const idleY = Math.sin(time * 1.5) * 0.06;

            group.current.rotation.y = idleRotY;
            group.current.rotation.x = idleRotX;
            group.current.position.y = idleY;
        }

        // Slight camera shift to frame it natively based on section
        const targetCamX = -0.2 + (section - 1) * 0.15;
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, delta * 2.0);
    });

    // Premium dark glossy casing
    const boxMaterial = <meshStandardMaterial color="#020202" roughness={0.15} metalness={0.8} />;
    
    return (
        <group ref={group} position={[-3.5, 0, 0]} scale={[1.15, 1.15, 1.15]}>
            {/* Main Body */}
            <RoundedBox args={[2.0, 5.0, 1.0]} radius={0.25} smoothness={8} castShadow receiveShadow>
                {boxMaterial}
            </RoundedBox>

            {/* RED (Top) */}
            <group position={[0, 1.45, 0.5]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.65, 0.65, 0.1, 64]} />
                    <meshStandardMaterial color="#000000" roughness={0.9} />
                </mesh>
                <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.6, 0.6, 0.1, 64]} />
                    <meshStandardMaterial 
                        ref={redLightMat}
                        color="#050505" 
                        emissive="#ff1e10" 
                        emissiveIntensity={8.0} 
                        roughness={0.2}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
                {/* Radial Glow */}
                {section === 0 && (
                    <pointLight color="#ff1e10" intensity={4.0} distance={8} decay={2} position={[0, 0, 0.8]} />
                )}
            </group>

            {/* YELLOW (Middle) */}
            <group position={[0, 0, 0.5]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.65, 0.65, 0.1, 64]} />
                    <meshStandardMaterial color="#000000" roughness={0.9} />
                </mesh>
                <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.6, 0.6, 0.1, 64]} />
                    <meshStandardMaterial 
                        ref={yellowLightMat}
                        color="#050505" 
                        emissive="#ffcc00" 
                        emissiveIntensity={0.0} 
                        roughness={0.2}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* GREEN (Bottom) */}
            <group position={[0, -1.45, 0.5]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.65, 0.65, 0.1, 64]} />
                    <meshStandardMaterial color="#000000" roughness={0.9} />
                </mesh>
                <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.6, 0.6, 0.1, 64]} />
                    <meshStandardMaterial 
                        ref={greenLightMat}
                        color="#050505" 
                        emissive="#34c759" 
                        emissiveIntensity={0.0} 
                        roughness={0.2}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* Support pole */}
            <mesh position={[0, -4.0, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.15, 0.15, 3, 32]} />
                <meshStandardMaterial color="#0d0d0d" metalness={0.9} roughness={0.2} />
            </mesh>
        </group>
    );
};

export default TrafficSignal3D;
