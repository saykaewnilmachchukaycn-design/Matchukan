import * as THREE from 'three';
import { MaterialRegistry } from './materials';

export interface AnimatedEntity {
  update: (elapsed: number, delta: number) => void;
}

export interface BuiltWorldObjects {
  root: THREE.Group;
  clickables: THREE.Object3D[];
  animated: AnimatedEntity[];
  lanternPositions: THREE.Vector3[];
}

function tagGroup(group: THREE.Object3D, locationId: string, clickables: THREE.Object3D[]) {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.locationId = locationId;
      clickables.push(child);
    }
  });
}

function makeBox(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  return mesh;
}

function buildLowPolyTree(
  regs: MaterialRegistry,
  opts: {
    scale?: number;
    trunkColor?: number;
    leafColors?: number[];
    type?: 'round' | 'pine' | 'mango' | 'banana' | 'soursop';
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  const s = opts.scale ?? 1;
  const trunkMat = regs.get(`trunk_${opts.trunkColor ?? 0x7c4d2b}`, {
    color: opts.trunkColor ?? 0x7c4d2b,
    roughness: 0.9,
  });

  if (opts.type === 'pine') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 1.4 * s, 6), trunkMat);
    trunk.position.y = 0.7 * s;
    g.add(trunk);
    const colors = opts.leafColors ?? [0x4caf50, 0x388e3c, 0x66bb6a];
    for (let i = 0; i < 3; i++) {
      const coneMat = regs.get(`pine_leaf_${colors[i % colors.length]}`, {
        color: colors[i % colors.length],
        roughness: 0.82,
      });
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry((1.25 - i * 0.26) * s, 1.65 * s, 7),
        coneMat,
      );
      cone.position.y = (1.8 + i * 1.05) * s;
      cone.rotation.y = i * 0.5;
      g.add(cone);
    }
    return g;
  }

  if (opts.type === 'banana') {
    const stemMat = regs.get('banana_stem', { color: 0x7cb342, roughness: 0.78 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.22 * s, 2.2 * s, 6), stemMat);
    stem.position.y = 1.1 * s;
    g.add(stem);

    const leafMat = regs.get('banana_leaf', { color: 0x558b2f, roughness: 0.72 });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.55 * s, 0.06 * s, 1.8 * s), leafMat);
      leaf.position.set(Math.sin(angle) * 0.75 * s, 2.15 * s, Math.cos(angle) * 0.75 * s);
      leaf.rotation.y = angle;
      leaf.rotation.x = 0.32;
      g.add(leaf);
    }
    // Cute yellow banana bunch
    const bananaMat = regs.get('banana_fruit', { color: 0xfacc15, roughness: 0.5 });
    const bunch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 * s, 0), bananaMat);
    bunch.position.set(0.2 * s, 1.75 * s, 0.2 * s);
    g.add(bunch);
    return g;
  }

  // Round / Mango / Soursop tree
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.36 * s, 2.0 * s, 7), trunkMat);
  trunk.position.y = 1.0 * s;
  g.add(trunk);

  const leafCols = opts.leafColors ?? [0x43a047, 0x5cb85c, 0x2e7d32];
  const crownOffsets: [number, number, number, number][] = [
    [0, 2.55, 0, 1.25],
    [-0.65, 2.15, 0.35, 0.88],
    [0.65, 2.2, -0.3, 0.9],
    [0.15, 2.95, 0.45, 0.78],
  ];
  crownOffsets.forEach(([ox, oy, oz, r], idx) => {
    const lMat = regs.get(`leaf_${leafCols[idx % leafCols.length]}`, {
      color: leafCols[idx % leafCols.length],
      roughness: 0.8,
    });
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r * s, 0), lMat);
    puff.position.set(ox * s, oy * s, oz * s);
    g.add(puff);
  });

  if (opts.type === 'mango') {
    const mangoMat = regs.get('mango_fruit', { color: 0xfbbf24, roughness: 0.42 });
    const fruitPos: [number, number, number][] = [
      [-0.75, 1.85, 0.65],
      [0.75, 1.9, 0.45],
      [0.2, 2.0, -0.8],
      [-0.35, 2.4, 0.85],
      [0.55, 2.45, -0.55],
    ];
    fruitPos.forEach(([fx, fy, fz]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 6, 5), mangoMat);
      m.scale.set(0.85, 1.25, 0.85);
      m.position.set(fx * s, fy * s, fz * s);
      g.add(m);
    });
  }

  if (opts.type === 'soursop') {
    const fruitMat = regs.get('soursop_fruit', { color: 0xa3e635, roughness: 0.6 });
    [
      [-0.55, 1.8, 0.5],
      [0.5, 1.85, -0.45],
    ].forEach(([fx, fy, fz]) => {
      const f = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17 * s, 0), fruitMat);
      f.scale.set(0.85, 1.2, 0.85);
      f.position.set(fx * s, fy * s, fz * s);
      g.add(f);
    });
  }

  return g;
}

function buildFlowerPot(
  regs: MaterialRegistry,
  flowerColor: number,
  x = 0,
  y = 0,
  z = 0,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const potMat = regs.get('terracotta_pot', { color: 0xc26a42, roughness: 0.78 });
  const soilMat = regs.get('dark_soil', { color: 0x4a3222, roughness: 0.95 });
  const leafMat = regs.get('bush_green', { color: 0x3fa34d, roughness: 0.82 });
  const bloomMat = regs.get(`flower_${flowerColor}`, { color: flowerColor, roughness: 0.55 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.22 * scale, 0.42 * scale, 7), potMat);
  pot.position.y = 0.21 * scale;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.36 * scale, 0.34 * scale, 0.09 * scale, 7), potMat);
  rim.position.y = 0.42 * scale;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * scale, 0.3 * scale, 0.04 * scale, 7), soilMat);
  soil.position.y = 0.44 * scale;
  g.add(soil);

  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36 * scale, 0), leafMat);
  bush.position.y = 0.65 * scale;
  g.add(bush);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3;
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 * scale, 0), bloomMat);
    bloom.position.set(
      Math.cos(a) * 0.24 * scale,
      (0.75 + (i % 2) * 0.14) * scale,
      Math.sin(a) * 0.24 * scale,
    );
    g.add(bloom);
  }
  return g;
}

function buildStreetLantern(regs: MaterialRegistry, x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const postMat = regs.get('lantern_iron', { color: 0x2d3748, roughness: 0.45, metalness: 0.6 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.35, 6), postMat);
  base.position.y = 0.175;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.35, 6), postMat);
  pole.position.y = 1.5;
  g.add(pole);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.16, 6), postMat);
  neck.position.y = 2.68;
  g.add(neck);

  const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), regs.lanternBulbMaterial);
  bulb.position.y = 2.92;
  g.add(bulb);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 6), postMat);
  cap.position.y = 3.16;
  g.add(cap);

  return g;
}

