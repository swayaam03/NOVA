import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import socket from '../services/socket';
import { useAuth } from '../context/AuthContext';

const CityView = () => {
    const mountRef = useRef(null);
    const navigate = useNavigate();
    const { role, token } = useAuth(); // GET ROLE

    // Ambulance State
    const [manualRoute, setManualRoute] = useState([]);
    const [isAmbulanceMoving, setIsAmbulanceMoving] = useState(false);
    const [followCamera, setFollowCamera] = useState(false);
    const [startNode, setStartNode] = useState('A');
    const [endNode, setEndNode] = useState('P');

    // Track interpolation index in the route
    const ambulancePathIndexRef = useRef(0);

    // To store references to dynamically updated objects
    const sceneRefs = useRef({
        intersections: {}, // { A: { signalMeshes: [] } }
        roads: {}, // { 'A-B': mesh }
        ambulance: null,
        ambulanceTarget: new THREE.Vector3(0, 0, 0),
        activeRouteMeshes: [],
        cameraFollowTarget: null,
        controlsTarget: new THREE.Vector3(0, 0, 0)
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

        // Dynamic N x N Grid Coordinates Math
        const size = 4;
        const LANE_WIDTH = 2.5;
        const ROAD_WIDTH = LANE_WIDTH * 4; // 10
        const BLOCK_SIZE = 60;
        const INTERSECTION_SPACING = BLOCK_SIZE + ROAD_WIDTH; // 70

        const nodes = {};
        const connections = [];
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

        // Expose nodes to component scope for interpolation lookups
        sceneRefs.current.nodesData = nodes;

        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                const idx = r * size + c;
                const id = alphabet[idx];

                const offsetX = (c - (size - 1) / 2) * INTERSECTION_SPACING;
                const offsetZ = (r - (size - 1) / 2) * INTERSECTION_SPACING;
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

        const dashedMat = new THREE.LineDashedMaterial({
            color: '#ffffff', linewidth: 2, scale: 1, dashSize: 2, gapSize: 2, transparent: true, opacity: 0.6
        });
        const solidMat = new THREE.LineBasicMaterial({
            color: '#facc15', linewidth: 3, transparent: true, opacity: 0.8 // Yellow double lines
        });

        connections.forEach(([n1, n2]) => {
            const p1 = nodes[n1];
            const p2 = nodes[n2];

            // Subtracting ROAD_WIDTH prevents the road geometry from overlapping into the intersection patches
            const distance = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.z - p1.z, 2)) - ROAD_WIDTH;
            const centerX = (p1.x + p2.x) / 2;
            const centerZ = (p1.z + p2.z) / 2;

            const roadGeometry = new THREE.PlaneGeometry(ROAD_WIDTH, distance);
            const road = new THREE.Mesh(roadGeometry, roadMaterialNeutral.clone());

            road.position.set(centerX, 0.05, centerZ);
            road.rotation.x = -Math.PI / 2;

            const isHorizontal = p1.z === p2.z;
            if (isHorizontal) road.rotation.z = Math.PI / 2;

            // Draw Accurate Lane Markings (Y-axis points, rotated by road to lie flat)
            const linePoints = [new THREE.Vector3(0, -distance / 2, 0), new THREE.Vector3(0, distance / 2, 0)];
            const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);

            // Double Solid Center Lines
            const center1 = new THREE.Line(lineGeo, solidMat);
            center1.position.copy(road.position); center1.rotation.copy(road.rotation);
            center1.translateX(0.4);
            center1.translateZ(0.02);

            const center2 = new THREE.Line(lineGeo, solidMat);
            center2.position.copy(road.position); center2.rotation.copy(road.rotation);
            center2.translateX(-0.4);
            center2.translateZ(0.02);

            // Dashed Divider Lines
            const dash1 = new THREE.Line(lineGeo, dashedMat); dash1.computeLineDistances();
            dash1.position.copy(road.position); dash1.rotation.copy(road.rotation);
            dash1.translateX(LANE_WIDTH);
            dash1.translateZ(0.02);

            const dash2 = new THREE.Line(lineGeo, dashedMat); dash2.computeLineDistances();
            dash2.position.copy(road.position); dash2.rotation.copy(road.rotation);
            dash2.translateX(-LANE_WIDTH);
            dash2.translateZ(0.02);

            cityGroup.add(center1); cityGroup.add(center2); cityGroup.add(dash1); cityGroup.add(dash2);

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
        const armGeo = new THREE.CylinderGeometry(0.15, 0.15, ROAD_WIDTH / 1.5); // Extend over lanes dynamically
        const boxGeo = new THREE.BoxGeometry(1, 2.5, 1);
        const boxMat = new THREE.MeshStandardMaterial({ color: '#2f2f2f', roughness: 0.9 });
        const lampGeo = new THREE.SphereGeometry(0.35, 16, 16);
        const stopLineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

        Object.keys(nodes).forEach(nodeId => {
            const { x, z } = nodes[nodeId];

            // Center intersection patch exactly bounding ROAD_WIDTH
            const patch = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, ROAD_WIDTH), roadMaterialNeutral.clone());
            patch.position.set(x, 0.06, z);
            patch.rotation.x = -Math.PI / 2;
            cityGroup.add(patch);

            sceneRefs.current.intersections[nodeId] = { signalMeshes: [] }; // Array of {red, yellow, green} materials

            // 4 Signal Groups (1 struct per direction heading INTO intersection controlling 2 lanes)
            const offset = (ROAD_WIDTH / 2) + 2; // Precise user-defined offset

            // True Far-Left Corners for Left-Hand Drive
            // Traffic drives on the left half of the road. Pole sits on the far-left corner relative to the approaching traffic.
            // RotY faces parallel to the stop line instead of targeting oncoming traffic
            const poleOffsets = [
                { dir: 'S', px: -offset, pz: -offset, rotY: -Math.PI / 2 }, // South Approach (from +Z heading -Z)
                { dir: 'N', px: offset, pz: offset, rotY: Math.PI / 2 },    // North Approach (from -Z heading +Z)
                { dir: 'E', px: -offset, pz: offset, rotY: 0 },             // East Approach (from +X heading -X)
                { dir: 'W', px: offset, pz: -offset, rotY: -Math.PI }       // West Approach (from -X heading +X)
            ];

            poleOffsets.forEach(({ dir, px, pz, rotY }) => {
                const group = new THREE.Group();
                group.position.set(x + px, 0, z + pz);
                group.rotation.y = rotY;

                // Vertical Pole
                const pole = new THREE.Mesh(poleGeo, poleMat);
                pole.position.y = 2.5;
                group.add(pole);

                // Housing Box (Attached directly to the top/side of the pole)
                const box = new THREE.Mesh(boxGeo, boxMat);
                // Center the box natively on the pole's X and Z axis, pushing it slightly up
                const boxXOffset = 0;
                const boxY = 3.5;
                box.position.set(boxXOffset, boxY, 0);
                group.add(box);

                // 3 Lamps (Red, Yellow, Green vertically stacked)
                const rMat = new THREE.MeshStandardMaterial({ color: '#551111', emissive: '#ff3b30', emissiveIntensity: 0, roughness: 0.4 });
                const yMat = new THREE.MeshStandardMaterial({ color: '#555511', emissive: '#ffcc00', emissiveIntensity: 0, roughness: 0.4 });
                const gMat = new THREE.MeshStandardMaterial({ color: '#115511', emissive: '#34c759', emissiveIntensity: 0, roughness: 0.4 });

                const rLight = new THREE.Mesh(lampGeo, rMat);
                rLight.position.set(boxXOffset, boxY + 0.8, 0.55); // Front of box, top
                group.add(rLight);

                const yLight = new THREE.Mesh(lampGeo, yMat);
                yLight.position.set(boxXOffset, boxY, 0.55); // Middle
                group.add(yLight);

                const gLight = new THREE.Mesh(lampGeo, gMat);
                gLight.position.set(boxXOffset, boxY - 0.8, 0.55); // Bottom
                group.add(gLight);
                group.add(gLight);

                cityGroup.add(group);

                // Draw Stop Line
                const stopLineGeo = new THREE.PlaneGeometry(ROAD_WIDTH / 2, 0.6); // Covers ONLY the 2 inbound lanes
                const stopLine = new THREE.Mesh(stopLineGeo, stopLineMat);

                // Position stopline exactly at the intersection threshold `-ROAD_WIDTH/2` on the LEFT half of the road
                const stopThreshold = (ROAD_WIDTH / 2) + 0.3; // Slight gap before intersection box
                if (dir === 'S') { stopLine.position.set(x - (ROAD_WIDTH / 4), 0.08, z + stopThreshold); stopLine.rotation.x = -Math.PI / 2; }
                if (dir === 'N') { stopLine.position.set(x + (ROAD_WIDTH / 4), 0.08, z - stopThreshold); stopLine.rotation.x = -Math.PI / 2; }
                if (dir === 'E') { stopLine.position.set(x + stopThreshold, 0.08, z + (ROAD_WIDTH / 4)); stopLine.rotation.x = -Math.PI / 2; stopLine.rotation.z = Math.PI / 2; }
                if (dir === 'W') { stopLine.position.set(x - stopThreshold, 0.08, z - (ROAD_WIDTH / 4)); stopLine.rotation.x = -Math.PI / 2; stopLine.rotation.z = Math.PI / 2; }

                cityGroup.add(stopLine);

                sceneRefs.current.intersections[nodeId].signalMeshes.push({
                    red: rMat, yellow: yMat, green: gMat
                });
            });
        });

        // Build City Zoning & Buildings (9x9 Matrix wrapper around Grid)
        const buildingMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.1, metalness: 0.1 });
        const matrixDims = 9;

        for (let r = 0; r < matrixDims; r++) {
            for (let c = 0; c < matrixDims; c++) {
                if (r % 2 === 0 && c % 2 === 0) {
                    // It's a BUILDING BLOCK Plot
                    const px = (c - 4) * (INTERSECTION_SPACING / 2);
                    const pz = (r - 4) * (INTERSECTION_SPACING / 2);

                    // Generate a cluster of buildings inside this plot safely within BLOCK_SIZE
                    for (let i = 0; i < 4 + Math.random() * 4; i++) {
                        const w = 6 + Math.random() * 8;
                        const d = 6 + Math.random() * 8;
                        const h = 15 + Math.random() * 40; // Taller skyline

                        const bGeo = new THREE.BoxGeometry(w, h, d);
                        const bMesh = new THREE.Mesh(bGeo, buildingMat);

                        // Random offset within the plot keeping buildings out of the road padding
                        const safeMargin = (BLOCK_SIZE / 2) - Math.max(w, d) - 2;
                        const ox = (Math.random() - 0.5) * safeMargin * 2;
                        const oz = (Math.random() - 0.5) * safeMargin * 2;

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

        // Red Stripe
        const ambStripeGeo = new THREE.BoxGeometry(2.05, 0.4, 4.05);
        const ambStripeMat = new THREE.MeshStandardMaterial({ color: '#ee1111', roughness: 0.6 });
        const ambStripe = new THREE.Mesh(ambStripeGeo, ambStripeMat);
        ambStripe.position.y = 0.8;
        ambGroup.add(ambStripe); // Attach stripe

        ambGroup.add(ambBody);

        const ambLightMat = new THREE.MeshStandardMaterial({ color: '#ff0000', emissive: '#ff0000', emissiveIntensity: 2 });
        const ambLight = new THREE.Mesh(new THREE.BoxGeometry(1, 0.4, 0.8), ambLightMat);
        ambLight.position.y = 2.2;
        ambGroup.add(ambLight);

        // Dummy object for smooth rotation tracking
        sceneRefs.current.ambDummy = new THREE.Object3D();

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
                    // Poles order: North(rot 0), South(rot PI), East(rot PI/2), West(rot -PI/2)
                    // We must map the matching incoming lanes
                    const visualMapping = [
                        ix.lanes[0], // North Approaching
                        ix.lanes[2], // South Approaching
                        ix.lanes[4], // East Approaching
                        ix.lanes[6]  // West Approaching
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

            // If we are NOT manually moving the ambulance (e.g., viewing as admin/police),
            // OR if corridorState.ambulancePosition is provided (from backend), update target.
            // BUT since backend no longer auto-updates position, we only rely on socket for initial glow/visibility,
            // while position interpolation is handled directly in animate loop for the 'ambulance' role.
            if (corridorState && corridorState.corridorActive) {
                const { route, ambulancePosition } = corridorState;

                // Sync remote viewers or initialize first position
                if (ambulancePosition && nodes[ambulancePosition] && !isAmbulanceMoving) {
                    const targetNode = nodes[ambulancePosition];
                    const targetVec = new THREE.Vector3(targetNode.x, 0, targetNode.z);

                    if (!ambGroup.visible) {
                        ambGroup.position.copy(targetVec);
                        ambGroup.visible = true;
                    }
                    sceneRefs.current.ambulanceTarget.copy(targetVec);
                }

                // Highlight Route
                // First reset all previous roads
                if (sceneRefs.current.activeRouteMeshes) {
                    sceneRefs.current.activeRouteMeshes.forEach(road => {
                        road.material.emissive.setHex(0x000000);
                        road.material.color.set('#e8e8e8');
                    });
                }
                sceneRefs.current.activeRouteMeshes = [];

                // Then highlight active route segments
                if (route && route.length > 1) {
                    for (let i = 0; i < route.length - 1; i++) {
                        const segmentKey = `${route[i]}-${route[i + 1]}`;
                        const roadMesh = sceneRefs.current.roads[segmentKey];
                        if (roadMesh) {
                            roadMesh.material.color.set('#bbf7d0');
                            roadMesh.material.emissive.set('#22c55e');
                            roadMesh.material.emissiveIntensity = 0.5; // Base glow 
                            sceneRefs.current.activeRouteMeshes.push(roadMesh);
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

            // --- CUSTOM AMBULANCE INTERPOLATION (FRONTEND ONLY) ---
            if (isAmbulanceMoving && manualRoute.length > 0 && sceneRefs.current.nodesData) {
                const pIndex = ambulancePathIndexRef.current;

                // Ensure we haven't reached the end yet
                if (pIndex < manualRoute.length - 1) {
                    const nextNodeId = manualRoute[pIndex + 1];
                    const nextNode = sceneRefs.current.nodesData[nextNodeId];
                    if (nextNode) {
                        const targetVec = new THREE.Vector3(nextNode.x, 0, nextNode.z);
                        sceneRefs.current.ambulanceTarget.copy(targetVec);

                        // Check if we arrived at the next node
                        if (ambGroup.position.distanceTo(targetVec) < 0.5) {
                            ambulancePathIndexRef.current += 1; // Increment node

                            // Emit new position to backend for dynamic signal switching
                            const newCurrNode = manualRoute[ambulancePathIndexRef.current];
                            const newNextNode = manualRoute[ambulancePathIndexRef.current + 1] || null;
                            if (newNextNode) {
                                fetch('http://localhost:5000/api/ambulance/update-position', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                    body: JSON.stringify({ currentNode: newCurrNode, nextNode: newNextNode })
                                }).catch(err => console.error("Error updating position", err));
                            }
                        }
                    }
                } else if (pIndex >= manualRoute.length - 1) {
                    // Reached final destination
                    setIsAmbulanceMoving(false);
                    fetch('http://localhost:5000/api/ambulance/complete-route', {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}` }
                    }).catch(err => console.error("Error completing", err));
                }
            }

            // Smooth position lerp
            if (ambGroup.visible) {
                ambGroup.position.lerp(sceneRefs.current.ambulanceTarget, delta * 3.5);

                // Smooth rotation slerp toward target
                if (ambGroup.position.distanceTo(sceneRefs.current.ambulanceTarget) > 0.1) {
                    const dummy = sceneRefs.current.ambDummy;
                    dummy.position.copy(ambGroup.position);

                    const lookAtTarget = new THREE.Vector3().copy(sceneRefs.current.ambulanceTarget);
                    lookAtTarget.y = ambGroup.position.y;
                    dummy.lookAt(lookAtTarget);

                    // Slerp quaternion for butter-smooth cornering
                    ambGroup.quaternion.slerp(dummy.quaternion, delta * 6);
                }

                // Rapid pulse ambulance light
                ambLight.material.emissiveIntensity = 1.5 + Math.sin(Date.now() * 0.015) * 1.5;
            }

            // --- CAMERA FOLLOW LOGIC ---
            if (followCamera && ambGroup.visible) {
                // Calculate position behind and above ambulance
                const offset = new THREE.Vector3(0, 30, -40);

                // Apply ambulance rotation to offset so camera stays "behind"
                offset.applyQuaternion(ambGroup.quaternion);

                const targetCameraPos = ambGroup.position.clone().add(offset);

                // Lerp camera position
                camera.position.lerp(targetCameraPos, delta * 5);

                // Lerp controls target to ambulance
                sceneRefs.current.controlsTarget.lerp(ambGroup.position, delta * 5);
                controls.target.copy(sceneRefs.current.controlsTarget);
            } else if (!followCamera && sceneRefs.current.controlsTarget.length() > 0) {
                // Reset controls to origin slowly when toggled off
                sceneRefs.current.controlsTarget.lerp(new THREE.Vector3(0, 0, 0), delta * 2);
                controls.target.copy(sceneRefs.current.controlsTarget);
            }

            // Pulse Green Corridor roads
            if (sceneRefs.current.activeRouteMeshes && sceneRefs.current.activeRouteMeshes.length > 0) {
                const pulse = 0.5 + Math.sin(Date.now() * 0.005) * 0.3; // Soft breathable pulse
                sceneRefs.current.activeRouteMeshes.forEach(mesh => {
                    if (mesh && mesh.material) mesh.material.emissiveIntensity = pulse;
                });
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

            {/* Ambulance Controls Overlay */}
            {role === 'ambulance' && (
                <div className="absolute top-24 left-6 z-10 bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-gray-200 w-80">
                    <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                            <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3z" />
                        </svg>
                        Ambulance Command
                    </h3>

                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <select value={startNode} onChange={(e) => setStartNode(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-500 outline-none">
                                {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").slice(0, 16).map(n => <option key={`start-${n}`} value={n}>Start: {n}</option>)}
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                            <select value={endNode} onChange={(e) => setEndNode(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-500 outline-none">
                                {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").slice(0, 16).map(n => <option key={`end-${n}`} value={n}>End: {n}</option>)}
                            </select>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={async () => {
                                    try {
                                        const res = await fetch('http://localhost:5000/api/ambulance/get-route', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                            body: JSON.stringify({ startNode, endNode })
                                        });
                                        const data = await res.json();
                                        if (data.route) setManualRoute(data.route);
                                    } catch (err) { console.error(err); }
                                }}
                                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm font-semibold transition-colors"
                            >
                                Get Route
                            </button>
                            <button
                                onClick={async () => {
                                    if (manualRoute.length < 2) return alert("Get route first");
                                    setFollowCamera(true);
                                    setIsAmbulanceMoving(true);
                                    ambulancePathIndexRef.current = 0;

                                    // Start the global corridor so others see the green lights
                                    try {
                                        await fetch('http://localhost:5000/api/ambulance/start-route', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                            body: JSON.stringify({ startNode, endNode })
                                        });

                                        // Immediately broadcast first transition to light up first intersection appropriately
                                        if (manualRoute.length > 1) {
                                            await fetch('http://localhost:5000/api/ambulance/update-position', {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                                body: JSON.stringify({ currentNode: manualRoute[0], nextNode: manualRoute[1] })
                                            });
                                        }
                                    } catch (err) { console.error(err); }
                                }}
                                disabled={isAmbulanceMoving}
                                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${isAmbulanceMoving ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600 text-white'}`}
                            >
                                Start
                            </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={followCamera} onChange={(e) => setFollowCamera(e.target.checked)} className="form-checkbox text-red-500 rounded h-4 w-4" />
                                <span className="text-sm font-medium text-gray-700">Follow Camera</span>
                            </label>

                            <button
                                onClick={async () => {
                                    setIsAmbulanceMoving(false);
                                    setFollowCamera(false);
                                    try {
                                        await fetch('http://localhost:5000/api/ambulance/complete-route', {
                                            method: 'POST',
                                            headers: { 'Authorization': `Bearer ${token}` }
                                        });
                                    } catch (err) { console.error(err); }
                                }}
                                className="text-red-500 hover:text-red-700 text-sm font-bold bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-md transition-colors"
                            >
                                Stop Route
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
