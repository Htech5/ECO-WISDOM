"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  riceClump,
  ROOF_PALETTE,
  getBroadleafTreeGeometry,
  getBushGeometry,
  getGrassTuftGeometry,
  getRockGeometry,
  getSatoyamaHouseGeometry,
  getSubakHouseGeometry,
  getTreeGeometry,
  getVillagerGeometry,
} from "@/lib/geometries";
import { roads, village, type Prop } from "@/lib/villageLayout";
import { groundTexture, terraces, villageGround } from "@/lib/landscape";
import type { VillageVisualState } from "@/lib/policies";
import {
  Bridge,
  CandiBentarGate,
  Instances,
  RuralBuildings,
  StreetLamps,
  ToriiGate,
  VillagePlaza,
} from "./Scenery";

const homes = ROOF_PALETTE.flatMap((roof, i) =>
  [getSubakHouseGeometry, getSatoyamaHouseGeometry].map((model, j) => ({
    geometry: model(roof),
    slots: village.houses.filter((h) => h.variant === i && (h.x < 3 ? 0 : 1) === j),
  })),
);

const windows = village.houses.flatMap((h) => {
  const subak = h.x < 3;
  return (subak ? [-0.27, 0.27] : [0.2]).map((offset) => {
    const depth = subak ? 0.36 : 0.335;
    const cos = Math.cos(h.rotation),
      sin = Math.sin(h.rotation);
    return {
      x: h.x + h.scale * (offset * cos + depth * sin),
      z: h.z + h.scale * (depth * cos - offset * sin),
      y: h.scale * (subak ? 0.65 : 0.41),
      rotation: h.rotation,
      scale: h.scale,
      color: "#ffcb70",
    };
  });
});
const panes = new THREE.BoxGeometry(0.13, 0.14, 0.012);
const outfits = ["#eb5140", "#5794da", "#fcbf37", "#55beb1", "#c663ad", "#f2ede1"];
const person = new THREE.Object3D();
const position = new THREE.Vector3();
const direction = new THREE.Vector3();

function Villagers({ meeting }: { meeting: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const count = meeting ? 116 : 78;
  const colors = useMemo(() => outfits.map((c) => new THREE.Color(c)), []);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const time = clock.elapsedTime;
    mesh.current.count = count;
    for (let i = 0; i < count; i++) {
      const road = roads[i % roads.length];
      const u = ((time * (0.49 + (i % 5) * 0.067)) / road.length + i * 0.618) % 2;
      const t = u < 1 ? u : 2 - u;
      road.curve.getPointAt(t, position);
      road.curve.getTangentAt(t, direction);
      const offset = u < 1 ? 0.13 : -0.13;
      person.position.set(
        position.x + offset * direction.z,
        0.05 + Math.abs(Math.sin(time * 6 + i)) * 0.036,
        position.z - offset * direction.x,
      );
      // Divert pedestrians around the central fountain and the farmers' circle.
      const dx = person.position.x + 1,
        dz = person.position.z - 5;
      const radius = meeting ? 1.56 : 0.82;
      const along = i % roads.length === 1 ? dz : dx;
      if ((i % roads.length === 1 || i % roads.length === 7) && Math.abs(along) < radius) {
        const border = Math.sqrt(radius * radius - along * along);
        if (i % roads.length === 1) person.position.x = -1 - Math.max(border, -dx);
        else person.position.z = 5 + Math.max(border, dz);
      }
      person.rotation.y = Math.atan2(direction.x, direction.z) + (u < 1 ? 0 : Math.PI);
      person.scale.setScalar(0.92 + 0.06 * (i % 3));
      person.updateMatrix();
      mesh.current.setMatrixAt(i, person.matrix);
      mesh.current.setColorAt(i, colors[(i + Math.floor(i / 6)) % colors.length]);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[getVillagerGeometry(), undefined, 116]} castShadow frustumCulled={false}>
      <meshStandardMaterial vertexColors />
    </instancedMesh>
  );
}

function Gathering({ meeting, festival }: { meeting: boolean; festival: boolean }) {
  const group = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = (i * Math.PI) / 7;
        return {
          x: -1 + Math.sin(a) * 1.16,
          z: 5 + Math.cos(a) * 1.16,
          y: 0.06,
          rotation: a + Math.PI,
          scale: 1,
          color: outfits[i % 6],
        };
      }),
    [],
  );
  const flags = useMemo(
    () => ({
      cloth: new THREE.BoxGeometry(0.52, 0.34, 0.04).translate(0.24, 1.77, 0),
      poles: new THREE.CylinderGeometry(0.025, 0.034, 2, 5).translate(0, 1, 0),
      slots: village.lamps
        .filter((_, i) => i % 2 === 0)
        .map((p, i) => ({
          ...p,
          rotation: i * 0.8,
          scale: 1,
          color: ["#ff493e", "#fff3c5", "#ff9c36"][i % 3],
        })),
    }),
    [],
  );
  return (
    <>
      {meeting && (
        <>
          <Instances slots={group} geometry={getVillagerGeometry()} />
          <mesh position={[-1, 0.4, 5]} castShadow>
            <cylinderGeometry args={[0.74, 0.71, 0.1, 16]} />
            <meshStandardMaterial color="#995d32" />
          </mesh>
        </>
      )}
      {festival && (
        <>
          <Instances slots={flags.slots} geometry={flags.cloth} unlit />
          <Instances slots={flags.slots} geometry={flags.poles} />
          {[-1, 1].map((side) => (
            <group key={side} position={[-1 + side * 1.76, 0, 5]}>
              <mesh position={[0, 1.08, 0]}>
                <cylinderGeometry args={[0.045, 0.06, 2.16, 6]} />
                <meshStandardMaterial color="#994634" />
              </mesh>
              <mesh position={[0, 2.18, 0]}>
                <sphereGeometry args={[0.32, 10, 8]} />
                <meshStandardMaterial emissive="#ff5930" color="#ec5734" />
              </mesh>
            </group>
          ))}
        </>
      )}
    </>
  );
}