function buildVegetableBed(
  regs: MaterialRegistry,
  w: number,
  d: number,
  crops: 'em' | 'mixed' | 'tea',
): THREE.Group {
  const g = new THREE.Group();
  const woodMat = regs.get('bed_wood', { color: 0xa47148, roughness: 0.85 });
  const soilMat = regs.get('bed_soil', { color: 0x5a3e28, roughness: 0.95 });

  // 4 plank walls + inner soil
  const frameH = 0.38;
  g.add(makeBox(w, frameH, 0.14, woodMat, 0, frameH / 2, d / 2));
  g.add(makeBox(w, frameH, 0.14, woodMat, 0, frameH / 2, -d / 2));
  g.add(makeBox(0.14, frameH, d, woodMat, -w / 2, frameH / 2, 0));
  g.add(makeBox(0.14, frameH, d, woodMat, w / 2, frameH / 2, 0));
  g.add(makeBox(w - 0.18, 0.28, d - 0.18, soilMat, 0, 0.16, 0));

  const cols = Math.max(2, Math.floor((w - 0.5) / 0.72));
  const rows = Math.max(2, Math.floor((d - 0.5) / 0.72));
  const cabbageMat = regs.get('crop_cabbage', { color: 0x4ade80, roughness: 0.78 });
  const kaleMat = regs.get('crop_kale', { color: 0x16a34a, roughness: 0.82 });
  const carrotTopMat = regs.get('crop_carrot_top', { color: 0x65a30d, roughness: 0.8 });
  const carrotMat = regs.get('crop_carrot', { color: 0xf97316, roughness: 0.65 });
  const teaLeafMat = regs.get('tea_leaf', { color: 0x15803d, roughness: 0.76 });
  const teaTipMat = regs.get('tea_red_tip', { color: 0xbe123c, roughness: 0.7 });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = -((cols - 1) * 0.68) / 2 + c * 0.68;
      const pz = -((rows - 1) * 0.68) / 2 + r * 0.68;

      if (crops === 'tea') {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), teaLeafMat);
        bush.position.set(px, 0.45, pz);
        g.add(bush);
        const tip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), teaTipMat);
        tip.position.set(px, 0.66, pz);
        g.add(tip);
      } else if (crops === 'em') {
        if (r === rows - 1) {
          const root = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 5), carrotMat);
          root.rotation.x = Math.PI;
          root.position.set(px, 0.32, pz);
          g.add(root);
          const top = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 5), carrotTopMat);
          top.position.set(px, 0.52, pz);
          g.add(top);
        } else {
          const head = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.22, 0),
            (r + c) % 2 === 0 ? cabbageMat : kaleMat,
          );
          head.position.set(px, 0.42, pz);
          g.add(head);
        }
      } else {
        // Mixed garden: corn / cabbage / carrots
        if (c === cols - 1) {
          const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.15, 5), kaleMat);
          stalk.position.set(px, 0.82, pz);
          g.add(stalk);
          const cob = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.07, 0.16, 3, 5),
            regs.get('corn_yellow', { color: 0xfacc15, roughness: 0.55 }),
          );
          cob.position.set(px + 0.08, 0.9, pz);
          g.add(cob);
        } else {
          const veg = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.24, 0),
            c % 2 === 0 ? cabbageMat : kaleMat,
          );
          veg.position.set(px, 0.44, pz);
          g.add(veg);
        }
      }
    }
  }
  return g;
}

function buildPondMesh(
  regs: MaterialRegistry,
  rx: number,
  rz: number,
  withFrog: boolean,
  withFishing: boolean,
  animated: AnimatedEntity[],
): THREE.Group {
  const g = new THREE.Group();

  const rimMat = regs.get('pond_rim', { color: 0xd6b88d, roughness: 0.9 });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(rx, rx * 1.08, 0.22, 12), rimMat);
  rim.scale.set(1, 1, rz / rx);
  rim.position.y = 0.06;
  g.add(rim);

  const water = new THREE.Mesh(new THREE.CylinderGeometry(rx * 0.88, rx * 0.88, 0.18, 12), regs.waterMaterial);
  water.scale.set(1, 1, rz / rx);
  water.position.y = 0.12;
  g.add(water);

  // Cute stones around rim
  const stoneMat = regs.get('pond_stone', { color: 0x94a3b8, roughness: 0.88 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 2) * 0.1, 0), stoneMat);
    stone.scale.set(1.2, 0.65, 1);
    stone.position.set(Math.cos(a) * rx * 0.95, 0.16, Math.sin(a) * rz * 0.95);
    g.add(stone);
  }

  // Lily pads
  const padMat = regs.get('lily_pad', { color: 0x4ade80, roughness: 0.68 });
  const pad1 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.04, 8, 1, false, 0.3, Math.PI * 1.8), padMat);
  pad1.position.set(-rx * 0.28, 0.23, rz * 0.15);
  g.add(pad1);

  const pad2 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 8, 1, false, 1.2, Math.PI * 1.8), padMat);
  pad2.position.set(rx * 0.3, 0.23, -rz * 0.2);
  g.add(pad2);

  if (withFrog) {
    const frogGroup = new THREE.Group();
    frogGroup.position.set(-rx * 0.28, 0.26, rz * 0.15);
    const frogMat = regs.get('frog_green', { color: 0x16a34a, roughness: 0.55 });
    const eyeWhite = regs.get('eye_white', { color: 0xffffff, roughness: 0.3 });
    const eyeDark = regs.get('eye_dark', { color: 0x111827, roughness: 0.2 });

    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), frogMat);
    body.scale.set(1.1, 0.85, 1.2);
    body.position.y = 0.16;
    frogGroup.add(body);

    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), eyeWhite);
      eye.position.set(ex, 0.34, 0.12);
      frogGroup.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 5, 5), eyeDark);
      pupil.position.set(ex, 0.35, 0.18);
      frogGroup.add(pupil);
    });
    g.add(frogGroup);

    animated.push({
      update: (elapsed) => {
        frogGroup.position.y = 0.26 + Math.max(0, Math.sin(elapsed * 2.2)) * 0.14;
      },
    });
  }

  // Animated swimming fish
  const fishColor = withFishing ? 0xf97316 : 0xf43f5e;
  const fishMat = regs.get(`fish_${fishColor}`, { color: fishColor, roughness: 0.4 });
  const fish = new THREE.Group();
  const fBody = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 5), fishMat);
  fBody.rotation.x = Math.PI / 2;
  fish.add(fBody);
  const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 4), fishMat);
  fTail.rotation.x = -Math.PI / 2;
  fTail.position.z = -0.2;
  fish.add(fTail);
  fish.position.y = 0.22;
  g.add(fish);

  const phase = rx * 1.7 + (withFishing ? 1.1 : 0);
  animated.push({
    update: (elapsed) => {
      const angle = elapsed * 0.9 + phase;
      const rOrbitX = rx * 0.45;
      const rOrbitZ = rz * 0.45;
      fish.position.x = Math.cos(angle) * rOrbitX;
      fish.position.z = Math.sin(angle) * rOrbitZ;
      fish.rotation.y = -angle;
    },
  });

  if (withFishing) {
    // Little wooden fishing pier & rod
    const dockWood = regs.get('dock_wood', { color: 0x9c6644, roughness: 0.85 });
    const dock = makeBox(1.2, 0.14, 1.5, dockWood, rx * 0.72, 0.26, 0.1);
    g.add(dock);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.5, 5), dockWood);
    pole.position.set(rx * 0.55, 0.75, 0.1);
    pole.rotation.z = 0.7;
    g.add(pole);
  }

  return g;
}

