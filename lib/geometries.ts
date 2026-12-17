import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

let conifertreeGeometry: THREE.BufferGeometry | null = null;
let broadleafTreeGeometry: THREE.BufferGeometry | null = null;
const subakHouseGeometries = new Map<string, THREE.BufferGeometry>();
const satoyamaHouseGeometries = new Map<string, THREE.BufferGeometry>();
let paddyGeometry: THREE.BufferGeometry | null = null;
let villagerGeometry: THREE.BufferGeometry | null = null;
let rockGeometry: THREE.BufferGeometry | null = null;
let bushGeometry: THREE.BufferGeometry | null = null;
let grassTuftGeometry: THREE.BufferGeometry | null = null;

export const ROOF_PALETTE = ["#e04f4f", "#3f7fd4", "#f2b23a"];

function paint(geo: THREE.BufferGeometry, hex: string): THREE.BufferGeometry {
  const color = new THREE.Color(hex);
  const count = geo.attributes.position.count;
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    arr[i * 3] = color.r;
    arr[i * 3 + 1] = color.g;
    arr[i * 3 + 2] = color.b;
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(arr, 3));
  return geo;
}

function piece(geo: THREE.BufferGeometry, hex: string): THREE.BufferGeometry {
  const nonIndexed = geo.index ? geo.toNonIndexed() : geo;
  return paint(nonIndexed, hex);
}

/** Chunky rounded box for a soft, toy-like silhouette. */
function roundedBox(width: number, height: number, depth: number, radius = 0.05): THREE.BufferGeometry {
  return new RoundedBoxGeometry(width, height, depth, 2, Math.min(radius, height / 2.2));
}

/** Single sloped roof slab running from an eave point up to the ridge (x=0). */
function roofSlab(eaveX: number, rise: number, depth: number, thickness: number): THREE.BufferGeometry {
  const dir = new THREE.Vector3(-eaveX, rise, 0);
  const length = dir.length();
  dir.normalize();
  const geo = new THREE.BoxGeometry(length, thickness, depth);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
  geo.applyQuaternion(quat);
  geo.translate(eaveX / 2, rise / 2, 0);
  return geo;
}

// --- Subak hillside terracing: shared math so terrain, paddies and walls agree. ---
export const HILL_EDGE_X = -8; // east edge of the terraced hill, elevation 0 here
export const HILL_FAR_X = -22.5; // western crest
export const TERRACE_WIDTH = 1.85;
export const TERRACE_STEP = 0.34;
export const TERRACE_COLS = Math.round((HILL_EDGE_X - HILL_FAR_X) / TERRACE_WIDTH);

export function terraceColumnIndex(x: number): number {
  if (x >= HILL_EDGE_X) return 0;
  return Math.min(TERRACE_COLS - 1, Math.floor((HILL_EDGE_X - x) / TERRACE_WIDTH));
}

export function terraceHeight(x: number): number {
  return terraceColumnIndex(x) * TERRACE_STEP;
}

export function getTreeGeometry(): THREE.BufferGeometry {
  if (conifertreeGeometry) return conifertreeGeometry;
  const trunk = new THREE.CylinderGeometry(0.08, 0.12, 0.6, 7);
  trunk.translate(0, 0.3, 0);
  const foliageBottom = new THREE.ConeGeometry(0.55, 0.8, 9);
  foliageBottom.translate(0, 0.9, 0);
  const foliageMid = new THREE.ConeGeometry(0.44, 0.6, 9);
  foliageMid.translate(0, 1.3, 0);
  const foliageTop = new THREE.ConeGeometry(0.3, 0.55, 9);
  foliageTop.translate(0, 1.72, 0);
  conifertreeGeometry = mergeGeometries(
    [
      piece(trunk, "#8a5a3a"),
      piece(foliageBottom, "#3f9e4a"),
      piece(foliageMid, "#4cb155"),
      piece(foliageTop, "#5fc463"),
    ],
    false
  );
  return conifertreeGeometry;
}

/** Deciduous broadleaf tree: trunk with a cluster of overlapping rounded canopy blobs. */
export function getBroadleafTreeGeometry(): THREE.BufferGeometry {
  if (broadleafTreeGeometry) return broadleafTreeGeometry;
  const trunk = new THREE.CylinderGeometry(0.09, 0.13, 0.65, 7);
  trunk.translate(0, 0.325, 0);

  const blobOffsets: [number, number, number, number][] = [
    [0, 1.15, 0, 0.5],
    [0.3, 1.0, 0.1, 0.36],
    [-0.28, 1.02, -0.12, 0.38],
    [0.08, 1.35, -0.22, 0.34],
    [-0.1, 1.32, 0.25, 0.32],
  ];
  const canopyShades = ["#55b454", "#63c75f", "#49a24a", "#6fd468", "#4aa84c"];
  const blobs = blobOffsets.map(([x, y, z, r], i) => {
    const g = new THREE.IcosahedronGeometry(r, 1);
    g.translate(x, y, z);
    return piece(g, canopyShades[i % canopyShades.length]);
  });

  broadleafTreeGeometry = mergeGeometries([piece(trunk, "#8a5a3a"), ...blobs], false);
  return broadleafTreeGeometry;
}

