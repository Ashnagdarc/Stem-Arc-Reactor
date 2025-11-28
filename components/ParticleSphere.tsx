"use client";
import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const MIN_RADIUS = 4;
const MAX_RADIUS = 8;
const DEPTH = 2;
const NUM_POINTS = 2500;

interface GradientSphereProps {
    speed: number;
    colorLeft: string;
    colorRight: string;
    audioLevel: number;
    pulseIntensity: number;
}

const GradientSphere = ({ speed, colorLeft, colorRight, audioLevel, pulseIntensity }: GradientSphereProps) => {
    const points = useRef<THREE.Points>(null!);
    const initialPositions = useRef<Float32Array>(null!);
    const smoothedPulse = useRef(0);
    const smoothedAudio = useRef(0);

    const { positions, colors } = useMemo(() => {
        const positions = new Float32Array(NUM_POINTS * 3);
        const colors = new Float32Array(NUM_POINTS * 3);
        const cLeft = new THREE.Color(colorLeft);
        const cRight = new THREE.Color(colorRight);

        for (let i = 0; i < NUM_POINTS; i++) {
            const r = MIN_RADIUS;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

            const mixedColor = cLeft.clone().lerp(cRight, (x / r + 1) / 2);
            colors[i * 3] = mixedColor.r;
            colors[i * 3 + 1] = mixedColor.g;
            colors[i * 3 + 2] = mixedColor.b;
        }

        initialPositions.current = positions.slice();
        return { positions, colors };
    }, [colorLeft, colorRight]);

    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        if (points.current && initialPositions.current) {
            // Smooth target values (LERP for visual stability)
            smoothedPulse.current = smoothedPulse.current * 0.9 + pulseIntensity * 0.1;
            smoothedAudio.current = smoothedAudio.current * 0.85 + audioLevel * 0.15;

            // Rotation
            points.current.rotation.y = time * speed;
            points.current.rotation.z = time * (speed * 0.5);

            const positionAttr = points.current.geometry.attributes.position;
            const positions = positionAttr.array as Float32Array;

            // Precompute time factors for performance
            const tFast = time * 2.2; // base wave
            const tSlow = time * 0.5; // subtle breathing
            const audioAmp = smoothedAudio.current * 0.4; // cap influence
            const pulseAmp = smoothedPulse.current * 0.12; // base amplitude

            for (let i = 0; i < NUM_POINTS; i++) {
                const i3 = i * 3;
                const x0 = initialPositions.current[i3];
                const y0 = initialPositions.current[i3 + 1];
                const z0 = initialPositions.current[i3 + 2];

                // Layered waveforms + radial attenuation
                const radial = (Math.sqrt(x0 * x0 + y0 * y0 + z0 * z0) / MIN_RADIUS); // 1 at surface
                const wave = Math.sin(tFast + i * 0.008) * pulseAmp;
                const breathing = Math.sin(tSlow + i * 0.002) * 0.03 * smoothedPulse.current;
                const audioPulse = Math.sin(tFast * 1.5 + i * 0.015) * audioAmp;
                const composite = 1 + (wave + breathing + audioPulse) * radial;

                positions[i3] = x0 * composite;
                positions[i3 + 1] = y0 * composite;
                positions[i3 + 2] = z0 * composite;
            }

            positionAttr.needsUpdate = true;

            const material = points.current.material as THREE.PointsMaterial;
            material.opacity = 0.75 + smoothedPulse.current * 0.25 + smoothedAudio.current * 0.1;
            material.size = 0.1 + smoothedAudio.current * 0.05 + smoothedPulse.current * 0.03;
        }
    });

    return (
        <points ref={points}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
                <bufferAttribute attach="attributes-color" args={[colors, 3]} />
            </bufferGeometry>
            <pointsMaterial
                size={0.1}
                vertexColors
                transparent
                opacity={0.8}
                sizeAttenuation
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
};

interface OrbitRingProps {
    radius: number;
    color: string;
    speedX: number;
    speedY: number;
    speedZ: number;
    audioLevel: number;
}

