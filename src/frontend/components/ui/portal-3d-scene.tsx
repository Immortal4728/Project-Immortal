"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export type PortalAccent = "indigo" | "violet" | "emerald";

const ACCENT_PALETTES: Record<
    PortalAccent,
    {
        primary: number;
        secondary: number;
        core: number;
        particleA: number;
        particleB: number;
        glowCss: string;
    }
> = {
    indigo: {
        primary: 0x818cf8,
        secondary: 0x38bdf8,
        core: 0x312e81,
        particleA: 0xa5b4fc,
        particleB: 0x7dd3fc,
        glowCss: "rgba(99, 102, 241, 0.22)",
    },
    violet: {
        primary: 0xa78bfa,
        secondary: 0xe879f9,
        core: 0x3b0764,
        particleA: 0xc4b5fd,
        particleB: 0xf0abfc,
        glowCss: "rgba(139, 92, 246, 0.22)",
    },
    emerald: {
        primary: 0x34d399,
        secondary: 0x2dd4bf,
        core: 0x064e3b,
        particleA: 0x6ee7b7,
        particleB: 0x5eead4,
        glowCss: "rgba(16, 185, 129, 0.20)",
    },
};

export function Portal3DScene({
    accent = "indigo",
    centered = false,
}: {
    accent?: PortalAccent;
    centered?: boolean;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const palette = ACCENT_PALETTES[accent];

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        let renderer: THREE.WebGLRenderer | null = null;
        let animationId = 0;

        try {
            const scene = new THREE.Scene();
            scene.fog = new THREE.FogExp2(0x05060b, 0.045);

            const camera = new THREE.PerspectiveCamera(
                48,
                window.innerWidth / window.innerHeight,
                0.1,
                100
            );
            camera.position.set(0, 0.2, 9.5);

            renderer = new THREE.WebGLRenderer({
                canvas,
                alpha: true,
                antialias: true,
                powerPreference: "high-performance",
            });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.setSize(window.innerWidth, window.innerHeight, false);

            // Lights
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
            scene.add(ambientLight);

            const keyLight = new THREE.PointLight(palette.primary, 40, 28);
            keyLight.position.set(4, 4, 5);
            scene.add(keyLight);

            const rimLight = new THREE.PointLight(palette.secondary, 32, 24);
            rimLight.position.set(-5, -3, 4);
            scene.add(rimLight);

            // Main 3D Sculpture Group
            const sculptureGroup = new THREE.Group();
            let baseY = 0.15;
            const updateGroupPosition = () => {
                const isDesktop = window.innerWidth >= 1024;
                if (centered || !isDesktop) {
                    baseY = isDesktop ? 0 : 0.65;
                    sculptureGroup.position.set(0, baseY, isDesktop ? -0.5 : -1.2);
                    sculptureGroup.scale.setScalar(isDesktop ? 0.92 : 0.78);
                } else {
                    baseY = 0.15;
                    sculptureGroup.position.set(2.35, baseY, 0);
                    sculptureGroup.scale.setScalar(1.0);
                }
            };
            updateGroupPosition();
            scene.add(sculptureGroup);

            // 1. Inner Glass Crystal Icosahedron
            const coreGeo = new THREE.IcosahedronGeometry(1.38, 1);
            const coreMat = new THREE.MeshPhysicalMaterial({
                color: palette.core,
                emissive: palette.primary,
                emissiveIntensity: 0.22,
                roughness: 0.18,
                metalness: 0.65,
                transparent: true,
                opacity: 0.72,
                flatShading: true,
            });
            const coreMesh = new THREE.Mesh(coreGeo, coreMat);
            sculptureGroup.add(coreMesh);

            // 2. Outer Geodesic Wireframe Lattice
            const wireGeo = new THREE.IcosahedronGeometry(1.62, 1);
            const wireMat = new THREE.MeshBasicMaterial({
                color: palette.primary,
                wireframe: true,
                transparent: true,
                opacity: 0.34,
            });
            const wireMesh = new THREE.Mesh(wireGeo, wireMat);
            sculptureGroup.add(wireMesh);

            // 3. Outer Micro-Faceted Shell
            const shellGeo = new THREE.OctahedronGeometry(2.02, 0);
            const shellEdges = new THREE.EdgesGeometry(shellGeo);
            const shellLineMat = new THREE.LineBasicMaterial({
                color: palette.secondary,
                transparent: true,
                opacity: 0.28,
            });
            const shellLines = new THREE.LineSegments(shellEdges, shellLineMat);
            sculptureGroup.add(shellLines);

            // 4. Orbital Ring A
            const ring1Geo = new THREE.TorusGeometry(2.35, 0.018, 16, 120);
            const ring1Mat = new THREE.MeshBasicMaterial({
                color: palette.primary,
                transparent: true,
                opacity: 0.45,
            });
            const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
            ring1Mesh.rotation.x = Math.PI * 0.38;
            ring1Mesh.rotation.y = Math.PI * 0.12;
            sculptureGroup.add(ring1Mesh);

            // 5. Orbital Ring B
            const ring2Geo = new THREE.TorusGeometry(2.85, 0.012, 16, 120);
            const ring2Mat = new THREE.MeshBasicMaterial({
                color: palette.secondary,
                transparent: true,
                opacity: 0.3,
            });
            const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
            ring2Mesh.rotation.x = -Math.PI * 0.28;
            ring2Mesh.rotation.y = -Math.PI * 0.22;
            sculptureGroup.add(ring2Mesh);

            // 6. Orbiting Satellite Nodes
            const satGroup = new THREE.Group();
            const satGeo = new THREE.SphereGeometry(0.065, 14, 14);
            const satMatA = new THREE.MeshBasicMaterial({ color: palette.particleA });
            const satMatB = new THREE.MeshBasicMaterial({ color: palette.particleB });

            const sat1 = new THREE.Mesh(satGeo, satMatA);
            sat1.position.set(2.35, 0, 0);
            satGroup.add(sat1);

            const sat2 = new THREE.Mesh(satGeo, satMatB);
            sat2.position.set(-2.35, 0, 0);
            satGroup.add(sat2);

            const sat3 = new THREE.Mesh(satGeo, satMatA);
            sat3.position.set(0, 2.85, 0);
            satGroup.add(sat3);

            sculptureGroup.add(satGroup);

            // 7. 3D Depth Particle Field
            const particleCount = 460;
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);
            const cA = new THREE.Color(palette.particleA);
            const cB = new THREE.Color(palette.particleB);

            for (let i = 0; i < particleCount; i++) {
                positions[i * 3] = (Math.random() - 0.5) * 24;
                positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
                positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;

                const mixed = Math.random() > 0.5 ? cA : cB;
                colors[i * 3] = mixed.r;
                colors[i * 3 + 1] = mixed.g;
                colors[i * 3 + 2] = mixed.b;
            }

            const particleGeo = new THREE.BufferGeometry();
            particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
            particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

            const particleMat = new THREE.PointsMaterial({
                size: 0.055,
                vertexColors: true,
                transparent: true,
                opacity: 0.65,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
            });
            const particles = new THREE.Points(particleGeo, particleMat);
            scene.add(particles);

            // Pointer Tracking for Interactive 3D Parallax
            const targetPointer = { x: 0, y: 0 };
            const smoothPointer = { x: 0, y: 0 };

            const handlePointerMove = (e: PointerEvent) => {
                targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
                targetPointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
            };
            window.addEventListener("pointermove", handlePointerMove, { passive: true });

            const handleResize = () => {
                if (!renderer) return;
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
                renderer.setSize(window.innerWidth, window.innerHeight, false);
                updateGroupPosition();
            };
            window.addEventListener("resize", handleResize);

            const clock = new THREE.Clock();

            const animate = () => {
                const t = clock.getElapsedTime();

                smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045;
                smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045;

                coreMesh.rotation.y = t * 0.28 + smoothPointer.x * 0.45;
                coreMesh.rotation.x = t * 0.16 + smoothPointer.y * 0.35;

                wireMesh.rotation.y = -t * 0.2 + smoothPointer.x * 0.55;
                wireMesh.rotation.z = t * 0.12;

                shellLines.rotation.y = t * 0.11;
                shellLines.rotation.x = -t * 0.09;

                ring1Mesh.rotation.z = t * 0.35;
                ring2Mesh.rotation.z = -t * 0.26;
                satGroup.rotation.y = t * 0.55;
                satGroup.rotation.x = Math.sin(t * 0.4) * 0.35;

                // Subtle 3D float around baseY
                sculptureGroup.position.y = baseY + Math.sin(t * 1.1) * 0.14;

                // Camera gentle parallax
                camera.position.x = smoothPointer.x * 0.42;
                camera.position.y = 0.2 + smoothPointer.y * 0.28;
                camera.lookAt(0, 0, 0);

                // Drift particle field
                particles.rotation.y = t * 0.03 + smoothPointer.x * 0.08;
                particles.rotation.x = smoothPointer.y * 0.05;

                renderer?.render(scene, camera);
                animationId = requestAnimationFrame(animate);
            };
            animate();

            return () => {
                cancelAnimationFrame(animationId);
                window.removeEventListener("pointermove", handlePointerMove);
                window.removeEventListener("resize", handleResize);

                coreGeo.dispose();
                coreMat.dispose();
                wireGeo.dispose();
                wireMat.dispose();
                shellGeo.dispose();
                shellEdges.dispose();
                shellLineMat.dispose();
                ring1Geo.dispose();
                ring1Mat.dispose();
                ring2Geo.dispose();
                ring2Mat.dispose();
                satGeo.dispose();
                satMatA.dispose();
                satMatB.dispose();
                particleGeo.dispose();
                particleMat.dispose();
                renderer?.dispose();
            };
        } catch {
            // Fallback cleanly if WebGL context is unavailable
            return;
        }
    }, [accent, centered, palette]);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden bg-[#05060b] -z-10">
            {/* Ambient Radial Portal Glow */}
            <div
                className="absolute inset-0 transition-opacity duration-700"
                style={{
                    background: `radial-gradient(ellipse 65% 55% at ${centered ? "50% 42%" : "68% 48%"}, ${palette.glowCss}, transparent 72%)`,
                }}
            />

            {/* CSS 3D Perspective Horizon Grid Floor */}
            <div
                className="absolute inset-x-0 bottom-0 h-[55vh] overflow-hidden opacity-35"
                style={{ perspective: "750px" }}
            >
                <div
                    className="w-[200%] -ml-[50%] h-[220%] origin-bottom"
                    style={{
                        transform: "rotateX(72deg)",
                        backgroundImage: `
                            linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)
                        `,
                        backgroundSize: "52px 52px",
                        maskImage: "linear-gradient(to top, rgba(0,0,0,0.9) 10%, transparent 78%)",
                        WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.9) 10%, transparent 78%)",
                    }}
                />
            </div>

            {/* Interactive Three.js 3D Canvas */}
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

            {/* Deep Obsidian Vignette for High-Contrast Typography */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_80%_at_50%_50%,transparent_25%,rgba(4,5,9,0.86)_100%)]" />
        </div>
    );
}