function Landscape({
  visuals,
  water,
  isNight,
}: {
  visuals: VillageVisualState;
  water: number;
  isNight: boolean;
}) {
  const fixed = useMemo(
    () => ({
      ...villageGround(),
      map: groundTexture(),
      stalk: riceClump(),
      grass: village.scatter.filter((_, i) => i % 5 !== 0),
      shrubs: village.scatter.filter((_, i) => i % 5 === 0),
    }),
    [],
  );
  const { irrigationLevel, biodiverse, intensive } = visuals;
  const plots = useMemo(
    () => terraces({ irrigationLevel, biodiverse, intensive }, water),
    [irrigationLevel, biodiverse, intensive, water],
  );
  useEffect(() => () => plots.fields.dispose(), [plots]);
  useEffect(
    () => () => {
      fixed.ground.dispose();
      fixed.map.dispose();
      fixed.stalk.dispose();
    },
    [fixed],
  );
  const trees = useMemo(() => {
    const result: Prop[][] = [[], []];
    village.trees
      .slice(0, Math.round(village.trees.length * (0.26 + 0.74 * visuals.forestDensity)))
      .forEach((p, i) => {
        result[i % 2].push({ ...p, color: ["#9ab89b", "#c9e4b2", "#ffed9c", "#afe7bc"][i % 4] });
      });
    return result;
  }, [visuals.forestDensity]);
  return (
    <>
      {[fixed.ground, plots.fields].map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry} receiveShadow castShadow>
          <meshStandardMaterial map={fixed.map} vertexColors roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <Instances slots={fixed.stones} geometry={getRockGeometry()} />
      <Instances slots={plots.grove} geometry={getTreeGeometry()} />
      <Instances slots={plots.rocks} geometry={getRockGeometry()} />
      <Instances slots={plots.rice} geometry={fixed.stalk} />
      <Instances slots={fixed.grass} geometry={getGrassTuftGeometry()} />
      <Instances slots={fixed.shrubs} geometry={getBushGeometry()} />
      <Instances slots={trees[0]} geometry={getTreeGeometry()} />
      <Instances slots={trees[1]} geometry={getBroadleafTreeGeometry()} />
      {homes.map((home, i) => (
        <Instances key={i} {...home} />
      ))}
      {isNight && <Instances geometry={panes} slots={windows} unlit />}
      <Bridge />
      <VillagePlaza />
      <CandiBentarGate />
      <ToriiGate />
      <RuralBuildings huts={plots.huts} isNight={isNight} />
      <StreetLamps isNight={isNight} />
      {visuals.intensive && plots.huts[0] && (
        <group position={[plots.huts[0].x, 0.08, plots.huts[0].z - 1.35]} rotation-y={0.32}>
          <mesh position={[0, 0.27, 0]} castShadow>
            <boxGeometry args={[0.46, 0.32, 0.94]} />
            <meshStandardMaterial color="#dd4521" />
          </mesh>
          <mesh position={[0, 0.59, -0.19]}>
            <boxGeometry args={[0.43, 0.4, 0.46]} />
            <meshStandardMaterial color="#41616b" />
          </mesh>
          <mesh position={[0, 0.82, -0.19]}>
            <boxGeometry args={[0.58, 0.08, 0.6]} />
            <meshStandardMaterial color="#ffeea2" />
          </mesh>
          {[-0.28, 0.28].flatMap((x) =>
            [-0.27, 0.32].map((z) => (
              <mesh key={x + ":" + z} position={[x, 0.13, z]} rotation-z={Math.PI / 2}>
                <cylinderGeometry args={[0.2, 0.2, 0.14, 10]} />
                <meshStandardMaterial color="#332e2e" />
              </mesh>
            )),
          )}
        </group>
      )}
      <Gathering meeting={visuals.cohesion > 0.6} festival={visuals.culturalMarkers} />
      <Villagers meeting={visuals.cohesion > 0.6} />
    </>
  );
}

export function VillageScene({
  visuals,
  water,
  isNight,
}: {
  visuals: VillageVisualState;
  water: number;
  isNight: boolean;
}) {
  return (
    <>
      <hemisphereLight
        args={[isNight ? "#869fe0" : "#fff9ed", isNight ? "#49587c" : "#c1ad84", isNight ? 0.83 : 1.65]}
      />
      <directionalLight
        position={[-11, 18, 9]}
        intensity={isNight ? 0.58 : 2.14}
        color={isNight ? "#a2bcfa" : "#ffefd5"}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.028}
        shadow-bias={-0.00015}
        shadow-camera-left={-29}
        shadow-camera-right={29}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={0.1}
        shadow-camera-far={65}
      />
      <Landscape visuals={visuals} water={water} isNight={isNight} />
      <OrbitControls
        enablePan
        minDistance={6}
        maxDistance={41}
        maxPolarAngle={Math.PI / 2.42}
        target={[-5, 0.6, 2]}
      />
    </>
  );
}