function buildStandardHouse(
  regs: MaterialRegistry,
  opts: {
    w: number;
    h: number;
    d: number;
    wallColor: number;
    roofColor: number;
    signLines: string[];
    hasPorch?: boolean;
    hasWindows?: boolean;
  },
): THREE.Group {
  const g = new THREE.Group();
  const baseMat = regs.get('stone_plinth', { color: 0x94a3b8, roughness: 0.88 });
  const wallMat = regs.get(`wall_${opts.wallColor}`, { color: opts.wallColor, roughness: 0.82 });
  const roofMat = regs.get(`roof_${opts.roofColor}`, { color: opts.roofColor, roughness: 0.65 });
  const woodTrimMat = regs.get('wood_trim', { color: 0x7c4d2b, roughness: 0.84 });

  // Plinth
  g.add(makeBox(opts.w + 0.4, 0.24, opts.d + 0.4, baseMat, 0, 0.12, 0));
  // Main walls
  g.add(makeBox(opts.w, opts.h, opts.d, wallMat, 0, 0.24 + opts.h / 2, 0));

  // Pitched Gable Roof (4-sided prism rotated 45deg or triangular prism via Extrude)
  const roofShape = new THREE.Shape();
  const rw = opts.w / 2 + 0.45;
  const rh = 1.45;
  roofShape.moveTo(-rw, 0);
  roofShape.lineTo(rw, 0);
  roofShape.lineTo(0, rh);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: opts.d + 0.7,
    bevelEnabled: false,
  });
  roofGeo.translate(0, 0, -(opts.d + 0.7) / 2);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 0.24 + opts.h;
  g.add(roof);

  // Front door
  g.add(makeBox(0.95, 1.55, 0.12, woodTrimMat, 0, 0.24 + 0.78, opts.d / 2 + 0.04));

  // Glowing night windows
  if (opts.hasWindows !== false) {
    [-opts.w * 0.3, opts.w * 0.3].forEach((wx) => {
      g.add(makeBox(0.76, 0.76, 0.14, woodTrimMat, wx, 0.24 + opts.h * 0.56, opts.d / 2 + 0.03));
      g.add(makeBox(0.6, 0.6, 0.16, regs.windowMaterial, wx, 0.24 + opts.h * 0.56, opts.d / 2 + 0.04));
    });
    // Side windows
    [-opts.d * 0.2, opts.d * 0.2].forEach((wz) => {
      g.add(makeBox(0.14, 0.62, 0.68, regs.windowMaterial, -opts.w / 2 - 0.03, 0.24 + opts.h * 0.56, wz));
      g.add(makeBox(0.14, 0.62, 0.68, regs.windowMaterial, opts.w / 2 + 0.03, 0.24 + opts.h * 0.56, wz));
    });
  }

  // Porch
  if (opts.hasPorch) {
    g.add(makeBox(opts.w + 0.2, 0.18, 1.1, woodTrimMat, 0, 0.18, opts.d / 2 + 0.55));
    [-opts.w * 0.42, opts.w * 0.42].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, opts.h, 6), woodTrimMat);
      post.position.set(px, 0.24 + opts.h / 2, opts.d / 2 + 0.95);
      g.add(post);
    });
  }

  // Sign plaque above door
  const tex = regs.createSignTexture(opts.signLines, {
    bgColor: '#FDF6E3',
    borderColor: '#7C4D2B',
    textColor: '#1E293B',
    width: 384,
    height: 112,
    fontSize: 40,
  });
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 0.62),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 }),
  );
  plaque.position.set(0, 0.24 + opts.h + 0.45, opts.d / 2 + 0.36);
  g.add(plaque);

  return g;
}

