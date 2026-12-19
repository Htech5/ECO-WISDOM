"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { memo, Suspense, useEffect } from "react";
import * as THREE from "three";
import { VillageScene } from "./VillageScene";
import { villageDpr } from "@/lib/motionResolution";
import type { VillageVisualState } from "@/lib/policies";

function VillagerAnimation({ panelOpen }: { panelOpen: boolean }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    // Villagers walk according to elapsed time. A stationary camera only needs
    // a modest refresh rate, especially behind the blurred panels.
    const fps = panelOpen ? 15 : 30;
    let timer: number | undefined;
    const syncVisibility = () => {
      window.clearInterval(timer);
      if (document.hidden) return;
      invalidate();
      timer = window.setInterval(() => invalidate(), 1000 / fps);
    };
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, [invalidate, panelOpen]);

  return null;
}

export const VillageCanvas = memo(function VillageCanvas({
  visuals,
  water,
  isNight,
  panelOpen,
}: {
  visuals: VillageVisualState;
  water: number;
  isNight: boolean;
  panelOpen: boolean;
}) {
  return (
    <div className="absolute inset-0">
      <Canvas
        frameloop="demand"
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={villageDpr}
        camera={{ position: [4, 19, 24], fov: 42 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[isNight ? "#11182f" : "#bcd7e0"]} />
        <fog attach="fog" args={[isNight ? "#11182f" : "#bcd7e0", 29, 56]} />
        <Suspense fallback={null}>
          <VillagerAnimation panelOpen={panelOpen} />
          <VillageScene visuals={visuals} water={water} isNight={isNight} />
        </Suspense>
      </Canvas>
    </div>
  );
});
