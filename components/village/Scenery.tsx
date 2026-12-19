"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { village, type Prop } from "@/lib/villageLayout";

export function Instances({
  geometry,
  slots,
  glow,
  unlit = false,
  castShadow = !unlit,
  receiveShadow = true,
  children,
}: {
  geometry: THREE.BufferGeometry;
  slots: Prop[];
  glow?: string;
  unlit?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const obj = new THREE.Object3D();
    const color = new THREE.Color();
    slots.forEach((s, i) => {
      obj.position.set(s.x, s.y ?? 0, s.z);
      obj.rotation.y = s.rotation;
      obj.scale.setScalar(s.scale);
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
      mesh.setColorAt(i, color.set(s.color ?? "#ffffff"));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [slots, geometry]);
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, undefined, slots.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      {children ?? (unlit ? (
        <meshBasicMaterial />
      ) : (
        <meshStandardMaterial
          vertexColors={!!geometry.attributes.color}
          emissive={glow}
          roughness={0.9}
          side={THREE.DoubleSide}
        />
      ))}
    </instancedMesh>
  );
}

function lightFalloff() {
  const size = 64;
  const rgba = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const r = Math.hypot((i % size) - 31.5, Math.floor(i / size) - 31.5) / 32;
    rgba.set([255, 185, 74, Math.round(176 * Math.max(0, 1 - r) ** 2)], i * 4);
  }
  const map = new THREE.DataTexture(rgba, size, size);
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function StreetLamps({ isNight }: { isNight: boolean }) {
  const lamp = useMemo(
    () => ({
      slots: village.lamps.map((p) => ({ ...p, scale: 1, rotation: 0, color: "#554332" })),
      bulbs: village.lamps.map((p) => ({ ...p, scale: 1, rotation: 0, color: "#ffdf91" })),
      pole: new THREE.CylinderGeometry(0.038, 0.067, 1.22, 7).translate(0, 0.61, 0),
      cap: new THREE.ConeGeometry(0.24, 0.19, 4).translate(0, 1.54, 0),
      light: new THREE.CylinderGeometry(0.14, 0.12, 0.27, 8).translate(0, 1.32, 0),
      pools: village.lamps.map((p) => ({ ...p, y: 0.058, scale: 1, rotation: 0 })),
      plane: new THREE.PlaneGeometry(3.9, 3.9).rotateX(-Math.PI / 2),
      map: lightFalloff(),
    }),
    [],
  );
  useEffect(() => () => lamp.map.dispose(), [lamp]);
  return (
    <>
      <Instances geometry={lamp.pole} slots={lamp.slots} />
      <Instances geometry={lamp.cap} slots={lamp.slots} />
      <Instances geometry={lamp.light} slots={lamp.bulbs} glow={isNight ? "#ffe68c" : "#000000"} />
      {isNight && (
        <Instances geometry={lamp.plane} slots={lamp.pools} unlit receiveShadow={false}>
          <meshBasicMaterial map={lamp.map} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
        </Instances>
      )}
    </>
  );
}

export function Bridge() {
  const boards = useMemo(() => ({
    geometry: new THREE.BoxGeometry(0.258, 0.038, 1.46),
    slots: Array.from({ length: 18 }, (_, i) => ({
      x: (i - 8.5) * 0.275,
      y: 0.074,
      z: 0,
      rotation: 0,
      scale: 1,
      color: i % 3 ? "#b7824f" : "#ca9559",
    })),
  }), []);
  return (
    <group position={[-9.2, 0.08, -1]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[4.98, 0.12, 1.5]} />
        <meshStandardMaterial color="#8a6a45" roughness={0.85} />
      </mesh>
      <Instances {...boards} castShadow={false}>
        <meshStandardMaterial />
      </Instances>
      {[-0.68, 0.68].map((zOff) => (
        <mesh key={zOff} position={[0, 0.3, zOff]} castShadow>
          <boxGeometry args={[4.98, 0.3, 0.06]} />
          <meshStandardMaterial color="#6b4e32" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function RuralBuildings({ huts, isNight }: { huts: Prop[]; isNight: boolean }) {
  return (
    <>
      <group position={[-0.55, 0, 8.3]} rotation-y={Math.PI}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[2.1, 1.1, 1.38]} />
          <meshStandardMaterial color="#ffe0aa" />
        </mesh>
        <mesh position={[0, 1.42, 0]} scale={[1.45, 1, 1]} rotation-y={Math.PI / 4} castShadow>
          <coneGeometry args={[1.25, 0.74, 4]} />
          <meshStandardMaterial color="#aa4731" />
        </mesh>
        {[-1, 1].flatMap((side) =>
          [-0.7, 0, 0.7].map((x) => (
            <mesh key={side + ":" + x} position={[x, 0.51, 0.7 * side]}>
              <boxGeometry args={[0.4, x === 0 ? 1 : 0.45, 0.04]} />
              <meshStandardMaterial color="#6f4a34" emissive={isNight && x !== 0 ? "#ffbd55" : "#000000"} />
            </mesh>
          )),
        )}
      </group>
      {[...huts, { x: -5.65, z: 0.45, y: 0, rotation: Math.PI, scale: 0.84 }].map((h, i) => (
        <group key={i} position={[h.x, h.y ?? 0, h.z]} rotation-y={h.rotation} scale={h.scale}>
          {[-0.46, 0.46].flatMap((x) =>
            [-0.4, 0.4].map((z) => (
              <mesh key={x + ":" + z} position={[x, 0.47, z]} castShadow>
                <boxGeometry args={[0.085, 0.94, 0.085]} />
                <meshStandardMaterial color="#71462c" />
              </mesh>
            )),
          )}
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[1.13, 0.3, 1]} />
            <meshStandardMaterial color="#bc8b54" />
          </mesh>
          <mesh position={[0, 1.19, 0]} rotation-y={Math.PI / 4} castShadow>
            <coneGeometry args={[1.13, 0.65, 4]} />
            <meshStandardMaterial color="#ba783d" />
          </mesh>
        </group>
      ))}
    </>
  );
}

export function VillagePlaza() {
  const tiles = useMemo(() => ({
    geometry: new THREE.BoxGeometry(0.32, 0.016, 0.32),
    slots: Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return {
        x: Math.sin(a) * 1.1,
        y: 0.01,
        z: Math.cos(a) * 1.1,
        rotation: a + Math.PI / 4,
        scale: 1,
        color: i % 2 ? "#698281" : "#c0824b",
      };
    }),
  }), []);
  return (
    <group position={[-1, 0.052, 5]}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[1.8, 24]} />
        <meshStandardMaterial color="#cbbfa0" roughness={0.9} />
      </mesh>
      {[0.68, 1.46, 1.7].map((r) => (
        <mesh key={r} position={[0, 0.006, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[r, r + 0.085, 32]} />
          <meshStandardMaterial color="#a55b38" />
        </mesh>
      ))}
      <Instances {...tiles} castShadow={false} receiveShadow={false}>
        <meshStandardMaterial />
      </Instances>
      <mesh position={[0, 0.13, 0]} receiveShadow>
        <cylinderGeometry args={[0.52, 0.62, 0.26, 12]} />
        <meshStandardMaterial color="#968472" />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.47, 0.47, 0.035, 16]} />
        <meshStandardMaterial color="#55cad4" />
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
    <group position={[-11.64, 0.1, -1]} rotation-y={Math.PI / 2}>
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
