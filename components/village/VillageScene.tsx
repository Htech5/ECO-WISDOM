"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  HILL_EDGE_X,
  TERRACE_COLS,
  TERRACE_STEP,
  TERRACE_WIDTH,
  ROOF_PALETTE,
  getBroadleafTreeGeometry,
  getPaddyGeometry,
  getSatoyamaHouseGeometry,
  getSubakHouseGeometry,
  getTreeGeometry,
  getVillagerGeometry,
  seededRandom,
  terraceHeight,
} from "@/lib/geometries";
import type { VillageVisualState } from "@/lib/policies";
import {
  Bridge,
  CandiBentarGate,
  GroundScatter,
  River,
  RoadNetwork,
  ToriiGate,
  VillagePlaza,
  RuralBuildings,
  StreetLamps,
} from "./Scenery";

const TREE_SLOTS = 100;
const PADDY_ROWS = 24;
const PADDY_ROW_SPACING = 1.9;
const PADDY_Z_START = -23;
const HOUSE_SCALE = 0.86;
const VILLAGER_SLOTS = 26;

function Terrain() {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(50, 48, 100, 96);
    geo.rotateX(-Math.PI / 2);
    const rand = seededRandom(7);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors: number[] = [];
    const grassLow = new THREE.Color("#6aab45");
    const grassHigh = new THREE.Color("#8fd062");
    const soil = new THREE.Color("#b89a62");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      let bump: number;
      let colorMix: THREE.Color;
      if (x < HILL_EDGE_X) {
        bump = terraceHeight(x) + (rand() - 0.5) * 0.015;
        colorMix = grassHigh.clone().lerp(soil, 0.25);
      } else {
        bump = Math.sin(x * 0.2) * 0.15 + Math.cos(z * 0.18) * 0.15 + (rand() - 0.5) * 0.06;
        const mixAmount = THREE.MathUtils.clamp((bump + 0.35) / 0.7, 0, 1);
        colorMix = grassLow.clone().lerp(grassHigh, mixAmount);
      }
      pos.setY(i, bump);
      colors.push(colorMix.r, colorMix.g, colorMix.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} metalness={0} />
    </mesh>
  );
}

