import { CatmullRomCurve3, Vector3 } from "three";

export function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

export type Point = { x: number; z: number };
export type Site = Point & { radius: number };
export type Prop = Point & { scale: number; rotation: number; y?: number; color?: string };
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const riverX = (z: number) => -9.2 + 0.78 * Math.sin((z + 1) * 0.32) + 0.37 * Math.sin((z + 1) * 0.61);
export const bank = (z: number, side: number) => riverX(z) + side * (1.72 + 0.19 * Math.cos(z * 0.52));

// Each contour is shared by the upper field, rock face and lower field.
export function contour(level: number, z: number) {
  const start = bank(z, -1) - 0.37;
  const t = level / 5;
  const x =
    start +
    (-25 - start) * t +
    Math.sin(t * Math.PI) *
      (0.84 * Math.sin(z * 0.51 + level * 0.81) +
        0.39 * Math.sin(z * 0.95 + level) +
        0.14 * Math.cos(z * 2.4));
  const y =
    level === 0
      ? 0
      : [0, 0.44, 1.16, 1.67, 2.58, 3.33][level] +
        t * (0.56 * Math.sin(z * 0.53 + level * 0.42) + 0.27 * Math.cos(z * 0.91) + 0.1 * Math.sin(z * 2.6));
  return { x, y };
}

function lane(width: number, ...nodes: [number, number][]) {
  const curve = new CatmullRomCurve3(nodes.map(([x, z]) => new Vector3(x, 0, z)));
  const length = curve.getLength();
  return { width, curve, length, points: curve.getSpacedPoints(Math.ceil(length / 0.22)) };
}

// Shared junctions keep both the foot traffic and building entrances on the paths.
export const roads = [
  lane(1.13, [-6.8, -1], [-3, -1], [2, -1.6], [9, -1], [15, 1], [22, 0]),
  lane(0.91, [-2, -22], [-4, -15], [-2, -8], [-3, -1], [-1, 5], [-3.8, 11], [-2.5, 17], [-4, 22]),
  lane(0.84, [6, -22], [4, -15], [6, -8], [5, -1.38], [3.8, 5.8], [5, 12], [4, 17], [6, 22]),
  lane(0.74, [12, -22], [13, -15], [11, -8], [9, -1], [11, 5], [10, 11], [13, 17], [12, 22]),
  lane(0.76, [20, -22], [18, -15], [19, -8], [15, 1], [17, 6], [18, 12], [19, 17], [21, 22]),
  lane(0.69, [-4, -15], [4, -15], [13, -15], [18, -15], [22, -17]),
  lane(0.79, [-2, -8], [6, -8], [11, -8], [19, -8], [22, -6]),
  lane(0.94, [-5, 4.4], [-1, 5], [3.8, 5.8], [11, 5], [17, 6], [22, 5]),
  lane(0.68, [-3.8, 11], [5, 12], [10, 11], [18, 12], [22, 11]),
  lane(0.74, [-2.5, 17], [4, 17], [13, 17], [19, 17], [22, 19]),
];

export function roadClearance(p: Point) {
  let gap = Infinity;
  for (const road of roads) {
    for (const q of road.points) {
      const limit = gap + road.width / 2;
      if (Math.abs(q.x - p.x) > limit || Math.abs(q.z - p.z) > limit) continue;
      gap = Math.min(gap, distance(p, q) - road.width / 2);
    }
  }
  return gap;
}

export const landmarks: Site[] = [
  { x: -1, z: 5, radius: 1.95 },
  { x: -0.55, z: 8.3, radius: 1.52 },
  { x: -5.65, z: 0.45, radius: 0.99 },
  { x: 9, z: -1, radius: 1.07 },
];

function planVillage() {
  const rand = seededRandom(804);
  const occupied = [...landmarks];
  const houses: (Prop & Site & { variant: number; door: Point })[] = [];
  const lamps: Point[] = [];
  const trees: Prop[] = [];
  const free = (p: Point, radius: number) =>
    p.x > bank(p.z, 1) + radius + 0.55 &&
    p.x < 24 - radius &&
    Math.abs(p.z) < 23.5 - radius &&
    occupied.every((q) => (p.x - q.x) ** 2 + (p.z - q.z) ** 2 > (radius + q.radius) ** 2);

  for (const road of roads) {
    for (let d = 1; d < road.length; d += 4.1 + rand()) {
      const p = road.curve.getPointAt(d / road.length);
      const v = road.curve.getTangentAt(d / road.length);
      const side = (road.width / 2 + 0.25) * (rand() > 0.5 ? 1 : -1);
      const lamp = { x: p.x + v.z * side, z: p.z - v.x * side };
      if (!free(lamp, 0.23) || roadClearance(lamp) < 0.18 || lamps.some((q) => distance(lamp, q) < 2.65))
        continue;
      lamps.push(lamp);
      occupied.push({ ...lamp, radius: 0.25 });
    }
  }

  // A second pass fills gaps from the first, keeping all original clearances.
  for (const road of [...roads, ...roads]) {
    for (const side of [-1, 1]) {
      for (let d = rand() * 2; d < road.length; d += 1.93 + rand() * 0.79) {
        const door = road.curve.getPointAt(d / road.length);
        const v = road.curve.getTangentAt(d / road.length);
        const scale = 0.83 + rand() * 0.26;
        const radius = 0.84 * scale + 0.105;
        const offset = (radius + road.width / 2 + 0.24 + rand() * 0.58) * side;
        const x = door.x + v.z * offset,
          z = door.z - v.x * offset;
        const site = { x, z, radius };
        if (!free(site, radius) || roadClearance(site) < radius || rand() < 0.055) continue;
        if (lamps.some((p) => distance(p, site) + distance(p, door) < distance(site, door) + 0.22)) continue;
        const rotation = Math.atan2(door.x - x, door.z - z);
        houses.push({ ...site, scale, rotation, variant: Math.floor(rand() * 4), door });
        occupied.push(site);
      }
    }
  }
  const yards = houses.map((h) => ({ house: h, length: distance(h, h.door) }));
  function inYard(p: Point, r: number) {
    return yards.some(({ house, length }) => {
      const limit = length + r;
      if (Math.abs(p.x - house.x) >= limit || Math.abs(p.z - house.z) >= limit) return false;
      return distance(p, house) + distance(p, house.door) < limit;
    });
  }
  for (let i = 0; i < 4500 && trees.length < 350; i++) {
    const x = -7 + rand() * 31,
      z = -23 + rand() * 46;
    const scale = 0.68 + rand() * 0.74;
    const radius = 0.48 * scale;
    if (!free({ x, z }, radius) || roadClearance({ x, z }) < radius || inYard({ x, z }, radius)) continue;
    trees.push({ x, z, scale, rotation: rand() * 6.28 });
    occupied.push({ x, z, radius });
  }
  const scatter: Prop[] = [];
  for (let i = 0; i < 3200; i++) {
    const x = -8 + rand() * 32,
      z = -23 + rand() * 46;
    if (!free({ x, z }, 0.13) || roadClearance({ x, z }) < 0.15 || inYard({ x, z }, 0.12)) continue;
    scatter.push({ x, z, scale: 0.4 + rand() * 0.65, rotation: rand() * 6.28 });
  }
  return { houses, lamps, trees, scatter };
}
export const village = planVillage();
