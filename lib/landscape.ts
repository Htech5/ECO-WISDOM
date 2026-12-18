import * as THREE from "three";
import { bank, contour, roads, seededRandom, village, type Prop } from "./villageLayout";
import type { VillageVisualState } from "./policies";

type Vertex = [number, number, number];

// Batch the connected strips into a single surface with world-space grain.
class Surface {
  positions: number[] = [];
  colors: number[] = [];
  uv: number[] = [];
  strip(steps: number, edge: (t: number) => [Vertex, Vertex], tone: string | ((i: number) => string)) {
    let [a, b] = edge(0);
    for (let i = 1; i <= steps; i++) {
      const [c, d] = edge(i / steps);
      const color = new THREE.Color(typeof tone === "string" ? tone : tone(i));
      for (const p of [a, c, b, b, c, d]) {
        this.positions.push(...p);
        this.colors.push(color.r, color.g, color.b);
        this.uv.push(p[0] * 0.38, (p[2] + p[1]) * 0.38);
      }
      a = c;
      b = d;
    }
  }
  geometry() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    geo.computeVertexNormals();
    return geo;
  }
}

export function groundTexture() {
  const rand = seededRandom(231);
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = i % size,
      y = Math.floor(i / size);
    const v = 194 + rand() * 42 + 13 * Math.sin(((x + y) * Math.PI) / 16) * Math.cos((y * Math.PI) / 8);
    data.set([v, v, v, 255], 4 * i);
  }
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipMapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function villageGround() {
  const land = new Surface();
  const rand = seededRandom(927);
  const stones: Prop[] = [];
  // The village is level. The river bed is open between two sloped banks.
  for (let i = 0; i < 64; i++) {
    land.strip(
      96,
      (t) => {
        const z = t * 48 - 24;
        const edge = bank(z, 1) + 0.37;
        const dx = (25 - edge) / 64;
        return [
          [edge + dx * i, 0, z],
          [edge + dx * (i + 1), 0, z],
        ];
      },
      (j) =>
        ["#89b953", "#95bd55", "#9bc25a", "#a3c960"][
          Math.round(1.5 + 0.62 * Math.sin(i * 0.36) + 0.6 * Math.cos(j * 0.41) + 0.5 * (rand() - 0.5))
        ],
    );
  }
  land.strip(
    192,
    (t) => {
      const z = t * 48 - 24;
      return [
        [bank(z, -1), -0.09, z],
        [bank(z, 1), -0.09, z],
      ];
    },
    "#3ebac0",
  );
  for (const side of [-1, 1]) {
    land.strip(
      192,
      (t) => {
        const z = t * 48 - 24,
          x = bank(z, side);
        return [
          [x, -0.09, z],
          [x + side * 0.37, 0, z],
        ];
      },
      "#debd83",
    );
    land.strip(
      192,
      (t) => {
        const z = t * 48 - 24,
          x = bank(z, side);
        return [
          [x, -0.084, z],
          [x - side * 0.12, -0.084, z],
        ];
      },
      "#abebe0",
    );
    for (let i = 0; i < 108; i++) {
      const z = rand() * 47 - 23.5;
      if (Math.abs(z + 1) > 1)
        stones.push({
          x: bank(z, side) + side * rand() * 0.28,
          z,
          y: -0.05,
          scale: 0.45 + rand(),
          rotation: rand() * 6,
        });
    }
  }
  for (let i = 0; i < 330; i++) {
    const z = rand() * 48 - 24,
      x = bank(z, -1) + 0.3 + rand() * 2.3;
    const len = rand() * 0.62 + 0.1;
    land.strip(
      1,
      (t) => [
        [x, -0.08, z + t * len],
        [x + 0.026, -0.08, z + t * len],
      ],
      i % 3 ? "#7dddda" : "#349ba8",
    );
  }
  roads.forEach(({ curve, width, points }, i) => {
    for (const rim of [true, false]) {
      land.strip(
        points.length - 1,
        (t) => {
          const p = curve.getPointAt(t),
            v = curve.getTangentAt(t);
          const half = width / 2 + (rim ? 0.094 : 0);
          const y = (rim ? 0.012 : 0.032) + i * 0.0006;
          return [
            [p.x - v.z * half, y, p.z + v.x * half],
            [p.x + v.z * half, y, p.z - v.x * half],
          ];
        },
        (j) => (rim ? "#aa784a" : j % 5 ? "#efd09a" : "#e4bd84"),
      );
    }
  });
  for (const h of village.houses) {
    const dx = Math.cos(h.rotation) * 0.19,
      dz = -Math.sin(h.rotation) * 0.19;
    land.strip(
      5,
      (t) => {
        const x = h.x + t * (h.door.x - h.x),
          z = h.z + t * (h.door.z - h.z);
        return [
          [x - dx, 0.023, z - dz],
          [x + dx, 0.023, z + dz],
        ];
      },
      (i) => (i % 2 ? "#ecd09d" : "#d1a56e"),
    );
  }
  return { ground: land.geometry(), stones };
}