function TerraceWalls() {
  const zLength = PADDY_ROWS * PADDY_ROW_SPACING + 1;
  const zCenter = PADDY_Z_START + (PADDY_ROWS * PADDY_ROW_SPACING) / 2 - PADDY_ROW_SPACING / 2;
  const walls = useMemo(
    () =>
      Array.from({ length: TERRACE_COLS - 1 }, (_, i) => {
        const col = i + 1;
        const lowerHeight = (col - 1) * TERRACE_STEP;
        const x = HILL_EDGE_X - col * TERRACE_WIDTH;
        return { x, y: lowerHeight + TERRACE_STEP / 2 };
      }),
    []
  );
  return (
    <group>
      {walls.map((w, i) => (
        <mesh key={i} position={[w.x, w.y, zCenter]} receiveShadow castShadow>
          <boxGeometry args={[0.14, TERRACE_STEP + 0.02, zLength]} />
          <meshStandardMaterial color="#9c8a6e" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function RicePaddies({ visuals, water }: { visuals: VillageVisualState; water: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => getPaddyGeometry(), []);
  const count = (TERRACE_COLS - 1) * PADDY_ROWS;

  const wetColor = useMemo(() => new THREE.Color("#3fc2dd"), []);
  const dryColor = useMemo(() => new THREE.Color("#c9a35a"), []);
  const biodiverseColor = useMemo(() => new THREE.Color("#5fc24f"), []);
  const intensiveColor = useMemo(() => new THREE.Color("#d4b83a"), []);

  const slots = useMemo(() => {
    const rand = seededRandom(13);
    const list: { x: number; z: number; y: number }[] = [];
    for (let col = 1; col < TERRACE_COLS; col++) {
      const x = HILL_EDGE_X - (col + 0.5) * TERRACE_WIDTH;
      const y = terraceHeight(x) + 0.05;
      for (let row = 0; row < PADDY_ROWS; row++) {
        const z = PADDY_Z_START + row * PADDY_ROW_SPACING + (rand() - 0.5) * 0.06;
        list.push({ x, z, y });
      }
    }
    return list;
  }, []);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    let base = dryColor;
    if (visuals.farmType === "biodiverse") base = biodiverseColor;
    else if (visuals.farmType === "intensive") base = intensiveColor;
    const waterMix = THREE.MathUtils.clamp(water / 100, 0, 1) * visuals.irrigationLevel;
    const m = new THREE.Matrix4();
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      m.makeTranslation(s.x, s.y, s.z);
      mesh.setMatrixAt(i, m);
      const color = base.clone().lerp(wetColor, waterMix);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.35} metalness={0.1} />
    </instancedMesh>
  );
}

function IrrigationChannels({ irrigationLevel }: { irrigationLevel: number }) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (!matRef.current) return;
    const t = clock.getElapsedTime();
    matRef.current.emissiveIntensity = (0.12 + Math.sin(t * 1.8) * 0.06) * irrigationLevel;
  });
  const zLength = PADDY_ROWS * PADDY_ROW_SPACING + 0.6;
  const zCenter = PADDY_Z_START + (PADDY_ROWS * PADDY_ROW_SPACING) / 2 - PADDY_ROW_SPACING / 2;
  const channels = useMemo(
    () =>
      Array.from({ length: TERRACE_COLS - 1 }, (_, i) => {
        const col = i + 1;
        const lowerHeight = (col - 1) * TERRACE_STEP;
        const boundaryX = HILL_EDGE_X - col * TERRACE_WIDTH;
        return { x: boundaryX + TERRACE_WIDTH * 0.22, y: lowerHeight + 0.03 };
      }),
    []
  );
  return (
    <group>
      {channels.map((c, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[c.x, c.y, zCenter]}>
          <planeGeometry args={[0.22, zLength]} />
          <meshStandardMaterial
            ref={i === 0 ? matRef : undefined}
            color="#4fa8c2"
            emissive="#2f8aa5"
            emissiveIntensity={0.12 * irrigationLevel}
            roughness={0.2}
            metalness={0.1}
            transparent
            opacity={0.3 + 0.5 * irrigationLevel}
          />
        </mesh>
      ))}
    </group>
  );
}

function Forest({ density }: { density: number }) {
  const coniferGeo = useMemo(() => getTreeGeometry(), []);
  const broadleafGeo = useMemo(() => getBroadleafTreeGeometry(), []);

  const { coniferSlots, broadleafSlots } = useMemo(() => {
    const rand = seededRandom(31);
    const conifer: { x: number; z: number; scale: number; rotation: number; shade: number }[] = [];
    const broadleaf: typeof conifer = [];
    for (let i = 0; i < TREE_SLOTS; i++) {
      const slot = {
        x: 3 + rand() * 19,
        z: -22 + rand() * 44,
        scale: 0.75 + rand() * 0.55,
        rotation: rand() * Math.PI * 2,
        shade: 0.88 + rand() * 0.22,
      };
      (i % 2 === 0 ? broadleaf : conifer).push(slot);
    }
    return { coniferSlots: conifer, broadleafSlots: broadleaf };
  }, []);

  return (
    <>
      <ForestGroup geometry={coniferGeo} slots={coniferSlots} density={density} />
      <ForestGroup geometry={broadleafGeo} slots={broadleafSlots} density={density} />
    </>
  );
}

function ForestGroup({
  geometry,
  slots,
  density,
}: {
  geometry: THREE.BufferGeometry;
  slots: { x: number; z: number; scale: number; rotation: number; shade: number }[];
  density: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const visibleCount = Math.round(density * slots.length);
    const m = new THREE.Matrix4();
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const globalIndex = i * 2; // approximate interleave order vs. full slot list
      if (globalIndex < visibleCount) {
        m.compose(
          new THREE.Vector3(slot.x, 0, slot.z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, slot.rotation, 0)),
          new THREE.Vector3(slot.scale, slot.scale, slot.scale)
        );
      } else {
        m.compose(new THREE.Vector3(0, -50, 0), new THREE.Quaternion(), new THREE.Vector3(0, 0, 0));
      }
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, new THREE.Color(slot.shade, slot.shade, slot.shade));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, slots.length]} castShadow>
      <meshStandardMaterial vertexColors roughness={0.85} />
    </instancedMesh>
  );
}

