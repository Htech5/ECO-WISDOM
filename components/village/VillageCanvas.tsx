"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import * as THREE from "three";
import { VillageScene } from "./VillageScene";
import type { VillageVisualState } from "@/lib/policies";

export function VillageCanvas({ visuals, water, isNight }: { visuals: VillageVisualState; water: number; isNight: boolean }) {
  return (
    <div className="absolute inset-0">
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={[1, 1.5]}
        camera={{ position: [6, 13, 26], fov: 42 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[isNight ? "#11182f" : "#bcd7e0"]} />
        <fog attach="fog" args={[isNight ? "#11182f" : "#bcd7e0", 20, 42]} />
        <Suspense fallback={null}>
          <VillageScene visuals={visuals} water={water} isNight={isNight} />
        </Suspense>
      </Canvas>
    </div>
  );
}