export function terraces(
  visuals: Pick<VillageVisualState, "irrigationLevel" | "biodiverse" | "intensive">,
  water: number,
) {
  const rand = seededRandom(917);
  const surface = new Surface();
  const rice: Prop[] = [],
    huts: Prop[] = [],
    rocks: Prop[] = [];
  const irrigated = visuals.irrigationLevel > 0.5;
  for (let level = 0; level < 5; level++) {
    const at = (z: number, fraction: number, lift = 0): Vertex => {
      const a = contour(level, z),
        b = contour(level + 1, z);
      return [a.x + (b.x - a.x) * fraction, a.y + lift, z];
    };
    // Break up the cliff with a projecting rock shelf and a thin grassy lip.
    const face = (z: number, f: number): Vertex => {
      const b = contour(level + 1, z);
      const y = contour(level, z).y;
      const ledge =
        f === 0 || f === 1 ? 0 : 0.11 + 0.085 * Math.sin(z * 3.1 + level) + 0.06 * Math.cos(z * 6.4);
      return [b.x + ledge, y + (b.y - y) * f, z];
    };
    const strata = [0, 0.38, 0.86, 1];
    const colors = [
      ["#745c45", "#836a50"],
      ["#a48760", "#96744e"],
      ["#86a345", "#92a94c"],
    ];
    colors.forEach(([base, accent], i) => {
      surface.strip(
        192,
        (t) => {
          const z = t * 48 - 24;
          return [face(z, strata[i]), face(z, strata[i + 1])];
        },
        (j) => (Math.sin(j * 0.54 + level + i) > 0.18 ? accent : base),
      );
    });
    surface.strip(192, (t) => [at(t * 48 - 24, 1), at(t * 48 - 24, 0)], "#91ac46");
    for (let j = 0; j < 85; j++) {
      const z = rand() * 47 - 23.5;
      const [x, y] = at(z, 0.989);
      rocks.push({ x, z, y: y + 0.09, rotation: rand() * 6, scale: 0.44 + rand() * 1.35 });
    }
    let start = -23.9;
    while (start < 23.8) {
      const end = Math.min(23.95, start + 2.7 + rand() * 4.3);
      const center = (start + end) / 2;
      const hut = level % 2 === 0 && start <= 4 - level * 3 && end > 4 - level * 3 && end - start > 2.5;
      const intensive = visuals.intensive && (!visuals.biodiverse || level % 2 === 0);
      const mixed = visuals.biodiverse && !intensive;
      const palette = intensive
        ? ["#d89b39", "#e8bd41"]
        : mixed
          ? ["#65b247", "#8acf63", "#dacc49"]
          : ["#aecf49", "#dcc750", "#a4c345", "#82b14a"];
      const crop = palette[Math.floor(rand() * palette.length)];
      const tone = new THREE.Color(crop).lerp(
        new THREE.Color("#46bfd2"),
        irrigated ? 0.52 + water * 0.003 : 0,
      );
      const left = level === 0 ? 0.31 : 0.1;
      const steps = Math.ceil((end - start) * 6);
      if (hut) {
        const [x, y, z] = at(center, 0.56);
        huts.push({ x, y, z, scale: 0.72, rotation: 1.3 });
      } else {
        surface.strip(
          steps,
          (t) => {
            const z = start + (end - start - 0.12) * t;
            return [at(z, 0.88, 0.043), at(z, left, 0.043)];
          },
          "#" + tone.getHexString(),
        );
        for (let k = 1; k < steps - 1; k += 2) {
          for (let row = 0; row < 5; row++) {
            const [x, y, z] = at(
              start + (k * (end - start)) / steps,
              left + ((0.88 - left) * (row + 0.5)) / 5,
              0.04,
            );
            rice.push({
              x,
              y,
              z,
              rotation: row * 0.4,
              scale: intensive ? 1.32 : 0.68 + 0.23 * Math.sin(k + row) + 0.21,
              color: mixed
                ? ["#f4814b", "#ffe46b", "#9bea58", "#c28def", "#5baf52"][row]
                : intensive
                  ? "#ffdc57"
                  : crop,
            });
          }
        }
      }
      if (irrigated)
        surface.strip(
          steps,
          (t) => {
            const z = start + t * (end - start);
            return [at(z, left, 0.052), at(z, left - 0.078, 0.052)];
          },
          "#6de6fc",
        );
      start = end;
    }
  }
  const grove: Prop[] = [];
  const crest = (z: number, f: number): Vertex => {
    const p = contour(5, z);
    return [p.x - 4 * f, p.y + f * (0.9 + 0.72 * Math.sin(z * 0.41) + 0.47 * Math.cos(z * 0.63)), z];
  };
  surface.strip(192, (t) => [crest(t * 48 - 24, 1), crest(t * 48 - 24, 0)], "#708f43");
  for (let i = 0; i < 94; i++) {
    const [x, y, z] = crest(rand() * 47 - 23.5, rand() * 0.98);
    grove.push({ x, y: y - 0.1, z, scale: 0.7 + rand() * 0.9, rotation: rand() * 6, color: "#b4d6b1" });
  }
  return { fields: surface.geometry(), rice, huts, rocks, grove };
}