type HouseSlot = { x: number; z: number; rotation: number; variant: number };

/** Fills the zone with a jittered grid so houses pack edge-to-edge with no empty gaps. */
function useHouseGrid(
  seed: number,
  xRange: [number, number],
  zRange: [number, number],
  spacingX: number,
  spacingZ: number
): HouseSlot[] {
  return useMemo(() => {
    const rand = seededRandom(seed);
    const [x0, x1] = xRange;
    const [z0, z1] = zRange;
    const cols = Math.max(1, Math.round((x1 - x0) / spacingX));
    const rows = Math.max(1, Math.round((z1 - z0) / spacingZ));
    const cellW = (x1 - x0) / cols;
    const cellD = (z1 - z0) / rows;
    const slots: HouseSlot[] = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = x0 + (col + 0.5) * cellW;
        const cz = z0 + (row + 0.5) * cellD;
        slots.push({
          x: cx + (rand() - 0.5) * cellW * 0.55,
          z: cz + (rand() - 0.5) * cellD * 0.55,
          rotation: Math.round(rand() * 4) * (Math.PI / 2),
          variant: Math.floor(rand() * ROOF_PALETTE.length),
        });
      }
    }
    return slots;
  }, [seed, xRange, zRange, spacingX, spacingZ]);
}

function HouseCluster({
  geometry,
  slots,
  cohesion,
  shadeVariance,
}: {
  geometry: THREE.BufferGeometry;
  slots: HouseSlot[];
  cohesion: number;
  shadeVariance: number[];
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const bob = cohesion > 0.6 ? Math.sin(performance.now() * 0.0004 + i) * 0.015 : 0;
      m.compose(
        new THREE.Vector3(slot.x, bob, slot.z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, slot.rotation, 0)),
        new THREE.Vector3(HOUSE_SCALE, HOUSE_SCALE, HOUSE_SCALE)
      );
      mesh.setMatrixAt(i, m);
      const shade = shadeVariance[i];
      mesh.setColorAt(i, new THREE.Color(shade, shade, shade));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  if (slots.length === 0) return null;
  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, slots.length]} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.7} metalness={0.04} />
    </instancedMesh>
  );
}

function groupByVariant(slots: HouseSlot[]): HouseSlot[][] {
  const groups: HouseSlot[][] = ROOF_PALETTE.map(() => []);
  for (const slot of slots) groups[slot.variant].push(slot);
  return groups;
}

function SubakHouses({ cohesion }: { cohesion: number }) {
  const slots = useHouseGrid(51, [-6.1, -0.7], [-5.8, 17.5], 1.65, 2.05);
  const groups = useMemo(() => groupByVariant(slots), [slots]);
  const shadeSeed = useMemo(() => {
    const rand = seededRandom(151);
    return slots.map(() => 0.92 + rand() * 0.16);
  }, [slots]);

  return (
    <>
      {ROOF_PALETTE.map((roofColor, variant) => {
        const group = groups[variant];
        const geometry = getSubakHouseGeometry(roofColor);
        const shadeVariance = group.map((_, i) => shadeSeed[i % shadeSeed.length]);
        return (
          <HouseCluster
            key={roofColor}
            geometry={geometry}
            slots={group}
            cohesion={cohesion}
            shadeVariance={shadeVariance}
          />
        );
      })}
    </>
  );
}

function SatoyamaHouses({ cohesion }: { cohesion: number }) {
  const slots = useHouseGrid(61, [0.4, 11.5], [-5.5, 17.5], 1.8, 2.1);
  const groups = useMemo(() => groupByVariant(slots), [slots]);
  const shadeSeed = useMemo(() => {
    const rand = seededRandom(161);
    return slots.map(() => 0.92 + rand() * 0.16);
  }, [slots]);

  return (
    <>
      {ROOF_PALETTE.map((roofColor, variant) => {
        const group = groups[variant];
        const geometry = getSatoyamaHouseGeometry(roofColor);
        const shadeVariance = group.map((_, i) => shadeSeed[i % shadeSeed.length]);
        return (
          <HouseCluster
            key={roofColor}
            geometry={geometry}
            slots={group}
            cohesion={cohesion}
            shadeVariance={shadeVariance}
          />
        );
      })}
    </>
  );
}

