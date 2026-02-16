"use client";

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Float, Stars } from '@react-three/drei';
import * as THREE from 'three';

function DataStream() {
    const count = 1000;
    const mesh = useRef<THREE.Points>(null!);

    const particles = useMemo(() => {
        const temp = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 50;
            const y = (Math.random() - 0.5) * 50;
            const z = (Math.random() - 0.5) * 50;
            temp[i * 3] = x;
            temp[i * 3 + 1] = y;
            temp[i * 3 + 2] = z;
        }
        return temp;
    }, [count]);

    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        if (mesh.current) {
            mesh.current.rotation.y = time * 0.05;
            mesh.current.rotation.z = time * 0.02;
        }
    });

    return (
        <Points ref={mesh} positions={particles} stride={3} frustumCulled={false}>
            <PointMaterial
                transparent
                color="#8b5cf6"
                size={0.15}
                sizeAttenuation={true}
                depthWrite={false}
                opacity={0.8}
                blending={THREE.AdditiveBlending}
            />
        </Points>
    );
}

function GridFloor() {
    return (
        <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -10, 0]}>
            <gridHelper args={[100, 50, 0x3b82f6, 0x1e293b]} position={[0, 0, 0]} />
        </group>
    );
}

function FloatingOrbs() {
    const group = useRef<THREE.Group>(null!);

    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        if (group.current) {
            group.current.rotation.y = -time * 0.1;
        }
    });

    return (
        <group ref={group}>
            <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
                <mesh position={[5, 2, -10]}>
                    <icosahedronGeometry args={[1, 0]} />
                    <meshStandardMaterial color="#3b82f6" wireframe transparent opacity={0.3} />
                </mesh>
            </Float>
            <Float speed={3} rotationIntensity={1} floatIntensity={0.5}>
                <mesh position={[-6, -3, -15]}>
                    <octahedronGeometry args={[1.5, 0]} />
                    <meshStandardMaterial color="#8b5cf6" wireframe transparent opacity={0.3} />
                </mesh>
            </Float>
            <Float speed={1.5} rotationIntensity={0.2} floatIntensity={2}>
                <mesh position={[0, 8, -20]}>
                    <dodecahedronGeometry args={[2, 0]} />
                    <meshStandardMaterial color="#06b6d4" wireframe transparent opacity={0.2} />
                </mesh>
            </Float>
        </group>
    )
}

function Scene() {
    useFrame(({ camera }) => {
        // Subtle camera movement
        // camera.position.y = Math.sin(Date.now() / 2000) * 0.5;
    });

    return (
        <>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} color="#3b82f6" />
            <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8b5cf6" />

            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            <DataStream />
            <GridFloor />
            <FloatingOrbs />
        </>
    );
}

export default function ThreeBackground() {
    return (
        <div className="fixed inset-0 -z-30 w-full h-full pointer-events-none opacity-60">
            <Canvas camera={{ position: [0, 0, 15], fov: 45 }} gl={{ antialias: true, alpha: true }}>
                <fog attach="fog" args={['#020617', 5, 30]} />
                <Scene />
            </Canvas>
        </div>
    );
}
