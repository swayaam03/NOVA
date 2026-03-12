import React, { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

const TrafficSignal3D = ({ section }) => {
    const group = useRef();
    const { camera } = useThree();
    
    // We keep track of previous section to trigger small rotation bounce
    const [prevSection, setPrevSection] = useState(section);
    const rotationOffset = useRef(0);

    const redLightMat = useRef();
    const yellowLightMat = useRef();
    const greenLightMat = useRef();

    useEffect(() => {
        if (section !== prevSection) {
            // Give it a little bounce/swing when changing sections (simulate physical object)
            rotationOffset.current += (section > prevSection ? 0.35 : -0.35);
            setPrevSection(section);
        }
    }, [section, prevSection]);

    useFrame((state, delta) => {
        
        // Define active lights
        let redTarget = 0.0;
        let yellowTarget = 0.0;
        let greenTarget = 0.0;

        if (section === 0) redTarget = 5.0;
        if (section === 1) yellowTarget = 5.0;
        if (section === 2) greenTarget = 5.0;

        // Smooth transition for emissive intensity over ~500ms
        const lerpFactor = delta * 4;

        if (redLightMat.current) {
            redLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(
                redLightMat.current.emissiveIntensity, redTarget, lerpFactor
            );
        }
        if (yellowLightMat.current) {
            yellowLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(
                yellowLightMat.current.emissiveIntensity, yellowTarget, lerpFactor
            );
        }
        if (greenLightMat.current) {
            greenLightMat.current.emissiveIntensity = THREE.MathUtils.lerp(
                greenLightMat.current.emissiveIntensity, greenTarget, lerpFactor
            );
        }

        if (group.current) {
            // Smoothly lerp off the bounce offset
            rotationOffset.current = THREE.MathUtils.lerp(rotationOffset.current, 0, delta * 3.5);

            // Idle animation using time
            const time = state.clock.getElapsedTime();
            const idleRotY = Math.sin(time * 0.5) * 0.05 + 0.25; // Base rotation + slight idle swing
            const idleRotX = Math.sin(time * 0.3) * 0.02; // Tiny pitch swing
            const idleY = Math.sin(time * 1.2) * 0.05; // Tiny vertical float

            group.current.rotation.y = idleRotY + rotationOffset.current;
            group.current.rotation.x = idleRotX;
            group.current.position.y = idleY;
        }

        // Slight camera motion based on section to make it feel alive
        const targetCamX = (section - 1) * -0.4;
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, delta * 2.5);
    });

    const boxMaterial = <meshStandardMaterial color="#1f2937" roughness={0.3} metalness={0.7} />;
    
    return (
        // Properly framed: scaled nicely and shifted left to make space for text
        <group ref={group} position={[-2.5, 0, 0]} scale={[1.1, 1.1, 1.1]}>
            {/* Main Body - elegant curved box */}
            <RoundedBox args={[2.0, 5.0, 1.0]} radius={0.2} smoothness={8} castShadow receiveShadow>
                {boxMaterial}
            </RoundedBox>

            {/* Lights */}
            {/* RED (Top) */}
            <group position={[0, 1.45, 0.5]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.65, 0.65, 0.1, 64]} />
                    <meshStandardMaterial color="#000000" roughness={0.8} />
                </mesh>
                <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.6, 0.6, 0.1, 64]} />
                    <meshStandardMaterial 
                        ref={redLightMat} 
                        color="#000000" 
                        emissive="#ff3b30" 
                        emissiveIntensity={0} 
                        roughness={0.1}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* YELLOW (Middle) */}
            <group position={[0, 0, 0.5]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.65, 0.65, 0.1, 64]} />
                    <meshStandardMaterial color="#000000" roughness={0.8} />
                </mesh>
                <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.6, 0.6, 0.1, 64]} />
                    <meshStandardMaterial 
                        ref={yellowLightMat} 
                        color="#000000" 
                        emissive="#ffcc00" 
                        emissiveIntensity={0} 
                        roughness={0.1}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* GREEN (Bottom) */}
            <group position={[0, -1.45, 0.5]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.65, 0.65, 0.1, 64]} />
                    <meshStandardMaterial color="#000000" roughness={0.8} />
                </mesh>
                <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.6, 0.6, 0.1, 64]} />
                    <meshStandardMaterial 
                        ref={greenLightMat} 
                        color="#000000" 
                        emissive="#34c759" 
                        emissiveIntensity={0} 
                        roughness={0.1}
                        metalness={0.1}
                        toneMapped={false} 
                    />
                </mesh>
            </group>

            {/* Minimal support pole at bottom */}
            <mesh position={[0, -4.0, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.15, 0.15, 3, 32]} />
                <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
            </mesh>
        </group>
    );
};

export default TrafficSignal3D;
