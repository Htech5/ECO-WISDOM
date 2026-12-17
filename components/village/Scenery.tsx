"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  buildPavedRoadGeometry,
  buildRibbonGeometry,
  getBushGeometry,
  getGrassTuftGeometry,
  getRockGeometry,
  seededRandom,
} from "@/lib/geometries";

const RIVER_POINTS: [number, number][] = [
  [-23, -9],
  [-16, -9.6],
  [-8, -8.6],
  [0, -9.2],
  [8, -8.3],
  [16, -9.4],
  [23, -9],
];
const RIVER_WIDTHS = [5, 5.5, 6, 5.5, 6, 5.2, 5];

export function River() {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const geometry = useMemo(() => {
    const points = RIVER_POINTS.map(([z, x]) => new THREE.Vector3(x, 0.04, z));
    return buildRibbonGeometry(points, RIVER_WIDTHS);
  }, []);

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    const t = clock.getElapsedTime();
    matRef.current.emissiveIntensity = 0.15 + Math.sin(t * 1.5) * 0.08;
  });

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        ref={matRef}
        color="#3fb8dd"
        emissive="#2a9fc4"
        emissiveIntensity={0.15}
        roughness={0.2}
        metalness={0.15}
        transparent
        opacity={0.9}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function Bridge() {
  return (
    <group position={[-8.8, 0.1, -1]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[4.6, 0.12, 1.5]} />
        <meshStandardMaterial color="#8a6a45" roughness={0.85} />
      </mesh>
      {[-0.68, 0.68].map((zOff) => (
        <mesh key={zOff} position={[0, 0.3, zOff]} castShadow>
          <boxGeometry args={[4.6, 0.3, 0.06]} />
          <meshStandardMaterial color="#6b4e32" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function PavedSegment({
  from,
  to,
  width = 1.5,
}: {
  from: [number, number];
  to: [number, number];
  width?: number;
}) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const mid: [number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const geometry = useMemo(() => buildPavedRoadGeometry(length, width), [length, width]);

  return (
    <mesh
      geometry={geometry}
      rotation-x={-Math.PI / 2}
      rotation-z={angle}
      position={[mid[0], 0.02, mid[1]]}
      receiveShadow
    >
      <meshStandardMaterial vertexColors roughness={0.9} />
    </mesh>
  );
}

export function RoadNetwork() {
  return (
    <group>
      <PavedSegment from={[-6.5, -1]} to={[-1, 6.5]} />
      <PavedSegment from={[-1, 6.5]} to={[9, -1]} />
    </group>
  );
}

export function VillagePlaza() {
  return (
    <group position={[-1, 0.02, 6.5]}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[1.8, 24]} />
        <meshStandardMaterial color="#cbbfa0" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 0.5, 8]} />
        <meshStandardMaterial color="#8a7a5a" roughness={0.8} />
      </mesh>
    </group>
  );
}

function CandiBentarTower({ mirrored }: { mirrored: boolean }) {
  const sign = mirrored ? -1 : 1;
  const tiers = [
    { w: 0.6, h: 0.3, y: 0.15 },
    { w: 0.5, h: 0.28, y: 0.44 },
    { w: 0.42, h: 0.26, y: 0.71 },
    { w: 0.34, h: 0.24, y: 0.96 },
    { w: 0.24, h: 0.3, y: 1.21 },
  ];
  return (
    <group position={[sign * 0.6, 0, 0]}>
      {tiers.map((tier, i) => (
        <mesh key={i} position={[sign * tier.w * 0.12, tier.y, 0]} castShadow>
          <boxGeometry args={[tier.w, tier.h, 0.5]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#b5693f" : "#8a5536"} roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[sign * 0.03, 1.4, 0]} castShadow>
        <coneGeometry args={[0.16, 0.18, 4]} />
        <meshStandardMaterial color="#5a4530" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function CandiBentarGate() {
  return (
    <group position={[-11.4, 0, -1]} rotation-y={Math.PI / 2}>
      <CandiBentarTower mirrored={false} />
      <CandiBentarTower mirrored />
    </group>
  );
}

export function ToriiGate() {
  return (
    <group position={[9, 0, -1]}>
      <mesh position={[0, 0.55, -0.7]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 1.1, 8]} />
        <meshStandardMaterial color="#b33a2e" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.55, 0.7]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 1.1, 8]} />
        <meshStandardMaterial color="#b33a2e" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.08, 0]} castShadow>
        <boxGeometry args={[0.1, 0.1, 1.7]} />
        <meshStandardMaterial color="#b33a2e" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.22, 0]} castShadow>
        <boxGeometry args={[0.14, 0.06, 1.95]} />
        <meshStandardMaterial color="#2a2420" roughness={0.6} />
      </mesh>
    </group>
  );
}

type Scattered = { x: number; z: number; scale: number; rotation: number };

function scatterPositions(
  count: number,
  seed: number,
  xRange: [number, number],
  zRange: [number, number],
  exclude: (x: number, z: number) => boolean
): Scattered[] {
  const rand = seededRandom(seed);
  const out: Scattered[] = [];
  let guard = 0;
  while (out.length < count && guard < count * 6) {
    guard++;
    const x = xRange[0] + rand() * (xRange[1] - xRange[0]);
    const z = zRange[0] + rand() * (zRange[1] - zRange[0]);
    if (exclude(x, z)) continue;
    out.push({ x, z, scale: 0.7 + rand() * 0.7, rotation: rand() * Math.PI * 2 });
  }
  return out;
}

function isExcluded(x: number, z: number): boolean {
  if (x > -10.8 && x < -6.3) return true; // river + bridge corridor
  const dx = x - -1;
  const dz = z - 6.5;
  if (Math.sqrt(dx * dx + dz * dz) < 2.4) return true; // plaza
  return false;
}

function ScatterGroup({
  geometry,
  count,
  seed,
  xRange,
  zRange,
  baseY = 0,
}: {
  geometry: THREE.BufferGeometry;
  count: number;
  seed: number;
  xRange: [number, number];
  zRange: [number, number];
  baseY?: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const slots = useMemo(
    () => scatterPositions(count, seed, xRange, zRange, isExcluded),
    [count, seed, xRange, zRange]
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      m.compose(
        new THREE.Vector3(s.x, baseY, s.z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.rotation, 0)),
        new THREE.Vector3(s.scale, s.scale, s.scale)
      );
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [slots, baseY]);

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, slots.length]} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.9} />
    </instancedMesh>
  );
}

export function GroundScatter() {
  const grassGeo = useMemo(() => getGrassTuftGeometry(), []);
  const rockGeo = useMemo(() => getRockGeometry(), []);
  const bushGeo = useMemo(() => getBushGeometry(), []);

  return (
    <>
      <ScatterGroup geometry={grassGeo} count={680} seed={211} xRange={[-7, 24]} zRange={[-23, 23]} />
      <ScatterGroup geometry={rockGeo} count={50} seed={221} xRange={[-7, 24]} zRange={[-23, 23]} />
      <ScatterGroup geometry={bushGeo} count={64} seed={231} xRange={[-7, 24]} zRange={[-23, 23]} />
    </>
  );
}