function Villagers({ liveliness }: { liveliness: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => getVillagerGeometry(), []);

  const walkers = useMemo(() => {
    const rand = seededRandom(71);
    return Array.from({ length: VILLAGER_SLOTS }, () => ({
      centerX: -6 + rand() * 15,
      centerZ: 1 + rand() * 10,
      radiusX: 1.2 + rand() * 2,
      radiusZ: 1 + rand() * 1.8,
      speed: 0.25 + rand() * 0.25,
      phase: rand() * Math.PI * 2,
    }));
  }, []);

  const outfitPalette = useMemo(
    () => [
      new THREE.Color("#e8703f"),
      new THREE.Color("#4a8fe8"),
      new THREE.Color("#5fc24f"),
      new THREE.Color("#f2c23a"),
    ],
    []
  );

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();
    const visibleCount = Math.max(3, Math.round(liveliness * VILLAGER_SLOTS));
    const m = new THREE.Matrix4();
    for (let i = 0; i < walkers.length; i++) {
      const w = walkers[i];
      if (i >= visibleCount) {
        m.compose(new THREE.Vector3(0, -50, 0), new THREE.Quaternion(), new THREE.Vector3(0, 0, 0));
        mesh.setMatrixAt(i, m);
        continue;
      }
      const angle = w.phase + t * w.speed;
      const x = w.centerX + Math.cos(angle) * w.radiusX;
      const z = w.centerZ + Math.sin(angle) * w.radiusZ;
      const dx = -Math.sin(angle) * w.radiusX;
      const dz = Math.cos(angle) * w.radiusZ;
      const heading = Math.atan2(dx, dz);
      const bob = Math.abs(Math.sin(t * w.speed * 10 + i)) * 0.03;
      m.compose(
        new THREE.Vector3(x, bob, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, heading, 0)),
        new THREE.Vector3(1, 1, 1)
      );
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, outfitPalette[i % outfitPalette.length]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, VILLAGER_SLOTS]} castShadow>
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}

function CulturalMarkers({ visible }: { visible: boolean }) {
  const positions = useMemo(
    () => [
      [-3.5, 0, 6],
      [-2.5, 0, 7],
      [0.5, 0, 7.5],
      [1.5, 0, 6],
    ],
    []
  );
  if (!visible) return null;
  return (
    <group>
      {positions.map((p, i) => (
        <mesh key={i} position={[p[0], 0.35, p[2]]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 0.7, 6]} />
          <meshStandardMaterial color="#e04f4f" emissive="#e04f4f" emissiveIntensity={0.3} />
        </mesh>
      ))}
    </group>
  );
}

export function VillageScene({ visuals, water, isNight }: { visuals: VillageVisualState; water: number; isNight: boolean }) {
  return (
    <>
      <ambientLight intensity={isNight ? 0.25 : 0.85} color={isNight ? "#8094d8" : "#ffffff"} />
      <hemisphereLight args={[isNight ? "#27345c" : "#d8ecf5", "#6aab45", isNight ? 0.3 : 0.7]} />
      <directionalLight
        position={[12, 16, 8]}
        intensity={isNight ? 0.18 : 1.05}
        color={isNight ? "#9baeea" : "#fff8e8"}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <Terrain />
      <River />
      <Bridge />
      <RoadNetwork />
      <StreetLamps isNight={isNight} />
      <RuralBuildings isNight={isNight} />
      <TerraceWalls />
      <RicePaddies visuals={visuals} water={water} />
      <IrrigationChannels irrigationLevel={visuals.irrigationLevel} />
      <GroundScatter />
      <Forest density={visuals.forestDensity} />
      <VillagePlaza />
      <CandiBentarGate />
      <ToriiGate />
      <SubakHouses cohesion={visuals.cohesion} />
      <SatoyamaHouses cohesion={visuals.cohesion} />
      <Villagers liveliness={Math.max(0.3, visuals.cohesion)} />
      <CulturalMarkers visible={visuals.culturalMarkers} />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.4} scale={50} blur={2} far={10} />
      <OrbitControls
        enablePan={false}
        minDistance={10}
        maxDistance={34}
        maxPolarAngle={Math.PI / 2.3}
        target={[-6, 1, 2]}
      />
    </>
  );
}