const OrbitRing = ({ radius, color, speedX, speedY, speedZ, audioLevel }: OrbitRingProps) => {
    const ringRef = useRef<THREE.Points>(null!);
    const numParticles = 300;

    const { positions } = useMemo(() => {
        const positions = new Float32Array(numParticles * 3);
        for (let i = 0; i < numParticles; i++) {
            const angle = (i / numParticles) * Math.PI * 2;
            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = Math.sin(angle) * radius;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
        }
        return { positions };
    }, [radius]);

    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        if (ringRef.current) {
            ringRef.current.rotation.x = time * speedX * (1 + audioLevel * 0.5);
            ringRef.current.rotation.y = time * speedY * (1 + audioLevel * 0.5);
            ringRef.current.rotation.z = time * speedZ * (1 + audioLevel * 0.5);

            // Adjust opacity based on audio
            const material = ringRef.current.material as THREE.PointsMaterial;
            material.opacity = 0.6 + (audioLevel * 0.3);
        }
    });

    return (
        <points ref={ringRef}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial color={color} size={0.1} transparent opacity={0.6} sizeAttenuation blending={THREE.AdditiveBlending} />
        </points>
    );
};

interface ParticleSphereProps {
    isListening?: boolean;
    isSpeaking?: boolean;
    isThinking?: boolean;
    audioLevel?: number;
    speakingProgress?: number; // 0..1 fraction of current spoken response
}

const ParticleSphere = ({ 
    isListening = false, 
    isSpeaking = false, 
    isThinking = false, 
    audioLevel = 0,
    speakingProgress = 0
}: ParticleSphereProps) => {
    const [paused, setPaused] = useState(false);
    const [speed, setSpeed] = useState(0.1);
    const [colorLeft, setColorLeft] = useState("#6128d1");
    const [colorRight, setColorRight] = useState("#67e0f0");
    const [pulseIntensity, setPulseIntensity] = useState(0);
    const smoothedPulseRef = useRef(0); // frame-smoothing for pulse intensity
    const smoothedAudioRef = useRef(0); // frame-smoothing for audio level

    // State-based colors and effects
    useEffect(() => {
        if (isSpeaking) {
            // Speaking: Green/Cyan gradient with progress accent
            setColorLeft("#00ff88");
            setColorRight("#00ffff");
            setSpeed(0.4);
            setPulseIntensity(0.9 + speakingProgress * 0.3); // grows slightly as speech progresses
        } else if (isThinking) {
            setColorLeft("#ff8800");
            setColorRight("#ffff00");
            setSpeed(0.25);
            setPulseIntensity(0.6);
        } else if (isListening) {
            setColorLeft("#00aaff");
            setColorRight("#00ffff");
            setSpeed(0.3);
            setPulseIntensity(0.45);
        } else {
            setColorLeft("#6128d1");
            setColorRight("#67e0f0");
            setSpeed(0.1);
            setPulseIntensity(0.18);
        }
    }, [isListening, isSpeaking, isThinking, speakingProgress]);

    return (
        <div className="relative w-full h-screen flex items-center justify-center bg-black overflow-hidden">
            {/* Glassmorphic overlay */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/20 via-transparent to-black/40" />

            {/* Dark mode toggle removed as per request */}

            <Canvas camera={{ position: [0, 0, 15], fov: 45 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
                <ambientLight intensity={0.5} />
                <GradientSphere 
                    speed={paused ? 0 : speed} 
                    colorLeft={colorLeft} 
                    colorRight={colorRight}
                    audioLevel={audioLevel}
                    pulseIntensity={pulseIntensity}
                />
                {/* Orbit Rings - audio reactive */}
                <OrbitRing radius={6} color="#00ffff" speedX={0.2} speedY={0.1} speedZ={0.05} audioLevel={audioLevel} />
                <OrbitRing radius={7} color="#ff1493" speedX={0.1} speedY={0.3} speedZ={0.1} audioLevel={audioLevel} />
                <OrbitRing radius={6.5} color="#4169e1" speedX={0.3} speedY={0.1} speedZ={0.2} audioLevel={audioLevel} />
                <OrbitControls enableZoom={false} autoRotate={!paused} autoRotateSpeed={0.5} />
            </Canvas>
        </div>
    );
};

export default ParticleSphere;
