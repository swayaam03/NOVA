import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import socket from '../services/socket';

const CityView = () => {
    const mountRef = useRef(null);
    const navigate = useNavigate();

    // To store references to dynamically updated objects
    const sceneRefs = useRef({
        intersections: {}, // { A: { signalMeshes: [] } }
        roads: {}, // { 'A-B': mesh }
        ambulance: null,
        ambulanceTarget: new THREE.Vector3(0, 0, 0),
    });

    useEffect(() => {
        const currentMount = mountRef.current;
        if (!currentMount) return;

        // 1. Scene Setup
        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#f5f5f5');
        scene.fog = new THREE.Fog('#f5f5f5', 50, 150);

        // 2. Camera
        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(0, 80, 80);

        // 3. Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);

        // 4. Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.maxDistance = 150;
        controls.maxPolarAngle = Math.PI / 2 - 0.05; // Prevent going below ground

        // 5. Lighting
        const hemiLight = new THREE.HemisphereLight('#ffffff', '#ffffff', 0.6);
        hemiLight.position.set(0, 50, 0);
        scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight('#ffffff', 0.5);
        dirLight.position.set(-20, 50, 20);
        dirLight.castShadow = true;
        scene.add(dirLight);

        // Dynamic N x N Grid Coordinates
        const size = 4;
        const spacing = 30;
        const nodes = {};
        const connections = [];
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                const idx = r * size + c;
                const id = alphabet[idx];

                const offsetX = (c - (size - 1) / 2) * spacing;
                const offsetZ = (r - (size - 1) / 2) * spacing;
                nodes[id] = { x: offsetX, z: offsetZ };

                if (c < size - 1) connections.push([id, alphabet[r * size + (c + 1)]]);
                if (r < size - 1) connections.push([id, alphabet[(r + 1) * size + c]]);
            }
        }

        // Group to hold city
        const cityGroup = new THREE.Group();
        scene.add(cityGroup);

        // Build Roads
        const roadMaterialNeutral = new THREE.MeshStandardMaterial({ color: '#e8e8e8', roughness: 0.8 });

        connections.forEach(([n1, n2]) => {
            const p1 = nodes[n1];
            const p2 = nodes[n2];
            const distance = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.z - p1.z, 2));
            const centerX = (p1.x + p2.x) / 2;
            const centerZ = (p1.z + p2.z) / 2;

            const roadGeometry = new THREE.PlaneGeometry(16, distance);
            const road = new THREE.Mesh(roadGeometry, roadMaterialNeutral.clone());

            road.position.set(centerX, 0.05, centerZ);
            road.rotation.x = -Math.PI / 2;
            if (p1.z === p2.z) {
                road.rotation.z = Math.PI / 2; // Horizontal
            }

            // Central divider (Dashed Line)
            const dashedMat = new THREE.LineDashedMaterial({
                color: '#ffffff',
                linewidth: 2,
                scale: 1,
                dashSize: 2,
                gapSize: 2,
                transparent: true,
                opacity: 0.6
            });
            const linePoints = [];
            linePoints.push(new THREE.Vector3(0, 0, -distance / 2));
            linePoints.push(new THREE.Vector3(0, 0, distance / 2));
            const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
            const divider = new THREE.Line(lineGeo, dashedMat);
            divider.computeLineDistances();

            divider.position.copy(road.position);
            divider.rotation.copy(road.rotation);
            divider.position.y += 0.02; // Slightly above road

            cityGroup.add(divider);

            // Store reference for corridor highlighting
            sceneRefs.current.roads[`${n1}-${n2}`] = road;
            sceneRefs.current.roads[`${n2}-${n1}`] = road; // bi-directional lookup

            cityGroup.add(road);
        });

        // Ground Plane (Grass/Base)
        const groundGeo = new THREE.PlaneGeometry(250, 250);
        const groundMat = new THREE.MeshStandardMaterial({ color: '#fcfcfc', roughness: 1 });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        cityGroup.add(ground);

        // Build Intersections, Markings, & Custom Signals
        const poleGeo = new THREE.CylinderGeometry(0.3, 0.3, 5); // Thicker pole
        const poleMat = new THREE.MeshStandardMaterial({ color: '#d8d8d8' });
        const armGeo = new THREE.CylinderGeometry(0.15, 0.15, 6); // Longer arm over 2 lanes
        const boxGeo = new THREE.BoxGeometry(1, 2.5, 1);
        const boxMat = new THREE.MeshStandardMaterial({ color: '#2f2f2f', roughness: 0.9 });
        const lampGeo = new THREE.SphereGeometry(0.35, 16, 16);
        const stopLineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

        Object.keys(nodes).forEach(nodeId => {
            const { x, z } = nodes[nodeId];

            // Center intersection patch
            const patch = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), roadMaterialNeutral.clone());
            patch.position.set(x, 0.06, z);
            patch.rotation.x = -Math.PI / 2;
            cityGroup.add(patch);

            sceneRefs.current.intersections[nodeId] = { signalMeshes: [] }; // Array of {red, yellow, green} materials

            // 4 Signal Groups (1 struct per direction heading INTO intersection controlling 2 lanes)
            const poleOffsets = [
                { px: 8.5, pz: -8.5, rotY: 0 }, // North Approach
                { px: -8.5, pz: 8.5, rotY: Math.PI }, // South Approach
                { px: 8.5, pz: 8.5, rotY: Math.PI / 2 }, // East Approach
                { px: -8.5, pz: -8.5, rotY: -Math.PI / 2 } // West Approach
            ];

            poleOffsets.forEach(({ px, pz, rotY }) => {
                const group = new THREE.Group();
                group.position.set(x + px, 0, z + pz);
                group.rotation.y = rotY;

                // Vertical Pole
                const pole = new THREE.Mesh(poleGeo, poleMat);
                pole.position.y = 2.5;
                group.add(pole);

                // Horizontal Arm (extending over both lanes)
                const arm = new THREE.Mesh(armGeo, poleMat);
                arm.position.set(-3, 4.8, 0);
                arm.rotation.z = Math.PI / 2;
                group.add(arm);

                // Housing Box
                const box = new THREE.Mesh(boxGeo, boxMat);
                box.position.set(-4, 4.8, 0); // Positioned halfway out the arm over the lanes
                group.add(box);

                // 3 Lamps (Red, Yellow, Green vertically stacked)
                const rMat = new THREE.MeshStandardMaterial({ color: '#551111', emissive: '#ff3b30', emissiveIntensity: 0, roughness: 0.4 });
                const yMat = new THREE.MeshStandardMaterial({ color: '#555511', emissive: '#ffcc00', emissiveIntensity: 0, roughness: 0.4 });
                const gMat = new THREE.MeshStandardMaterial({ color: '#115511', emissive: '#34c759', emissiveIntensity: 0, roughness: 0.4 });

                const rLight = new THREE.Mesh(lampGeo, rMat);
                rLight.position.set(-4, 5.6, 0.55); // Front of box
                group.add(rLight);

                const yLight = new THREE.Mesh(lampGeo, yMat);
                yLight.position.set(-4, 4.8, 0.55);
                group.add(yLight);

                const gLight = new THREE.Mesh(lampGeo, gMat);
                gLight.position.set(-4, 4.0, 0.55);
                group.add(gLight);

                cityGroup.add(group);

                // Draw Stop Line
                const stopLineGeo = new THREE.PlaneGeometry(8, 0.5);
                const stopLine = new THREE.Mesh(stopLineGeo, stopLineMat);
                stopLine.position.set(x + px - 4, 0.08, z + pz + 0.5);

                // Adjusting Stop line local projection based on heading
                if (rotY === 0) { stopLine.position.set(x + 4, 0.08, z - 8); stopLine.rotation.x = -Math.PI / 2; }
                if (rotY === Math.PI) { stopLine.position.set(x - 4, 0.08, z + 8); stopLine.rotation.x = -Math.PI / 2; }
                if (rotY === Math.PI / 2) { stopLine.position.set(x + 8, 0.08, z + 4); stopLine.rotation.x = -Math.PI / 2; stopLine.rotation.z = Math.PI / 2; }
                if (rotY === -Math.PI / 2) { stopLine.position.set(x - 8, 0.08, z - 4); stopLine.rotation.x = -Math.PI / 2; stopLine.rotation.z = Math.PI / 2; }

                cityGroup.add(stopLine);

                sceneRefs.current.intersections[nodeId].signalMeshes.push({
                    red: rMat, yellow: yMat, green: gMat
                });
            });
        });

        // Build City Zoning & Buildings (9x9 Matrix for 4x4 Intersections)
        // Even indices (0,2,4,6,8) are Building Blocks.
        // Odd indices (1,3,5,7) are Intersections.
        const buildingMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.1, metalness: 0.1 });
        const matrixDims = 9;
        const cellSize = 15;

        for (let r = 0; r < matrixDims; r++) {
            for (let c = 0; c < matrixDims; c++) {
                if (r % 2 === 0 && c % 2 === 0) {
                    // It's a BUILDING BLOCK Plot
                    const px = (c - 4) * cellSize;
                    const pz = (r - 4) * cellSize;

                    // Generate a cluster of buildings inside this plot
                    for (let i = 0; i < 3 + Math.random() * 2; i++) {
                        const w = 3 + Math.random() * 5;
                        const d = 3 + Math.random() * 5;
                        const h = 8 + Math.random() * 25;

                        const bGeo = new THREE.BoxGeometry(w, h, d);
                        const bMesh = new THREE.Mesh(bGeo, buildingMat);

                        // Random offset within the plot (padding ensures no road overlap)
                        const maxOff = 3;
                        const ox = (Math.random() - 0.5) * maxOff * 2;
                        const oz = (Math.random() - 0.5) * maxOff * 2;

                        bMesh.position.set(px + ox, h / 2, pz + oz);
                        cityGroup.add(bMesh);
                    }
                }
            }
        }

        // Ambulance Mesh
        const ambGroup = new THREE.Group();
        const ambBody = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 4), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
        ambBody.position.y = 1;
        ambGroup.add(ambBody);

        const ambLightMat = new THREE.MeshStandardMaterial({ color: '#ff0000', emissive: '#ff0000', emissiveIntensity: 2 });
        const ambLight = new THREE.Mesh(new THREE.BoxGeometry(1, 0.4, 0.8), ambLightMat);
        ambLight.position.y = 2.2;
        ambGroup.add(ambLight);

        // Hide initially until active position is known
        ambGroup.visible = false;
        scene.add(ambGroup);
        sceneRefs.current.ambulance = ambGroup;

        // Window Resize Handler
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener('resize', handleResize);

        // Socket Listener
        socket.on('cityUpdate', (data) => {
            const { intersections: backendIntersections, corridorState } = data;

            // 1. Update Signals (Map first 4 array states to 4 poles reducing UI noise)
            backendIntersections.forEach(ix => {
                const signalMats = sceneRefs.current.intersections[ix.id]?.signalMeshes;
                if (signalMats && ix.lanes) {

                    // Condensing 8 back-end lanes visually to the 4 Directional Poles
                    const visualMapping = [
                        ix.lanes[0], // North
                        ix.lanes[2], // South
                        ix.lanes[4], // East
                        ix.lanes[6]  // West
                    ];

                    visualMapping.forEach((laneState, idx) => {
                        const lampGroup = signalMats[idx];
                        if (lampGroup && laneState) {
                            // Reset all to off
                            lampGroup.red.emissiveIntensity = 0;
                            lampGroup.yellow.emissiveIntensity = 0;
                            lampGroup.green.emissiveIntensity = 0;

                            // Turn active lamp on (soft glow)
                            if (laneState.signal === 'red') lampGroup.red.emissiveIntensity = 1.0;
                            else if (laneState.signal === 'yellow') lampGroup.yellow.emissiveIntensity = 1.0;
                            else if (laneState.signal === 'green') lampGroup.green.emissiveIntensity = 1.0;
                        }
                    });
                }
            });

            // 2. Ambulance Position & Corridor
            if (corridorState && corridorState.corridorActive) {
                const { route, ambulancePosition } = corridorState;

                if (ambulancePosition && nodes[ambulancePosition]) {
                    const targetNode = nodes[ambulancePosition];
                    const targetVec = new THREE.Vector3(targetNode.x, 0, targetNode.z);

                    if (!ambGroup.visible) {
                        ambGroup.position.copy(targetVec);
                        ambGroup.visible = true;
                    }
                    sceneRefs.current.ambulanceTarget.copy(targetVec);
                }

                // Highlight Route
                // First reset all roads
                Object.values(sceneRefs.current.roads).forEach(road => {
                    road.material.emissive.setHex(0x000000);
                    road.material.color.set('#e8e8e8');
                });

                // Then highlight active route segments
                if (route && route.length > 1) {
                    for (let i = 0; i < route.length - 1; i++) {
                        const segmentKey = `${route[i]}-${route[i + 1]}`;
                        const roadMesh = sceneRefs.current.roads[segmentKey];
                        if (roadMesh) {
                            roadMesh.material.color.set('#bbf7d0');
                            roadMesh.material.emissive.set('#22c55e');
                            roadMesh.material.emissiveIntensity = 0.5;
                        }
                    }
                }

            } else {
                ambGroup.visible = false;
                // Reset roads
                Object.values(sceneRefs.current.roads).forEach(road => {
                    road.material.emissive.setHex(0x000000);
                    road.material.color.set('#e8e8e8');
                });
            }
        });

        // Animation Loop
        let animationFrameId;
        const clock = new THREE.Clock();

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const delta = clock.getDelta();

            controls.update();

            // Interpolate Ambulance Position
            if (ambGroup.visible) {
                ambGroup.position.lerp(sceneRefs.current.ambulanceTarget, delta * 3);

                // Point ambulance towards target
                if (ambGroup.position.distanceTo(sceneRefs.current.ambulanceTarget) > 0.1) {
                    const lookAtTarget = new THREE.Vector3().copy(sceneRefs.current.ambulanceTarget);
                    lookAtTarget.y = ambGroup.position.y;
                    ambGroup.lookAt(lookAtTarget);
                }

                // Pulse ambulance light
                ambLight.material.emissiveIntensity = 1 + Math.sin(Date.now() * 0.01) * 1;
            }

            renderer.render(scene, camera);
        };

        animate();

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
            socket.off('cityUpdate');
            cancelAnimationFrame(animationFrameId);
            if (currentMount.contains(renderer.domElement)) {
                currentMount.removeChild(renderer.domElement);
            }
            renderer.dispose();
            scene.clear();
        };
    }, []);

    return (
        <div className="relative w-screen h-screen overflow-hidden bg-[#f5f5f5]">
            <div ref={mountRef} className="absolute inset-0 z-0" />

            {/* UI Overlay */}
            <div className="absolute top-6 left-6 z-10 flex items-center gap-4">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="bg-white/90 backdrop-blur-md hover:bg-white text-gray-800 px-5 py-2.5 rounded-full shadow-lg font-bold text-sm tracking-wide transition-all border border-gray-200 flex items-center gap-2"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Exit 3D View
                </button>
                <div className="bg-white/90 backdrop-blur-md px-5 py-2.5 rounded-full shadow-lg border border-gray-200">
                    <span className="font-black text-gray-900 tracking-tight">NOVA</span>
                </div>
            </div>

            <div className="absolute bottom-6 left-6 z-10 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg border border-gray-200 pointer-events-none text-xs text-gray-500 font-medium space-y-2">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#00ff00]"></div> Active Signal</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#ff0000]"></div> Wait Signal</div>
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-100"><div className="w-3 h-3 bg-[#bbf7d0] border border-[#22c55e]"></div> Green Corridor Route</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-600 animate-pulse"></div> Tracking Ambulance</div>
            </div>
        </div>
    );
};

export default CityView;