/** Balinese-inspired stilted pavilion house: toy-bright walls, chunky rounded forms, candy roof. */
export function getSubakHouseGeometry(roofColor: string = ROOF_PALETTE[0]): THREE.BufferGeometry {
  const cached = subakHouseGeometries.get(roofColor);
  if (cached) return cached;

  const platform = roundedBox(1.0, 0.12, 0.82, 0.04);
  platform.translate(0, 0.35, 0);

  const pillarGeo = () => new THREE.CylinderGeometry(0.045, 0.055, 0.34, 8);
  const pillarOffsets: [number, number][] = [
    [0.42, 0.32],
    [0.42, -0.32],
    [-0.42, 0.32],
    [-0.42, -0.32],
  ];
  const pillars = pillarOffsets.map(([x, z]) => {
    const g = pillarGeo();
    g.translate(x, 0.17, z);
    return g;
  });

  const steps = roundedBox(0.32, 0.08, 0.24, 0.03);
  steps.translate(0, 0.21, 0.5);

  const walls = roundedBox(0.86, 0.44, 0.68, 0.06);
  walls.translate(0, 0.4 + 0.22, 0);

  const doorTrim = new THREE.BoxGeometry(0.17, 0.3, 0.02);
  doorTrim.translate(0, 0.4 + 0.15, 0.345);

  const windowA = new THREE.BoxGeometry(0.13, 0.15, 0.02);
  windowA.translate(0.27, 0.4 + 0.25, 0.345);
  const windowB = new THREE.BoxGeometry(0.13, 0.15, 0.02);
  windowB.translate(-0.27, 0.4 + 0.25, 0.345);

  const wallTop = 0.4 + 0.44;
  const roofLeft = roofSlab(-0.6, 0.48, 1.0, 0.1);
  roofLeft.translate(0, wallTop, 0);
  const roofRight = roofSlab(0.6, 0.48, 1.0, 0.1);
  roofRight.translate(0, wallTop, 0);

  const ridge = new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8);
  ridge.rotateX(Math.PI / 2);
  ridge.translate(0, wallTop + 0.48, 0);

  const finial = new THREE.SphereGeometry(0.08, 10, 8);
  finial.translate(0, wallTop + 0.48 + 0.09, 0);

  const lantern = roundedBox(0.1, 0.12, 0.1, 0.02);
  lantern.translate(0.55, 0.5, 0.4);

  const geometry = mergeGeometries(
    [
      piece(platform, "#d9c9a0"),
      ...pillars.map((g) => piece(g, "#8a5a3a")),
      piece(steps, "#c9b588"),
      piece(walls, "#f0954f"),
      piece(doorTrim, "#5a3a22"),
      piece(windowA, "#6fd4e8"),
      piece(windowB, "#6fd4e8"),
      piece(roofLeft, roofColor),
      piece(roofRight, roofColor),
      piece(ridge, roofColor),
      piece(finial, "#ffd35c"),
      piece(lantern, "#ffd35c"),
    ],
    false
  );
  subakHouseGeometries.set(roofColor, geometry);
  return geometry;
}

/** Satoyama-inspired farmhouse: cream walls, timber cross-beams, chunky candy-colored roof. */
export function getSatoyamaHouseGeometry(roofColor: string = ROOF_PALETTE[1]): THREE.BufferGeometry {
  const cached = satoyamaHouseGeometries.get(roofColor);
  if (cached) return cached;

  const base = roundedBox(0.95, 0.16, 0.76, 0.04);
  base.translate(0, 0.08, 0);

  const walls = roundedBox(0.8, 0.46, 0.62, 0.06);
  walls.translate(0, 0.16 + 0.23, 0);

  const beamA = new THREE.BoxGeometry(0.56, 0.05, 0.03);
  beamA.rotateZ(0.55);
  beamA.translate(0, 0.16 + 0.23, 0.315);
  const beamB = new THREE.BoxGeometry(0.56, 0.05, 0.03);
  beamB.rotateZ(-0.55);
  beamB.translate(0, 0.16 + 0.23, 0.315);
  const beamMid = new THREE.BoxGeometry(0.8, 0.045, 0.03);
  beamMid.translate(0, 0.16 + 0.42, 0.315);
  const beamSill = new THREE.BoxGeometry(0.8, 0.045, 0.03);
  beamSill.translate(0, 0.16 + 0.08, 0.315);

  const windowGlass = new THREE.BoxGeometry(0.14, 0.14, 0.02);
  windowGlass.translate(0.2, 0.16 + 0.25, 0.32);

  const wallTop = 0.16 + 0.46;
  const roofLeft = roofSlab(-0.54, 0.7, 0.84, 0.1);
  roofLeft.translate(0, wallTop, 0);
  const roofRight = roofSlab(0.54, 0.7, 0.84, 0.1);
  roofRight.translate(0, wallTop, 0);

  const ridge = new THREE.CylinderGeometry(0.06, 0.06, 0.84, 8);
  ridge.rotateX(Math.PI / 2);
  ridge.translate(0, wallTop + 0.7, 0);

  const chimney = roundedBox(0.1, 0.2, 0.1, 0.02);
  chimney.translate(0.18, wallTop + 0.5, 0.05);

  const geometry = mergeGeometries(
    [
      piece(base, "#c9ccd0"),
      piece(walls, "#fff6e8"),
      piece(beamA, "#8a5a3a"),
      piece(beamB, "#8a5a3a"),
      piece(beamMid, "#8a5a3a"),
      piece(beamSill, "#8a5a3a"),
      piece(windowGlass, "#6fd4e8"),
      piece(roofLeft, roofColor),
      piece(roofRight, roofColor),
      piece(ridge, roofColor),
      piece(chimney, "#c9ccd0"),
    ],
    false
  );
  satoyamaHouseGeometries.set(roofColor, geometry);
  return geometry;
}