export function buildAllWorldObjects(
  regs: MaterialRegistry,
): BuiltWorldObjects {
  const root = new THREE.Group();
  const clickables: THREE.Object3D[] = [];
  const animated: AnimatedEntity[] = [];
  const lanternPositions: THREE.Vector3[] = [];

  // 1. Main Diorama Island Ground & Surrounding Meadow
  const groundTex = regs.createGroundTexture();
  const islandTopMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: 0.92,
    metalness: 0.0,
    flatShading: true,
  });
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(72, 1.2, 52), islandTopMat);
  islandTop.position.set(0, -0.6, 0);
  islandTop.receiveShadow = true;
  root.add(islandTop);

  const earthSkirtMat = regs.get('earth_skirt', { color: 0x8d6346, roughness: 0.95 });
  const earthSkirt = new THREE.Mesh(new THREE.BoxGeometry(73.2, 2.2, 53.2), earthSkirtMat);
  earthSkirt.position.set(0, -2.25, 0);
  earthSkirt.receiveShadow = true;
  root.add(earthSkirt);

  // Outer rolling horizon meadow plane (prevents floating box void)
  const outerMeadowMat = regs.get('outer_meadow', { color: 0x62b04d, roughness: 0.96 });
  const outerMeadow = new THREE.Mesh(new THREE.CircleGeometry(220, 32), outerMeadowMat);
  outerMeadow.rotation.x = -Math.PI / 2;
  outerMeadow.position.y = -3.35;
  outerMeadow.receiveShadow = true;
  root.add(outerMeadow);

  // Distant low-poly hills around the perimeter
  const hillMat = regs.get('distant_hill', { color: 0x54a046, roughness: 0.95 });
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 74 + (i % 3) * 14;
    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(16 + (i % 4) * 5, 9 + (i % 3) * 4, 7),
      hillMat,
    );
    hill.position.set(Math.cos(angle) * dist, 1.0, Math.sin(angle) * dist);
    root.add(hill);
  }

  // 2. Sandy/Cobble Pathways connecting zones (offset y >= 0.03 to avoid z-fighting)
  const pathMat = regs.get('sand_path', { color: 0xe6cfa8, roughness: 0.92 });
  const addPath = (w: number, d: number, x: number, z: number, ry = 0) => {
    const p = makeBox(w, 0.08, d, pathMat, x, 0.04, z);
    p.rotation.y = ry;
    p.receiveShadow = true;
    root.add(p);
  };
  // Central N-S spine from entrance through pink arch to middle
  addPath(3.8, 34, 0, 7);
  // South cross-path (to Gazebo & Dragon Tea / Khlong Sai Kai)
  addPath(38, 2.8, -1, 14.5);
  // North building row walkway
  addPath(58, 3.0, 0, -10.5);
  // West branch to 3 ponds
  addPath(2.6, 20, -21, 5);
  // East branch to Veg garden & Khlong bridge
  addPath(24, 2.6, 12, 1.5);

  // 3. Wooden Perimeter Fence (South front, East right, West left)
  const fenceWood = regs.get('fence_wood', { color: 0x9c6b43, roughness: 0.88 });
  const fenceGroup = new THREE.Group();
  const buildFenceSegment = (x1: number, z1: number, x2: number, z2: number) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const posts = Math.max(2, Math.floor(len / 2.8) + 1);
    const angle = Math.atan2(x2 - x1, z2 - z1);
    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1);
      const px = THREE.MathUtils.lerp(x1, x2, t);
      const pz = THREE.MathUtils.lerp(z1, z2, t);
      const post = makeBox(0.28, 1.35, 0.28, fenceWood, px, 0.675, pz);
      fenceGroup.add(post);
    }
    const mx = (x1 + x2) / 2;
    const mz = (z1 + z2) / 2;
    [0.45, 0.95].forEach((ry) => {
      const rail = makeBox(0.12, 0.14, len, fenceWood, mx, ry, mz);
      rail.rotation.y = angle;
      fenceGroup.add(rail);
    });
  };
  // South left & south right (leaving entrance gate gap at x = -3.6..3.6)
  buildFenceSegment(-34, 24, -4, 24);
  buildFenceSegment(4, 24, 34, 24);
  // East fence & West fence
  buildFenceSegment(34, 24, 34, -23);
  buildFenceSegment(-34, 24, -34, -23);
  buildFenceSegment(-34, -23, 34, -23);
  tagGroup(fenceGroup, 'big_tree', clickables);
  root.add(fenceGroup);

  // 4. Entrance Gate & Hanging Sign: "ศูนย์การเรียนรู้เศรษฐกิจพอเพียง ชีววิถี"
  {
    const g = new THREE.Group();
    g.position.set(0, 0, 23);
    const pillarMat = regs.get('gate_pillar', { color: 0x8b5a2b, roughness: 0.82 });
    const roofTileMat = regs.get('gate_roof', { color: 0xd97706, roughness: 0.65 });
    const ropeMat = regs.get('rope', { color: 0xd6b88d, roughness: 0.9 });

    [-3.6, 3.6].forEach((px) => {
      g.add(makeBox(0.55, 4.2, 0.55, pillarMat, px, 2.1, 0));
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.65, 4), roofTileMat);
      cap.rotation.y = Math.PI / 4;
      cap.position.set(px, 4.5, 0);
      g.add(cap);
      g.add(buildFlowerPot(regs, px < 0 ? 0xf43f5e : 0x3b82f6, px + (px < 0 ? 0.95 : -0.95), 0, 0.75, 1.1));
    });
    // Crossbeam
    g.add(makeBox(8.2, 0.36, 0.42, pillarMat, 0, 4.05, 0));

    // Hanging wooden signboard
    [-1.8, 1.8].forEach((rx) => {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 5), ropeMat);
      rope.position.set(rx, 3.45, 0);
      g.add(rope);
    });
    const signTex = regs.createSignTexture(
      ['ศูนย์การเรียนรู้เศรษฐกิจพอเพียง', 'ชีววิถี'],
      {
        bgColor: '#C98A4B',
        borderColor: '#6D3E18',
        textColor: '#231205',
        width: 768,
        height: 256,
        fontSize: 48,
      },
    );
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 1.65, 0.22),
      [
        pillarMat,
        pillarMat,
        pillarMat,
        pillarMat,
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }),
      ],
    );
    signBoard.position.set(0, 2.45, 0);
    g.add(signBoard);

    tagGroup(g, 'entrance', clickables);
    root.add(g);
  }

  // 5. Welcome Sign (ป้ายยินดีต้อนรับ)
  {
    const g = new THREE.Group();
    g.position.set(5.5, 0, 16);
    const postMat = regs.get('wood_trim', { color: 0x7c4d2b, roughness: 0.85 });
    g.add(makeBox(0.18, 1.8, 0.18, postMat, -0.8, 0.9, 0));
    g.add(makeBox(0.18, 1.8, 0.18, postMat, 0.8, 0.9, 0));
    const tex = regs.createSignTexture(['ยินดีต้อนรับ'], {
      bgColor: '#E5B26E',
      borderColor: '#8B5A2B',
      textColor: '#2E1A0B',
      width: 384,
      height: 160,
      fontSize: 54,
    });
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.92, 0.12),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }),
    );
    board.position.y = 1.55;
    g.add(board);
    g.add(buildFlowerPot(regs, 0xfacc15, -1.1, 0, 0.4, 0.85));
    tagGroup(g, 'welcome_sign', clickables);
    root.add(g);
  }

  // 6. Pink Arch (ซุ้มพวงชมพู) + Two Rows of Chrysanthemum Pots (ดอกเก๊กฮวย)
  {
    const g = new THREE.Group();
    g.position.set(0, 0, 9.5);
    const archFrameMat = regs.get('arch_white_wood', { color: 0xf8fafc, roughness: 0.7 });
    const leafMat = regs.get('vine_green', { color: 0x4caf50, roughness: 0.78 });
    const pink1 = regs.get('coral_pink_1', { color: 0xf472b6, roughness: 0.55 });
    const pink2 = regs.get('coral_pink_2', { color: 0xfbcfe8, roughness: 0.55 });
    const pink3 = regs.get('coral_pink_3', { color: 0xec4899, roughness: 0.55 });

    // Archway pillars + curved arch tube
    for (const zOff of [-1.4, 1.4]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.35, 0, zOff),
        new THREE.Vector3(-2.3, 2.5, zOff),
        new THREE.Vector3(-1.2, 3.85, zOff),
        new THREE.Vector3(0, 4.15, zOff),
        new THREE.Vector3(1.2, 3.85, zOff),
        new THREE.Vector3(2.3, 2.5, zOff),
        new THREE.Vector3(2.35, 0, zOff),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.14, 6, false), archFrameMat);
      g.add(tube);

      // Dense floral clusters along arch
      const samples = curve.getPoints(16);
      samples.forEach((pt, idx) => {
        if (idx === 0 || idx === samples.length - 1) return;
        const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), leafMat);
        foliage.position.copy(pt);
        g.add(foliage);

        const flower = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.28, 0),
          idx % 3 === 0 ? pink1 : idx % 3 === 1 ? pink2 : pink3,
        );
        flower.position.set(
          pt.x + (idx % 2 === 0 ? 0.22 : -0.22),
          pt.y + 0.18,
          pt.z + (zOff > 0 ? 0.2 : -0.2),
        );
        g.add(flower);
      });
    }
    // Crossbars connecting front and back arches
    for (const ax of [-2.2, -1.3, 0, 1.3, 2.2]) {
      const ay = ax === 0 ? 4.15 : Math.abs(ax) > 2 ? 1.5 : 3.7;
      g.add(makeBox(0.14, 0.14, 2.8, archFrameMat, ax, ay, 0));
    }

    // Two flanking rows of Chrysanthemum flower pots (ดอกเก๊กฮวย)
    for (let i = 0; i < 6; i++) {
      const pz = -5.5 + i * 2.1;
      g.add(buildFlowerPot(regs, 0xfacc15, -3.1, 0, pz, 1.0));
      g.add(buildFlowerPot(regs, 0xfbbf24, 3.1, 0, pz, 1.0));
    }

    tagGroup(g, 'pink_arch', clickables);
    root.add(g);
  }

  // 7. EM Vegetable Plots (แปลงผักการใช้ EM)
  {
    const g = new THREE.Group();
    g.position.set(-11.5, 0, 6);

    const mainBed = buildVegetableBed(regs, 5.2, 4.4, 'em');
    mainBed.position.set(1.4, 0, 0);
    g.add(mainBed);

    const subBed1 = buildVegetableBed(regs, 3.0, 1.8, 'em');
    subBed1.position.set(-3.2, 0, -1.2);
    g.add(subBed1);

    const subBed2 = buildVegetableBed(regs, 3.0, 1.8, 'em');
    subBed2.position.set(-3.2, 0, 1.2);
    g.add(subBed2);

    // Cute "18" marker sign + EM drum
    const signTex = regs.createSignTexture(['18'], {
      bgColor: '#FDE68A',
      borderColor: '#92400E',
      textColor: '#1E293B',
      width: 128,
      height: 128,
      fontSize: 64,
    });
    const post = makeBox(0.1, 1.0, 0.1, regs.get('wood_trim'), -0.8, 0.5, 2.1);
    g.add(post);
    const numSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.65, 0.08),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.65 }),
    );
    numSign.position.set(-0.8, 1.1, 2.1);
    g.add(numSign);

    const emDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.05, 10),
      regs.get('em_drum_blue', { color: 0x0284c7, roughness: 0.45 }),
    );
    emDrum.position.set(-4.8, 0.525, 0);
    g.add(emDrum);

    tagGroup(g, 'em_plots', clickables);
    root.add(g);
  }

  // 8. Frog Pond + Blue Water Tank (บ่อกบ + ถังน้ำสีฟ้า)
  {
    const g = new THREE.Group();
    g.position.set(4.5, 0, -4);
    g.add(buildPondMesh(regs, 3.2, 2.1, true, false, animated));

    // Blue water tank nearby (just like the reference map)
    const tankMat = regs.get('water_tank_blue', { color: 0x3b82f6, roughness: 0.42 });
    const tankStandMat = regs.get('tank_stand', { color: 0x64748b, roughness: 0.65, metalness: 0.35 });
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.1, 10), tankMat);
    tank.position.set(-2.9, 1.45, 2.7);
    g.add(tank);
    const tankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.95, 0.3, 10), tankMat);
    tankCap.position.set(-2.9, 2.65, 2.7);
    g.add(tankCap);
    g.add(makeBox(1.8, 0.4, 1.8, tankStandMat, -2.9, 0.2, 2.7));

    tagGroup(g, 'frog_pond', clickables);
    root.add(g);
  }

  // 9. Center Fish Pond (บ่อปลา โซนกลาง)
  {
    const g = new THREE.Group();
    g.position.set(13, 0, -4);
    g.add(buildPondMesh(regs, 3.2, 2.3, false, true, animated));
    tagGroup(g, 'center_fish_pond', clickables);
    root.add(g);
  }

  // 10. Center-Right Vegetable Garden (แปลงปลูกผัก)
  {
    const g = new THREE.Group();
    g.position.set(11, 0, 6);
    const bigBed = buildVegetableBed(regs, 5.2, 4.2, 'mixed');
    bigBed.position.set(-1.3, 0, 0);
    g.add(bigBed);

    const sideBed1 = buildVegetableBed(regs, 3.0, 1.7, 'em');
    sideBed1.position.set(3.2, 0, -1.1);
    g.add(sideBed1);

    const sideBed2 = buildVegetableBed(regs, 3.0, 1.7, 'em');
    sideBed2.position.set(3.2, 0, 1.1);
    g.add(sideBed2);

    // Cute green watering can
    const canMat = regs.get('watering_can', { color: 0x10b981, roughness: 0.4, metalness: 0.2 });
    const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.46, 8), canMat);
    canBody.position.set(1.6, 0.23, 2.3);
    g.add(canBody);

    tagGroup(g, 'veg_garden', clickables);
    root.add(g);
  }

  // 11. Reception Gazebo (ซุ้มรับรอง - South-West)
  {
    const g = new THREE.Group();
    g.position.set(-11.5, 0, 17);
    const floorMat = regs.get('gazebo_floor', { color: 0xcbd5e1, roughness: 0.85 });
    const pillarMat = regs.get('gazebo_wood', { color: 0x8b5a2b, roughness: 0.8 });
    const roofMat = regs.get('gazebo_roof', { color: 0xd97706, roughness: 0.6 });

    g.add(makeBox(4.8, 0.35, 4.8, floorMat, 0, 0.175, 0));
    [
      [-2.0, -2.0],
      [2.0, -2.0],
      [-2.0, 2.0],
      [2.0, 2.0],
    ].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.7, 7), pillarMat);
      col.position.set(px, 1.7, pz);
      g.add(col);
    });
    // Two-tier low-poly pavilion roof
    const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 1.45, 4), roofMat);
    lowerRoof.rotation.y = Math.PI / 4;
    lowerRoof.position.y = 3.72;
    g.add(lowerRoof);
    const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.95, 4), roofMat);
    upperRoof.rotation.y = Math.PI / 4;
    upperRoof.position.y = 4.45;
    g.add(upperRoof);

    // Benches inside
    g.add(makeBox(2.6, 0.45, 0.55, pillarMat, 0, 0.58, -1.3));
    g.add(makeBox(2.6, 0.45, 0.55, pillarMat, 0, 0.58, 1.3));

    // Hanging ceiling lantern
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), regs.lanternBulbMaterial);
    bulb.position.set(0, 2.85, 0);
    g.add(bulb);

    tagGroup(g, 'gazebo', clickables);
    root.add(g);
  }

  // 12. Dragon's Blood Tea Bed (ชาเลือดมังกร)
  {
    const g = new THREE.Group();
    g.position.set(-19.5, 0, 17);
    g.add(buildVegetableBed(regs, 4.4, 2.8, 'tea'));
    g.add(buildFlowerPot(regs, 0x22c55e, -2.6, 0, 1.3, 0.95));
    g.add(buildFlowerPot(regs, 0x22c55e, 2.6, 0, -1.3, 0.95));
    tagGroup(g, 'dragon_tea', clickables);
    root.add(g);
  }

  // 13. Three Fish Ponds (บ่อปลาสามบ่อ - Far South-West)
  {
    const g = new THREE.Group();
    g.position.set(-27.5, 0, 14);
    [-5.2, 0, 5.2].forEach((pz, idx) => {
      const pond = buildPondMesh(regs, 2.6, 1.85, false, idx === 1, animated);
      pond.position.set(0, 0, pz);
      g.add(pond);
    });
    tagGroup(g, 'three_ponds', clickables);
    root.add(g);
  }

  // 14. Mango Grove & Windbreak Pines (ต้นมะม่วง)
  {
    const g = new THREE.Group();
    g.position.set(-27.5, 0, -1);
    const mango1 = buildLowPolyTree(regs, { type: 'mango', scale: 1.35 });
    mango1.position.set(0.6, 0, 1.2);
    g.add(mango1);

    const mango2 = buildLowPolyTree(regs, { type: 'mango', scale: 1.1 });
    mango2.position.set(-2.2, 0, -1.6);
    g.add(mango2);

    const pine1 = buildLowPolyTree(regs, { type: 'pine', scale: 1.45 });
    pine1.position.set(-2.4, 0, -5.2);
    g.add(pine1);

    const pine2 = buildLowPolyTree(regs, { type: 'pine', scale: 1.25 });
    pine2.position.set(1.2, 0, -5.5);
    g.add(pine2);

    tagGroup(g, 'mango_grove', clickables);
    root.add(g);
  }

  // 15. North Building Row (from Left to Right: Nursery, Compost, Pig Pen, Microbe Bank, Chicken Coop, Mushroom House, Old House, Restroom, Bamboo Trellis)
  // 15a. โรงเพาะชำ
  {
    const g = new THREE.Group();
    g.position.set(-29, 0, -15);
    g.add(
      buildStandardHouse(regs, {
        w: 4.4,
        h: 2.5,
        d: 4.2,
        wallColor: 0xe2e8f0,
        roofColor: 0x38bdf8,
        signLines: ['โรงเพาะชำ'],
      }),
    );
    const t1 = buildLowPolyTree(regs, { type: 'round', scale: 0.9 });
    t1.position.set(-3.1, 0, -1.2);
    g.add(t1);
    tagGroup(g, 'nursery', clickables);
    root.add(g);
  }

  // 15b. กองปุ๋ยหมัก
  {
    const g = new THREE.Group();
    g.position.set(-21.5, 0, -15);
    const wood = regs.get('compost_wood', { color: 0x8b5a2b, roughness: 0.9 });
    const compostSoil = regs.get('compost_soil', { color: 0x3b2618, roughness: 0.96 });
    g.add(makeBox(4.0, 0.85, 0.2, wood, 0, 0.425, -1.7));
    g.add(makeBox(0.2, 0.85, 3.4, wood, -1.9, 0.425, 0));
    g.add(makeBox(0.2, 0.85, 3.4, wood, 1.9, 0.425, 0));
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 0), compostSoil);
    mound.scale.set(1.25, 0.65, 1.05);
    mound.position.set(0, 0.55, 0);
    g.add(mound);
    // Shovel stuck into compost mound
    const shovelHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 5), wood);
    shovelHandle.position.set(0.65, 1.35, 0.4);
    shovelHandle.rotation.z = -0.35;
    g.add(shovelHandle);
    const shovelBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.36, 0.05),
      regs.get('metal_blade', { color: 0x94a3b8, roughness: 0.35, metalness: 0.75 }),
    );
    shovelBlade.position.set(0.4, 0.8, 0.4);
    shovelBlade.rotation.z = -0.35;
    g.add(shovelBlade);
    tagGroup(g, 'compost', clickables);
    root.add(g);
  }

  // 15c. คอกหมู (with adorable low-poly pink pigs!)
  {
    const g = new THREE.Group();
    g.position.set(-14, 0, -15);
    const redBarn = buildStandardHouse(regs, {
      w: 3.8,
      h: 2.3,
      d: 3.4,
      wallColor: 0xfef2f2,
      roofColor: 0xe11d48,
      signLines: ['คอกหมู'],
      hasWindows: true,
    });
    redBarn.position.set(0, 0, -0.7);
    g.add(redBarn);

    // Front fenced straw yard
    const fenceM = regs.get('fence_wood');
    g.add(makeBox(4.2, 0.65, 0.12, fenceM, 0, 0.325, 2.3));
    g.add(makeBox(0.12, 0.65, 2.0, fenceM, -2.05, 0.325, 1.35));
    g.add(makeBox(0.12, 0.65, 2.0, fenceM, 2.05, 0.325, 1.35));
    g.add(makeBox(4.0, 0.06, 2.0, regs.get('straw_floor', { color: 0xeab308, roughness: 0.94 }), 0, 0.03, 1.35));

    // Two cute pink pigs
    const pigPink = regs.get('pig_pink', { color: 0xf9a8d4, roughness: 0.62 });
    const snoutPink = regs.get('pig_snout', { color: 0xf472b6, roughness: 0.58 });
    [-0.9, 0.9].forEach((px, idx) => {
      const pig = new THREE.Group();
      pig.position.set(px, 0.06, 1.45);
      pig.rotation.y = idx === 0 ? 0.35 : -0.45;
      const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), pigPink);
      body.scale.set(1.0, 0.85, 1.3);
      body.position.y = 0.45;
      pig.add(body);
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), pigPink);
      head.position.set(0, 0.56, 0.55);
      pig.add(head);
      const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.14, 6), snoutPink);
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0, 0.5, 0.86);
      pig.add(snout);
      [-0.18, 0.18].forEach((lx) => {
        pig.add(makeBox(0.1, 0.24, 0.1, pigPink, lx, 0.12, 0.28));
        pig.add(makeBox(0.1, 0.24, 0.1, pigPink, lx, 0.12, -0.28));
      });
      g.add(pig);
      animated.push({
        update: (elapsed) => {
          pig.position.y = 0.06 + Math.abs(Math.sin(elapsed * 2.5 + idx * 1.4)) * 0.07;
        },
      });
    });

    tagGroup(g, 'pig_pen', clickables);
    root.add(g);
  }

  // 15d. ธนาคารจุลินทรีย์
  {
    const g = new THREE.Group();
    g.position.set(-6.5, 0, -15);
    g.add(
      buildStandardHouse(regs, {
        w: 4.2,
        h: 2.6,
        d: 3.8,
        wallColor: 0xf8fafc,
        roofColor: 0x0d9488,
        signLines: ['ธนาคารจุลินทรีย์'],
        hasPorch: true,
      }),
    );
    // Exterior microorganism fermentation jars
    const jarRed = regs.get('microbe_psb', { color: 0xe11d48, roughness: 0.25 });
    const jarGreen = regs.get('microbe_em', { color: 0x16a34a, roughness: 0.25 });
    [-1.4, -0.8, 0.8, 1.4].forEach((jx, idx) => {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.52, 8),
        idx % 2 === 0 ? jarRed : jarGreen,
      );
      jar.position.set(jx, 0.52, 2.35);
      g.add(jar);
    });
    tagGroup(g, 'microbe_bank', clickables);
    root.add(g);
  }

  // 15e. เล้าไก่ (with cute low-poly hens!)
  {
    const g = new THREE.Group();
    g.position.set(1, 0, -15);
    const coop = buildStandardHouse(regs, {
      w: 4.0,
      h: 2.2,
      d: 3.2,
      wallColor: 0xd6b88d,
      roofColor: 0x64748b,
      signLines: ['เล้าไก่'],
      hasWindows: true,
    });
    coop.position.set(0, 0, -0.6);
    g.add(coop);

    // Front chicken run + cute white/brown hens
    const henWhite = regs.get('hen_white', { color: 0xffffff, roughness: 0.72 });
    const henBrown = regs.get('hen_brown', { color: 0xd97706, roughness: 0.75 });
    const combRed = regs.get('comb_red', { color: 0xef4444, roughness: 0.5 });

    [-1.0, 0.1, 1.0].forEach((cx, idx) => {
      const hen = new THREE.Group();
      hen.position.set(cx, 0.04, 1.6 + (idx % 2) * 0.45);
      const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), idx === 1 ? henBrown : henWhite);
      body.scale.set(0.9, 0.9, 1.25);
      body.position.y = 0.24;
      hen.add(body);
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), idx === 1 ? henBrown : henWhite);
      head.position.set(0, 0.44, 0.22);
      hen.add(head);
      const comb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.12), combRed);
      comb.position.set(0, 0.57, 0.22);
      hen.add(comb);
      g.add(hen);

      animated.push({
        update: (elapsed) => {
          hen.rotation.x = Math.max(0, Math.sin(elapsed * 4 + idx * 2)) * 0.32;
        },
      });
    });
    tagGroup(g, 'chicken_coop', clickables);
    root.add(g);
  }

  // 15f. โรงเพาะเห็ด (ฟาร์มเห็ด)
  {
    const g = new THREE.Group();
    g.position.set(8.5, 0, -15);
    g.add(
      buildStandardHouse(regs, {
        w: 4.2,
        h: 2.4,
        d: 3.8,
        wallColor: 0xf1f5f9,
        roofColor: 0xdc2626,
        signLines: ['โรงเพาะเห็ด'],
      }),
    );
    // Cute red-capped mushroom sculptures out front
    const stemMat = regs.get('mush_stem', { color: 0xfef3c7, roughness: 0.72 });
    const capMat = regs.get('mush_cap', { color: 0xef4444, roughness: 0.55 });
    [
      [-1.5, 2.35, 1.0],
      [1.5, 2.35, 0.85],
      [1.95, 2.55, 0.6],
    ].forEach(([mx, mz, ms]) => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * ms, 0.22 * ms, 0.55 * ms, 7), stemMat);
      stem.position.set(mx, 0.275 * ms, mz);
      g.add(stem);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.45 * ms, 0.4 * ms, 8), capMat);
      cap.position.set(mx, 0.65 * ms, mz);
      g.add(cap);
    });
    tagGroup(g, 'mushroom_house', clickables);
    root.add(g);
  }

  // 15g. บ้านพักเก่า
  {
    const g = new THREE.Group();
    g.position.set(16, 0, -15);
    g.add(
      buildStandardHouse(regs, {
        w: 4.6,
        h: 2.7,
        d: 4.0,
        wallColor: 0xfef3c7,
        roofColor: 0x15803d,
        signLines: ['บ้านพักเก่า'],
        hasPorch: true,
      }),
    );
    g.add(buildFlowerPot(regs, 0xf97316, -2.0, 0.2, 2.55, 0.85));
    g.add(buildFlowerPot(regs, 0xf43f5e, 2.0, 0.2, 2.55, 0.85));
    tagGroup(g, 'old_house', clickables);
    root.add(g);
  }

  // 15h. ห้องน้ำ
  {
    const g = new THREE.Group();
    g.position.set(23, 0, -15);
    g.add(
      buildStandardHouse(regs, {
        w: 3.8,
        h: 2.5,
        d: 3.4,
        wallColor: 0xf8fafc,
        roofColor: 0x0284c7,
        signLines: ['ห้องน้ำ'],
        hasWindows: true,
      }),
    );
    tagGroup(g, 'restroom', clickables);
    root.add(g);
  }

  // 16. โครงปลูกผักไม้ไผ่ (Top-Right)
  {
    const g = new THREE.Group();
    g.position.set(29, 0, -15);
    const bambooMat = regs.get('bamboo_tan', { color: 0xc29b61, roughness: 0.72 });
    const vineMat = regs.get('vine_leaf', { color: 0x4ade80, roughness: 0.76 });
    const gourdMat = regs.get('gourd_green', { color: 0x84cc16, roughness: 0.55 });

    // Bamboo pergola posts & roof beams
    for (const bx of [-1.8, 1.8]) {
      for (const bz of [-1.8, 0, 1.8]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.1, 6), bambooMat);
        post.position.set(bx, 1.55, bz);
        g.add(post);
      }
    }
    for (let i = -2; i <= 2; i++) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.4, 6), bambooMat);
      beam.rotation.z = Math.PI / 2;
      beam.position.set(0, 3.08, i * 0.85);
      g.add(beam);
    }
    // Lush foliage canopy + hanging gourds
    const canopy = makeBox(3.9, 0.28, 3.9, vineMat, 0, 3.22, 0);
    g.add(canopy);
    [-0.9, 0.2, 1.0].forEach((gx, idx) => {
      const gourd = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 4, 6), gourdMat);
      gourd.position.set(gx, 2.7, (idx - 1) * 0.8);
      g.add(gourd);
    });
    g.add(buildVegetableBed(regs, 3.4, 3.4, 'mixed'));
    tagGroup(g, 'bamboo_trellis', clickables);
    root.add(g);
  }

  // 17. ต้นไม้ใหญ่ & แปลงผักขั้นบันได & แนวต้นทุเรียนเทศ (Right Zone)
  {
    const g = new THREE.Group();
    g.position.set(30.5, 0, -5);

    const bigTree = buildLowPolyTree(regs, {
      type: 'round',
      scale: 2.25,
      leafColors: [0x15803d, 0x22c55e, 0x166534],
    });
    g.add(bigTree);

    // Circular wooden bench around base
    const benchWood = regs.get('wood_trim');
    const bench = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.42, 8, 1, true), benchWood);
    bench.position.y = 0.22;
    g.add(bench);

    // Terraced vegetable rows just west of big tree (แปลงผัก top-right)
    const terrace1 = buildVegetableBed(regs, 4.2, 2.2, 'mixed');
    terrace1.position.set(-7.5, 0, -3.5);
    terrace1.rotation.y = -0.25;
    g.add(terrace1);

    // Row of Soursop trees (ต้นทุเรียนเทศ) along east fence
    for (let i = 0; i < 3; i++) {
      const soursop = buildLowPolyTree(regs, { type: 'soursop', scale: 1.05 });
      soursop.position.set(0.8, 0, 5.2 + i * 3.8);
      g.add(soursop);
    }

    tagGroup(g, 'big_tree', clickables);
    root.add(g);
  }

  // 18. คลองไส้ไก่ & สะพานไม้ & ต้นกล้วย & ป้ายแผนผัง (South-East)
  {
    const g = new THREE.Group();
    g.position.set(21, 0, 14);

    // S-curve canal bed + shimmering water ribbon
    const canalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(11, 0.14, -10),
      new THREE.Vector3(7, 0.14, -4),
      new THREE.Vector3(1.5, 0.14, 0.5),
      new THREE.Vector3(-4.5, 0.14, 3.2),
      new THREE.Vector3(-12.5, 0.14, 3.8),
    ]);
    const bankMat = regs.get('canal_bank', { color: 0xc29b61, roughness: 0.9 });
    const bankGeo = new THREE.TubeGeometry(canalCurve, 28, 1.75, 6, false);
    bankGeo.scale(1, 0.12, 1);
    const bankMesh = new THREE.Mesh(bankGeo, bankMat);
    bankMesh.position.y = 0.02;
    g.add(bankMesh);

    const waterGeo = new THREE.TubeGeometry(canalCurve, 28, 1.32, 6, false);
    waterGeo.scale(1, 0.08, 1);
    const canalWater = new THREE.Mesh(waterGeo, regs.waterMaterial);
    canalWater.position.y = 0.12;
    g.add(canalWater);

    // Cute wooden arch bridge across canal
    const bridgeWood = regs.get('wood_trim');
    const bridge = makeBox(2.2, 0.22, 4.2, bridgeWood, -1.5, 0.45, 2.0);
    bridge.rotation.y = 0.35;
    g.add(bridge);
    [-0.95, 0.95].forEach((bx) => {
      const rail = makeBox(0.12, 0.65, 4.2, bridgeWood, -1.5 + bx, 0.85, 2.0);
      rail.rotation.y = 0.35;
      g.add(rail);
    });

    // Map Signboard (ป้ายแผนผัง)
    const mapTex = regs.createSignTexture(['ป้ายแผนผัง'], {
      bgColor: '#C98A4B',
      borderColor: '#6D3E18',
      textColor: '#231205',
      width: 320,
      height: 128,
      fontSize: 48,
    });
    g.add(makeBox(0.16, 1.6, 0.16, bridgeWood, -4.8, 0.8, -0.5));
    const mapBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.85, 0.12),
      new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.7 }),
    );
    mapBoard.position.set(-4.8, 1.6, -0.5);
    mapBoard.rotation.y = -0.35;
    g.add(mapBoard);

    // Banana trees along canal bank (ต้นกล้วย)
    const b1 = buildLowPolyTree(regs, { type: 'banana', scale: 1.15 });
    b1.position.set(2.5, 0, -4.5);
    g.add(b1);
    const b2 = buildLowPolyTree(regs, { type: 'banana', scale: 1.0 });
    b2.position.set(-7.5, 0, 0.2);
    g.add(b2);

    tagGroup(g, 'khlong_sai_kai', clickables);
    root.add(g);
  }

  // 19. Street / Garden Lanterns across the entire learning center
  const lanternCoords: [number, number][] = [
    [-4.2, 22.0],
    [4.2, 22.0],
    [-4.2, 12.8],
    [4.2, 12.8],
    [-9.5, 13.5],
    [-20.5, 12.0],
    [9.5, 13.5],
    [20.0, 12.0],
    [-25.0, -10.5],
    [-14.0, -10.5],
    [-3.0, -10.5],
    [8.5, -10.5],
    [20.0, -10.5],
    [27.5, -10.5],
  ];
  lanternCoords.forEach(([lx, lz]) => {
    const lantern = buildStreetLantern(regs, lx, lz);
    lantern.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    root.add(lantern);
    lanternPositions.push(new THREE.Vector3(lx, 3.0, lz));
  });

  return { root, clickables, animated, lanternPositions };
}