export function getVillagerGeometry(): THREE.BufferGeometry {
  if (villagerGeometry) return villagerGeometry;
  const body = new THREE.CapsuleGeometry(0.09, 0.22, 2, 6);
  body.translate(0, 0.22, 0);
  const head = new THREE.SphereGeometry(0.08, 8, 6);
  head.translate(0, 0.42, 0);
  villagerGeometry = mergeGeometries([body, head].map((g) => g.toNonIndexed()), false);
  return villagerGeometry;
}

export function getPaddyGeometry(): THREE.BufferGeometry {
  if (paddyGeometry) return paddyGeometry;
  paddyGeometry = new THREE.BoxGeometry(1.5, 0.08, 1.5);
  return paddyGeometry;
}

/** Low irregular rock cluster for ground scatter. */
export function getRockGeometry(): THREE.BufferGeometry {
  if (rockGeometry) return rockGeometry;
  const big = new THREE.DodecahedronGeometry(0.22, 0);
  big.scale(1, 0.7, 0.85);
  const small = new THREE.DodecahedronGeometry(0.13, 0);
  small.translate(0.16, -0.04, 0.08);
  rockGeometry = mergeGeometries(
    [piece(big, "#8a8678"), piece(small, "#787568")],
    false
  );
  return rockGeometry;
}

/** Rounded undergrowth bush cluster. */
export function getBushGeometry(): THREE.BufferGeometry {
  if (bushGeometry) return bushGeometry;
  const parts: THREE.BufferGeometry[] = [];
  const offsets: [number, number, number, number][] = [
    [0, 0.16, 0, 0.22],
    [0.14, 0.12, 0.05, 0.16],
    [-0.13, 0.13, -0.06, 0.17],
  ];
  const shades = ["#4aa24a", "#55b454", "#3f9640"];
  offsets.forEach(([x, y, z, r], i) => {
    const g = new THREE.IcosahedronGeometry(r, 0);
    g.translate(x, y, z);
    parts.push(piece(g, shades[i % shades.length]));
  });
  bushGeometry = mergeGeometries(parts, false);
  return bushGeometry;
}

/** Cross-planed grass tuft billboard for ground texture. */
export function getGrassTuftGeometry(): THREE.BufferGeometry {
  if (grassTuftGeometry) return grassTuftGeometry;
  const a = new THREE.PlaneGeometry(0.3, 0.26);
  a.translate(0, 0.13, 0);
  const b = a.clone();
  b.rotateY(Math.PI / 2);
  grassTuftGeometry = mergeGeometries(
    [piece(a, "#7fc24f"), piece(b, "#6fb348")],
    false
  );
  return grassTuftGeometry;
}

export function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

/** Builds a flat winding ribbon mesh (river) from centerline points and per-point half-widths. */
export function buildRibbonGeometry(points: THREE.Vector3[], widths: number[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const tangent = new THREE.Vector3().subVectors(next, prev).normalize();
    const side = new THREE.Vector3().crossVectors(tangent, up).normalize();
    const half = widths[i] / 2;
    const left = new THREE.Vector3().copy(points[i]).addScaledVector(side, -half);
    const right = new THREE.Vector3().copy(points[i]).addScaledVector(side, half);
    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
  }

  for (let i = 0; i < points.length - 1; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    indices.push(a, c, b, b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Builds a paved road segment with alternating light/dark stone tiles via vertex color. */
export function buildPavedRoadGeometry(length: number, width: number, tileLength = 0.9): THREE.BufferGeometry {
  const segments = Math.max(1, Math.round(length / tileLength));
  const geo = new THREE.PlaneGeometry(width, length, 1, segments);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const colorA = new THREE.Color("#9c9382");
  const colorB = new THREE.Color("#8a8070");
  for (let i = 0; i < pos.count; i++) {
    const v = pos.getY(i);
    const tileIndex = Math.floor(((v + length / 2) / length) * segments);
    const c = tileIndex % 2 === 0 ? colorA : colorB;
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geo;
}
