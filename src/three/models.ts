import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';

export interface VillageSceneHandles {
  root: THREE.Group;
  waterMaterial: THREE.MeshStandardMaterial;
  oceanMaterial: THREE.MeshStandardMaterial;
  // Mission 1: Microhydro (Basecamp Rinjani)
  boulderMesh: THREE.Group;
  waterwheel: THREE.Group;
  riceWaterMesh: THREE.Mesh;
  villageWindowMats: THREE.MeshStandardMaterial[];
  villageLampLights: THREE.PointLight[];
  // Mission 2: Solar School (Atap Sekolah)
  schoolWindowMat: THREE.MeshStandardMaterial;
  schoolSolarPivot: THREE.Group;
  schoolSolarDustMat: THREE.MeshStandardMaterial;
  schoolShadeTree: THREE.Group;
  // Mission 3: Coastal Wind & Harbor (Desa Pesisir)
  windRigGroup: THREE.Group;
  windTowerMesh: THREE.Mesh;
  windHeadGroup: THREE.Group;
  windBlades: THREE.Group;
  fishingBoat: THREE.Group;
  fishCoolerWindowMat: THREE.MeshStandardMaterial;
  // Hero Expedition Camp & Mission 5 Microgrid Hub
  solarPanelPivot: THREE.Group;
  solarDustMat: THREE.MeshStandardMaterial;
  shadeTreeGroup: THREE.Group;
  tentLanternMat: THREE.MeshStandardMaterial;
  tentLight: THREE.PointLight;
  campfireFlames: THREE.Group;
  campfireLight: THREE.PointLight;
  batteryBarMats: THREE.MeshStandardMaterial[];
  gridStatusMat: THREE.MeshStandardMaterial;
  powerLineMat: THREE.MeshStandardMaterial;
  // Mission 4: Biomass Farm (Peternakan)
  biogasDome: THREE.Mesh;
  biogasLeakGroup: THREE.Group;
  biogasFlameMat: THREE.MeshStandardMaterial;
  farmWindowMat: THREE.MeshStandardMaterial;
  // Mission 6: Balai Pulau (Summit) & Puskesmas
  balaiWindowMat: THREE.MeshStandardMaterial;
  puskesmasWindowMat: THREE.MeshStandardMaterial;
  // Sky, wildlife & living energy flow
  sunMesh: THREE.Mesh;
  cloudsGroup: THREE.Group;
  flagGroup: THREE.Group;
  soaringBirds: {
    group: THREE.Group;
    leftWing: THREE.Object3D;
    rightWing: THREE.Object3D;
    radius: number;
    speed: number;
    height: number;
    phase: number;
    centerX: number;
    centerZ: number;
  }[];
  campfireEmbers: {
    mesh: THREE.Mesh;
    offset: number;
    speed: number;
    swayRadius: number;
    angleOffset: number;
  }[];
  powerPulses: {
    mesh: THREE.Mesh;
    curve: THREE.QuadraticBezierCurve3;
    offset: number;
    speed: number;
  }[];
}

/**
 * Deterministic terrain elevation helper so every prop sits flush on Pulau ENERGENZ.
 */
export function groundHeightAt(x: number, z: number): number {
  const distFromCenter = Math.hypot(x, z);
  let h = 0;

  // Gentle island foothills around north/west perimeter
  if (distFromCenter > 15 && !(x > 8.5 && z < 4.5)) {
    h += Math.sin(x * 0.14) * Math.cos(z * 0.14) * 1.1 + (distFromCenter - 15) * 0.14;
  }

  // Slight coastal breeze bluff at northeast (between school & pier)
  const bluffDist = Math.hypot(x - 7.4, z + 5.2);
  if (bluffDist < 5.5) {
    h += Math.cos((bluffDist / 5.5) * (Math.PI / 2)) * 0.65;
  }

  // Carve winding mountain river channel near x = -4.5
  const riverCenterX = -4.5 + Math.sin(-z * 0.18) * 1.05;
  const riverDist = Math.abs(x - riverCenterX);
  if (riverDist < 2.15) {
    h -= (1 - riverDist / 2.15) * 0.68;
  }

  // Carve Northeast / East coastal ocean bay (Desa Pesisir harbor) with organic curved shore
  const shoreCurveX = x + Math.sin(z * 0.42) * 0.85;
  const bayBlendX = THREE.MathUtils.smoothstep(shoreCurveX, 9.1, 13.4);
  const bayBlendZ = 1 - THREE.MathUtils.smoothstep(z, -1.2, 4.4);
  const bayFactor = bayBlendX * bayBlendZ;
  if (bayFactor > 0) {
    h -= bayFactor * 1.45;
  }

  return h;
}

function addContactShadow(
  parent: THREE.Object3D,
  tex: THREE.CanvasTexture,
  radius: number,
  yOffset = 0.02,
) {
  const geo = new THREE.CircleGeometry(radius, 20);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(geo, mat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = yOffset;
  parent.add(disc);
}

/**
 * Composite 6-part village house pivoted at bottom-center.
 */
function createVillageHouse(
  tex: ProceduralTextureSet,
  windowMat: THREE.MeshStandardMaterial,
  roofColor: number,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9, metalness: 0.05 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.84, metalness: 0.02 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.66, metalness: 0.08 });
  const trimMat = new THREE.MeshStandardMaterial({ map: tex.woodGrain, roughness: 0.78, metalness: 0.05 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.24, 1.4), baseMat);
  plinth.position.y = 0.12;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 1.2), wallMat);
  body.position.y = 0.715;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.24, 0.78, 4), roofMat);
  roof.position.y = 1.56;
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.08, 1, 0.9);
  roof.castShadow = true;
  g.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.06), trimMat);
  door.position.set(-0.24, 0.52, 0.61);
  g.add(door);

  const winFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.06), windowMat);
  winFront.position.set(0.32, 0.76, 0.61);
  g.add(winFront);

  const winSide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.42), windowMat);
  winSide.position.set(0.76, 0.76, 0);
  g.add(winSide);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.22), baseMat);
  chimney.position.set(0.4, 1.62, -0.25);
  g.add(chimney);

  addContactShadow(g, tex.contactShadow, 1.25);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Composite 7-part Indonesian Balai Pulau / Pendopo pavilion for Mission 6 (Summit Pulau).
 */
function createBalaiPendopo(
  tex: ProceduralTextureSet,
  windowMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
  const timberMat = new THREE.MeshStandardMaterial({ map: tex.woodGrain, roughness: 0.76, metalness: 0.04 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.62, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd23f,
    emissive: 0xffd23f,
    emissiveIntensity: 0.55,
    roughness: 0.3,
    metalness: 0.5,
  });

  // Stepped stone plaza
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 2.8), stoneMat);
  step1.position.y = 0.11;
  step1.receiveShadow = true;
  g.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.18, 2.25), stoneMat);
  step2.position.y = 0.31;
  step2.receiveShadow = true;
  g.add(step2);

  // 4 carved corner timber pillars
  const pillarOffsets: [number, number][] = [
    [-1.05, -0.85],
    [1.05, -0.85],
    [-1.05, 0.85],
    [1.05, 0.85],
  ];
  for (const [px, pz] of pillarOffsets) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.35, 8), timberMat);
    pillar.position.set(px, 1.07, pz);
    pillar.castShadow = true;
    g.add(pillar);
  }

  // Warm glowing inner meeting chamber
  const core = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.95, 1.2), windowMat);
  core.position.y = 0.88;
  g.add(core);

  // Lower wide pendopo roof skirt
  const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 0.72, 4), roofMat);
  lowerRoof.position.y = 2.02;
  lowerRoof.rotation.y = Math.PI / 4;
  lowerRoof.scale.set(1.06, 1, 0.92);
  lowerRoof.castShadow = true;
  g.add(lowerRoof);

  // Upper joglo tiered roof crown
  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.72, 4), roofMat);
  upperRoof.position.y = 2.58;
  upperRoof.rotation.y = Math.PI / 4;
  upperRoof.castShadow = true;
  g.add(upperRoof);

  // Golden summit finial lantern
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
  finial.position.y = 3.04;
  g.add(finial);

  addContactShadow(g, tex.contactShadow, 2.0);
  return g;
}

/**
 * Composite 7-part dairy cow for Mission 4 (Peternakan Warga).
 */
function createDairyCow(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  const spotMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.75 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.42, 0.36), whiteMat);
  torso.position.y = 0.5;
  torso.castShadow = true;
  g.add(torso);

  const spot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.38), spotMat);
  spot.position.set(0.06, 0.54, 0);
  g.add(spot);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.24), whiteMat);
  head.position.set(0.46, 0.62, 0);
  g.add(head);

  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.22), noseMat);
  muzzle.position.set(0.62, 0.57, 0);
  g.add(muzzle);

  const legOffsets: [number, number][] = [
    [-0.24, -0.11],
    [-0.24, 0.11],
    [0.24, -0.11],
    [0.24, 0.11],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.09), spotMat);
    leg.position.set(lx, 0.16, lz);
    g.add(leg);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Composite 6-part traditional coastal fishing boat (Perahu Nelayan) for Mission 3.
 */
function createFishingBoat(tex: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.52, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.woodGrain, roughness: 0.78 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.36, 0.78), hullMat);
  hull.position.y = 0.18;
  hull.castShadow = true;
  g.add(hull);

  // Tapered bow prow
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.65, 4), hullMat);
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.x = Math.PI / 4;
  bow.scale.set(0.6, 1, 1.0);
  bow.position.set(1.22, 0.22, 0);
  g.add(bow);

  // Yellow gunwale stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.08, 0.82), trimMat);
  stripe.position.y = 0.36;
  g.add(stripe);

  // Wooden deck & wheelhouse cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 0.58), cabinMat);
  cabin.position.set(-0.22, 0.6, 0);
  g.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.68), woodMat);
  roof.position.set(-0.22, 0.9, 0);
  g.add(roof);

  // Wooden mast
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.3, 6), woodMat);
  mast.position.set(0.45, 0.95, 0);
  g.add(mast);

  return g;
}

/**
 * Overhead power cable sag curve between two 3D pole tops.
 */
function createPowerCable(
  from: THREE.Vector3,
  to: THREE.Vector3,
  mat: THREE.MeshStandardMaterial,
): { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3 } {
  const mid = from.clone().lerp(to, 0.5);
  mid.y -= 0.42;
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  const geo = new THREE.TubeGeometry(curve, 12, 0.025, 5, false);
  return { mesh: new THREE.Mesh(geo, mat), curve };
}

/**
 * Composite 3-part coastal seabird with articulated flapping wings.
 */
function createSoaringBird(bodyMat: THREE.MeshStandardMaterial, wingMat: THREE.MeshStandardMaterial) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 5), bodyMat);
  body.rotation.x = Math.PI / 2;
  group.add(body);

  const leftWing = new THREE.Group();
  const lBlade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.12), wingMat);
  lBlade.position.x = -0.19;
  leftWing.add(lBlade);

  const rightWing = new THREE.Group();
  const rBlade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.12), wingMat);
  rBlade.position.x = 0.19;
  rightWing.add(rBlade);

  group.add(leftWing, rightWing);
  return { group, leftWing, rightWing };
}

export function buildEnergenzVillage(
  tex: ProceduralTextureSet,
  isSoftwareGl: boolean,
): VillageSceneHandles {
  const root = new THREE.Group();

  // --- 1. Sculpted Vertex-Colored Pulau ENERGENZ Terrain ---
  const valleyGeo = new THREE.PlaneGeometry(76, 76, 48, 48);
  const pos = valleyGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i); // becomes -Z after rotation
    const z = -y;
    const h = groundHeightAt(x, z);
    pos.setZ(i, h);

    // Biome vertex coloring: lush meadow, warm coastal sand, riverbed stones, village footpath
    const riverCenterX = -4.5 + Math.sin(-z * 0.18) * 1.05;
    const riverDist = Math.abs(x - riverCenterX);
    const isBeach = x > 8.1 && z < 2.2 && h < 0.22;
    const isPath =
      (Math.abs(z - 1.35) < 0.95 && x > -7.8 && x < 7.8) ||
      (Math.abs(x - 3.6) < 0.85 && z > -3.5 && z < 3.4);

    if (h < -0.25 && x > 8.5) {
      cTmp.setHex(0x0d5c86); // underwater coastal sandbed
    } else if (isBeach) {
      cTmp.setHex(0xdcc292); // warm golden beach sand at Desa Pesisir
    } else if (riverDist < 2.1) {
      cTmp.setHex(0x4b6358); // mossy river bank pebbles
    } else if (isPath) {
      cTmp.setHex(0x8d795b); // compact island footpath
    } else if (h > 1.2) {
      cTmp.setHex(0x28563c); // deeper highland foothills green
    } else {
      cTmp.setHex(0x34764c); // vibrant tropical island valley grass
    }

    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }
  valleyGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  valleyGeo.computeVertexNormals();

  const groundMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.02,
    bumpMap: tex.terrainBump,
    bumpScale: 0.16,
  });
  const terrainMesh = new THREE.Mesh(valleyGeo, groundMat);
  terrainMesh.rotation.x = -Math.PI / 2;
  terrainMesh.receiveShadow = true;
  root.add(terrainMesh);

  // Shimmering Coastal Ocean Bay (Northeast / East side of Pulau ENERGENZ)
  const oceanMaterial = new THREE.MeshStandardMaterial({
    map: tex.oceanRipple,
    color: 0xffffff,
    roughness: 0.18,
    metalness: 0.22,
  });
  const oceanPlane = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), oceanMaterial);
  oceanPlane.rotation.x = -Math.PI / 2;
  oceanPlane.position.set(22.5, -0.26, -8.5);
  root.add(oceanPlane);

  // Layered Gunung Rinjani Sunrise Mountains in background
  const mountainMat = new THREE.MeshStandardMaterial({
    color: 0x263863,
    roughness: 0.92,
    metalness: 0.04,
  });
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: 0x384d7e,
    roughness: 0.88,
    metalness: 0.04,
  });
  const peakCapMat = new THREE.MeshStandardMaterial({
    color: 0xfad29e,
    roughness: 0.68,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const mountainSpecs = [
    { x: -16.5, z: -24, r: 10.5, h: 12.8 },
    { x: -3.2, z: -28.5, r: 14.0, h: 17.2 },
    { x: 10.8, z: -25.5, r: 11.4, h: 14.0 },
    { x: 23.5, z: -22, r: 9.8, h: 10.5 },
    { x: -24.5, z: -15.5, r: 9.5, h: 10.4 },
  ];
  for (const m of mountainSpecs) {
    const mGroup = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(m.r, m.h, 7), mountainMat);
    body.position.y = m.h * 0.45;
    mGroup.add(body);
    const shoulder = new THREE.Mesh(new THREE.ConeGeometry(m.r * 0.65, m.h * 0.65, 6), ridgeMat);
    shoulder.position.set(m.r * 0.28, m.h * 0.28, m.r * 0.2);
    mGroup.add(shoulder);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(m.r * 0.365, m.h * 0.34, 7), peakCapMat);
    cap.position.y = m.h * 0.798;
    mGroup.add(cap);
    mGroup.position.set(m.x, -0.4, m.z);
    root.add(mGroup);
  }

  // Warm Sunrise Orb in mountain saddle
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xffe066, fog: false });
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(3.2, 20, 16), sunMat);
  sunMesh.position.set(4.2, 11.4, -34);
  root.add(sunMesh);

  // Floating Sunrise Clouds (controlled by weather)
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfff1db, roughness: 0.95, metalness: 0 });
  const cloudPositions = [
    [-11, 10.5, -18],
    [2, 11.4, -20],
    [13, 10.2, -16],
    [-4, 12.2, -12],
  ];
  for (const [cx, cy, cz] of cloudPositions) {
    const c = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), cloudMat);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), cloudMat);
    p2.position.set(1.2, -0.2, 0.1);
    const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), cloudMat);
    p3.position.set(-1.1, -0.25, 0.15);
    c.add(p1, p2, p3);
    c.scale.set(1.4, 0.62, 0.9);
    c.position.set(cx, cy, cz);
    cloudsGroup.add(c);
  }
  root.add(cloudsGroup);

  // Soaring coastal seabirds circling above Pulau ENERGENZ
  const birdBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  const birdWingMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
  const birdSpecs = [
    { radius: 8.6, speed: 0.32, height: 7.4, phase: 0.4, centerX: 0.5, centerZ: -2.0 },
    { radius: 6.4, speed: 0.38, height: 8.3, phase: 2.5, centerX: 1.8, centerZ: -3.2 },
    { radius: 10.2, speed: 0.27, height: 6.8, phase: 4.3, centerX: -1.2, centerZ: -1.4 },
  ];
  const soaringBirds = birdSpecs.map((spec) => {
    const bird = createSoaringBird(birdBodyMat, birdWingMat);
    bird.group.position.set(
      spec.centerX + Math.cos(spec.phase) * spec.radius,
      spec.height,
      spec.centerZ + Math.sin(spec.phase) * spec.radius,
    );
    root.add(bird.group);
    return { ...bird, ...spec };
  });

  // --- 2. Flowing Mountain River & Wooden Footbridge ---
  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.8, -0.15, -16),
    new THREE.Vector3(-4.6, -0.16, -7),
    new THREE.Vector3(-4.2, -0.18, 0),
    new THREE.Vector3(-5.1, -0.18, 7),
    new THREE.Vector3(-3.8, -0.18, 15),
  ]);
  const riverGeo = new THREE.TubeGeometry(riverCurve, 44, 1.35, 8, false);
  riverGeo.scale(1, 0.14, 1);
  const waterMaterial = new THREE.MeshStandardMaterial({
    map: tex.waterRipple,
    color: 0xffffff,
    roughness: 0.2,
    metalness: 0.18,
  });
  const riverMesh = new THREE.Mesh(riverGeo, waterMaterial);
  riverMesh.position.y = -0.12;
  root.add(riverMesh);

  // Shared materials
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88, metalness: 0.08 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.34, metalness: 0.78 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.82 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.woodGrain, roughness: 0.76, metalness: 0.04 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92, metalness: 0.06 });

  // Wooden Footbridge crossing river (connects Balai Pulau & Village)
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(-4.35, 0.05, 1.35);
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.12, 1.05), woodMat);
  bridgeDeck.position.y = 0.26;
  bridgeDeck.castShadow = true;
  bridgeGroup.add(bridgeDeck);
  for (const rz of [-0.46, 0.46]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.07, 0.07), woodMat);
    rail.position.set(0, 0.66, rz);
    bridgeGroup.add(rail);
    for (const px of [-1.4, 0, 1.4]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.09), woodMat);
      post.position.set(px, 0.44, rz);
      bridgeGroup.add(post);
    }
  }
  root.add(bridgeGroup);

  // Instanced Multi-Tier Layered Pine Forest around perimeter (2-tier foliage + trunk)
  const treeCoords: [number, number][] = [
    [-12, -10], [-14, -6], [-11, -2], [-13, 3], [-12, 8], [-10, 12],
    [-8, -13], [-1, -13], [4, -14], [9, -13], [-9, -8], [-15, -1],
    [-14, 6], [13.5, 4.5], [13, 9.5], [9, 13], [3, 13], [11.5, 7.2],
    [6, 12], [-2, -11], [2, -12], [6.5, -11.5], [-10, 5.5], [-9, 10],
    [-13, -12], [11, 12], [-7, 13], [0, 14], [14, 7.5], [-11, -6.5],
  ];
  const treeCount = treeCoords.length;
  const trunkGeo = new THREE.CylinderGeometry(0.11, 0.17, 0.95, 7);
  trunkGeo.translate(0, 0.475, 0);
  const crownLowGeo = new THREE.ConeGeometry(0.84, 1.45, 7);
  crownLowGeo.translate(0, 1.38, 0);
  const crownHighGeo = new THREE.ConeGeometry(0.62, 1.35, 7);
  crownHighGeo.translate(0, 2.22, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.9 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const crownsLow = new THREE.InstancedMesh(crownLowGeo, crownMat, treeCount);
  const crownsHigh = new THREE.InstancedMesh(crownHighGeo, crownMat, treeCount);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  for (let i = 0; i < treeCount; i++) {
    const [tx, tz] = treeCoords[i];
    const ty = Math.max(0, groundHeightAt(tx, tz));
    const scale = 0.84 + ((i * 19) % 30) / 100;
    dummy.position.set(tx, ty - 0.05, tz);
    dummy.rotation.y = (i * 1.1) % (Math.PI * 2);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crownsLow.setMatrixAt(i, dummy.matrix);
    crownsHigh.setMatrixAt(i, dummy.matrix);
    tint.setHSL(0.36 + ((i % 5) - 2) * 0.015, 0.46, 0.23 + (i % 4) * 0.03);
    crownsLow.setColorAt(i, tint);
    tint.offsetHSL(0.01, 0.03, 0.05);
    crownsHigh.setColorAt(i, tint);
  }
  trunks.computeBoundingSphere();
  crownsLow.computeBoundingSphere();
  crownsHigh.computeBoundingSphere();
  root.add(trunks, crownsLow, crownsHigh);

  // --- 3. MISSION 1 SECTOR: BASECAMP RINJANI MICROHYDRO & SAWAH (West River, x ~ -4.3, z ~ -1.6) ---
  const hydroGroup = new THREE.Group();
  hydroGroup.position.set(-4.3, 0, -1.6);

  // Intake weir + settling basin (Bak Pengendap)
  const intakeBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 1.1), concreteMat);
  intakeBase.position.set(-0.2, 0.2, -2.55);
  hydroGroup.add(intakeBase);

  const settlingBasin = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.14, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.22 }),
  );
  settlingBasin.position.set(-0.2, 0.47, -2.55);
  hydroGroup.add(settlingBasin);

  // Sloped steel Penstock pipe (Pipa Pesat)
  const penstock = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.35, 12), steelMat);
  penstock.position.set(0.38, 0.52, -1.4);
  penstock.rotation.x = Math.PI / 2.6;
  penstock.castShadow = true;
  hydroGroup.add(penstock);

  // Powerhouse shelter + control panel cabinet
  const powerhouse = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.15, 1.35), concreteMat);
  powerhouse.position.set(1.48, 0.575, 0);
  powerhouse.castShadow = true;
  hydroGroup.add(powerhouse);
  const phRoof = new THREE.Mesh(
    new THREE.BoxGeometry(1.82, 0.16, 1.56),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 }),
  );
  phRoof.position.set(1.48, 1.23, 0);
  hydroGroup.add(phRoof);

  // Control panel box on powerhouse wall
  const controlBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.54, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.5 }),
  );
  controlBox.position.set(1.48, 0.65, 0.72);
  hydroGroup.add(controlBox);

  // Generator copper unit
  const genUnit = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.62, 14), copperMat);
  genUnit.rotation.z = Math.PI / 2;
  genUnit.position.set(0.62, 0.55, 0);
  hydroGroup.add(genUnit);

  // Composite 8-blade Waterwheel Turbine
  const waterwheel = new THREE.Group();
  waterwheel.position.set(0.05, 0.55, 0);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.46, 12), steelMat);
  hub.rotation.z = Math.PI / 2;
  waterwheel.add(hub);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.06, 8, 20), woodMat);
  rim.rotation.y = Math.PI / 2;
  waterwheel.add(rim);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.58, 0.07), woodMat);
    blade.position.set(0, Math.cos(angle) * 0.56, Math.sin(angle) * 0.56);
    blade.rotation.x = angle;
    waterwheel.add(blade);
  }
  hydroGroup.add(waterwheel);

  // Removable Obstructing Boulder (3-rock composite cluster)
  const boulderMesh = new THREE.Group();
  const rMain = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), rockMat);
  rMain.position.y = 0.52;
  rMain.scale.set(1.2, 0.85, 1.0);
  const rSide = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), rockMat);
  rSide.position.set(0.5, 0.34, 0.25);
  const rSmall = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), rockMat);
  rSmall.position.set(-0.48, 0.24, 0.3);
  boulderMesh.add(rMain, rSide, rSmall);
  boulderMesh.position.set(-0.1, -0.05, -1.9);
  hydroGroup.add(boulderMesh);

  // Terraced Rice Paddies (Sawah) beside river
  const paddyFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.24, 2.6),
    new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.92 }),
  );
  paddyFrame.position.set(-3.2, 0.12, 1.3);
  hydroGroup.add(paddyFrame);

  const riceWaterMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.05, 0.14, 2.25),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.22, metalness: 0.15 }),
  );
  riceWaterMesh.position.set(-3.2, 0.24, 1.3);
  hydroGroup.add(riceWaterMesh);

  const stalkMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.8 });
  for (let row = -0.8; row <= 0.8; row += 0.4) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.22, 0.12), stalkMat);
    strip.position.set(-3.2, 0.36, 1.3 + row);
    hydroGroup.add(strip);
  }
  root.add(hydroGroup);

  // Village Houses & Basecamp Lamp Post (glow with villageLightLevel)
  const villageWindowMats: THREE.MeshStandardMaterial[] = [];
  const villageLampLights: THREE.PointLight[] = [];
  const houseSpecs = [
    { x: -1.5, z: 2.0, ry: 0.35, roof: 0xb45309, scale: 0.92 },
    { x: -1.6, z: -2.2, ry: -0.25, roof: 0x9a3412, scale: 0.82 },
  ];
  for (const h of houseSpecs) {
    const winMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0xffd23f,
      emissiveIntensity: 0.15,
      roughness: 0.3,
    });
    villageWindowMats.push(winMat);
    const house = createVillageHouse(tex, winMat, h.roof, h.scale);
    house.position.set(h.x, groundHeightAt(h.x, h.z), h.z);
    house.rotation.y = h.ry;
    root.add(house);

    if (!isSoftwareGl) {
      const pt = new THREE.PointLight(0xffd23f, 0.2, 6, 2);
      pt.position.set(h.x, groundHeightAt(h.x, h.z) + 1.4, h.z + 0.8);
      root.add(pt);
      villageLampLights.push(pt);
    }
  }

  // --- 4. MISSION 2 SECTOR: SEKOLAH DESA & INTERACTIVE ROOFTOP SOLAR (North-Center-East, x ~ 4.3, z ~ -3.4) ---
  const schoolSector = new THREE.Group();
  const scX = 4.3;
  const scZ = -3.4;
  schoolSector.position.set(scX, groundHeightAt(scX, scZ), scZ);

  const schoolWindowMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0xffe066,
    emissiveIntensity: 0.25,
    roughness: 0.3,
  });

  // Composite 8-part Indonesian Village Schoolhouse
  const schoolPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.24, 2.3), concreteMat);
  schoolPlinth.position.y = 0.12;
  schoolSector.add(schoolPlinth);

  const scWall = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.45, 1.9),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.84 }),
  );
  scWall.position.y = 0.96;
  scWall.castShadow = true;
  schoolSector.add(scWall);

  // Veranda timber columns
  for (const cx of [-1.45, -0.5, 0.5, 1.45]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.4, 8), woodMat);
    col.position.set(cx, 0.94, 1.06);
    schoolSector.add(col);
  }

  const scRoof = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 0.24, 2.45),
    new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.58 }),
  );
  scRoof.position.y = 1.78;
  scRoof.castShadow = true;
  schoolSector.add(scRoof);

  // Glowing classroom windows + wooden door
  const scDoor = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.82, 0.08), woodMat);
  scDoor.position.set(0, 0.65, 0.96);
  const scWin1 = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.55, 0.08), schoolWindowMat);
  scWin1.position.set(-0.98, 1.02, 0.96);
  const scWin2 = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.55, 0.08), schoolWindowMat);
  scWin2.position.set(0.98, 1.02, 0.96);
  schoolSector.add(scDoor, scWin1, scWin2);

  // Indonesian Flagpole (Merah-Putih) in schoolyard with wind-fluttering pivot
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.75, 8), steelMat);
  flagPole.position.set(-2.15, 1.38, 1.15);
  schoolSector.add(flagPole);
  const flagGroup = new THREE.Group();
  flagGroup.position.set(-2.15, 2.51, 1.15);
  const flagRed = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.18, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 }),
  );
  flagRed.position.set(0.28, 0.09, 0);
  const flagWhite = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.18, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }),
  );
  flagWhite.position.set(0.28, -0.09, 0);
  flagGroup.add(flagRed, flagWhite);
  schoolSector.add(flagGroup);

  // Interactive Pivoting Rooftop Solar Panel Array (Mission 2 live tilt + dust overlay!)
  const schoolSolarPivot = new THREE.Group();
  schoolSolarPivot.position.set(0, 2.02, 0.05);
  const scFrame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 1.38), steelMat);
  schoolSolarPivot.add(scFrame);
  const scCells = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.09, 1.24),
    new THREE.MeshStandardMaterial({
      map: tex.solarGrid,
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.34,
    }),
  );
  scCells.position.y = 0.01;
  schoolSolarPivot.add(scCells);
  const schoolSolarDustMat = new THREE.MeshStandardMaterial({
    color: 0xd6b588,
    roughness: 0.96,
    transparent: true,
    opacity: 0.05,
    depthWrite: false,
  });
  const scDust = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.24), schoolSolarDustMat);
  scDust.rotation.x = -Math.PI / 2;
  scDust.position.y = 0.065;
  schoolSolarPivot.add(scDust);
  schoolSolarPivot.rotation.x = THREE.MathUtils.degToRad(24);
  schoolSector.add(schoolSolarPivot);

  // Movable Shade Tree beside Sekolah Desa (moves closer/farther with solarShade in Misi 2!)
  const schoolShadeTree = new THREE.Group();
  const scTreeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.9, 8), trunkMat);
  scTreeTrunk.position.y = 0.95;
  const scFoliage1 = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.12, 1),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 }),
  );
  scFoliage1.position.y = 2.45;
  const scFoliage2 = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.78, 1),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.88 }),
  );
  scFoliage2.position.set(-0.55, 2.15, 0.28);
  schoolShadeTree.add(scTreeTrunk, scFoliage1, scFoliage2);
  schoolShadeTree.position.set(2.9, 0, 1.1);
  schoolSector.add(schoolShadeTree);

  addContactShadow(schoolSector, tex.contactShadow, 2.35);
  root.add(schoolSector);

  // --- 5. MISSION 3 SECTOR: DESA PESISIR — WIND TURBINE, WOODEN PIER, BOAT & FISH COOLER ---
  const coastalSector = new THREE.Group();
  coastalSector.position.set(8.6, 0, -5.0);

  // Wind Turbine Composite Assembly (movable between open harbor point & sheltered inland spot!)
  const windRigGroup = new THREE.Group();
  windRigGroup.position.set(0.3, groundHeightAt(8.9, -6.0), -1.0);

  const windPad = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.26, 12), concreteMat);
  windPad.position.y = 0.13;
  windRigGroup.add(windPad);

  const whiteMetalMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.55 });
  const accentMintMat = new THREE.MeshStandardMaterial({ color: 0x2ee6a6, roughness: 0.32, metalness: 0.35 });

  const towerGeo = new THREE.CylinderGeometry(0.11, 0.21, 1.0, 12);
  towerGeo.translate(0, 0.5, 0);
  const windTowerMesh = new THREE.Mesh(towerGeo, whiteMetalMat);
  windTowerMesh.position.y = 0.22;
  windTowerMesh.scale.y = 3.5;
  windTowerMesh.castShadow = true;
  windRigGroup.add(windTowerMesh);

  const windHeadGroup = new THREE.Group();
  windHeadGroup.position.y = 3.72;
  const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.98), whiteMetalMat);
  windHeadGroup.add(nacelle);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.11, 0.64), accentMintMat);
  stripe.position.y = 0.08;
  windHeadGroup.add(stripe);

  const windBlades = new THREE.Group();
  windBlades.position.set(0, 0, 0.56);
  const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 12), accentMintMat);
  noseCone.rotation.x = Math.PI / 2;
  noseCone.position.z = 0.12;
  windBlades.add(noseCone);

  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i / 3) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.72, 0.045), whiteMetalMat);
    blade.position.y = 0.88;
    blade.rotation.y = 0.18;
    blade.castShadow = true;
    arm.add(blade);
    windBlades.add(arm);
  }
  windHeadGroup.add(windBlades);
  windRigGroup.add(windHeadGroup);
  addContactShadow(windRigGroup, tex.contactShadow, 1.05);
  coastalSector.add(windRigGroup);

  // Wooden Harbor Pier (Dermaga Nelayan) jutting over coastal bay
  const pierGroup = new THREE.Group();
  pierGroup.position.set(3.2, 0.02, 0.25);
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 1.05), woodMat);
  pierDeck.position.y = 0.14;
  pierDeck.castShadow = true;
  pierGroup.add(pierDeck);
  for (const px of [-1.4, -0.45, 0.5, 1.45]) {
    for (const pz of [-0.42, 0.42]) {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.95, 7), woodMat);
      piling.position.set(px, -0.22, pz);
      pierGroup.add(piling);
    }
  }
  coastalSector.add(pierGroup);

  // Bobbing Fishing Boat (Perahu Nelayan) moored beside pier
  const fishingBoat = createFishingBoat(tex);
  fishingBoat.position.set(4.1, -0.22, 1.65);
  fishingBoat.rotation.y = -0.35;
  coastalSector.add(fishingBoat);

  // Coastal Fish Cold-Storage Building (Gudang Pendingin Ikan)
  const fishCoolerWindowMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });
  const coolerGroup = new THREE.Group();
  const fcX = 0.55;
  const fcZ = 2.0;
  coolerGroup.position.set(fcX, Math.max(0, groundHeightAt(8.6 + fcX, -5.0 + fcZ)), fcZ);
  const coolerBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 1.18, 1.45),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, metalness: 0.12 }),
  );
  coolerBody.position.y = 0.59;
  coolerBody.castShadow = true;
  coolerGroup.add(coolerBody);
  const coolerRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.16, 1.62),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.48 }),
  );
  coolerRoof.position.y = 1.26;
  coolerGroup.add(coolerRoof);
  // Roof chiller condenser box + glowing ice-blue indicator window
  const chillerUnit = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.52), steelMat);
  chillerUnit.position.set(0.38, 1.5, 0);
  coolerGroup.add(chillerUnit);
  const coolerWin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.08), fishCoolerWindowMat);
  coolerWin.position.set(0, 0.68, 0.74);
  coolerGroup.add(coolerWin);
  addContactShadow(coolerGroup, tex.contactShadow, 1.35);
  coastalSector.add(coolerGroup);

  root.add(coastalSector);

  // --- 6. MISSION 5 & HERO FOREGROUND: EXPEDITION CAMP + PUSAT JARINGAN PULAU (Center-South) ---
  const campGroup = new THREE.Group();
  campGroup.position.set(1.2, groundHeightAt(1.2, 3.6), 3.6);

  // Iconic Orange Expedition A-frame Tent (Hero prompt landmark)
  const tentMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.85, metalness: 0.02 });
  const tentRoof = new THREE.Mesh(new THREE.ConeGeometry(1.42, 1.42, 4), tentMat);
  tentRoof.position.y = 0.71;
  tentRoof.rotation.y = Math.PI / 4;
  tentRoof.scale.set(1.2, 1, 1.05);
  tentRoof.castShadow = true;
  campGroup.add(tentRoof);

  const tentLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xffd23f,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  const tentDoor = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.95, 3), tentLanternMat);
  tentDoor.position.set(0, 0.48, 0.92);
  tentDoor.scale.set(1.1, 1, 0.18);
  campGroup.add(tentDoor);

  const tentLight = new THREE.PointLight(0xffd23f, 1.4, 7, 2);
  tentLight.position.set(0, 0.9, 1.35);
  campGroup.add(tentLight);
  addContactShadow(campGroup, tex.contactShadow, 1.65);

  // Crackling Campfire beside tent
  const campfireGroup = new THREE.Group();
  campfireGroup.position.set(-1.95, 0, 0.9);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), rockMat);
    stone.position.set(Math.cos(a) * 0.48, 0.1, Math.sin(a) * 0.48);
    campfireGroup.add(stone);
  }
  const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.72, 7), woodMat);
  log1.rotation.z = Math.PI / 2;
  log1.position.y = 0.12;
  const log2 = log1.clone();
  log2.rotation.y = Math.PI / 2.2;
  campfireGroup.add(log1, log2);

  const campfireFlames = new THREE.Group();
  campfireFlames.position.y = 0.18;
  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.62, 7),
    new THREE.MeshBasicMaterial({ color: 0xf97316 }),
  );
  outerFlame.position.y = 0.31;
  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.38, 6),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  innerFlame.position.y = 0.22;
  campfireFlames.add(outerFlame, innerFlame);
  campfireGroup.add(campfireFlames);

  const campfireLight = new THREE.PointLight(0xff7b29, 2.2, 6.5, 2);
  campfireLight.position.set(0, 0.65, 0);
  campfireGroup.add(campfireLight);

  // Rising golden embers drifting above campfire
  const emberGeo = new THREE.OctahedronGeometry(0.045, 0);
  const emberMatA = new THREE.MeshBasicMaterial({ color: 0xffe066 });
  const emberMatB = new THREE.MeshBasicMaterial({ color: 0xfb923c });
  const campfireEmbers = Array.from({ length: 6 }, (_, i) => {
    const mesh = new THREE.Mesh(emberGeo, i % 2 === 0 ? emberMatA : emberMatB);
    mesh.position.set(0, 0.4, 0);
    campfireGroup.add(mesh);
    return {
      mesh,
      offset: i / 6,
      speed: 0.42 + (i % 3) * 0.11,
      swayRadius: 0.12 + (i % 3) * 0.05,
      angleOffset: i * 1.1,
    };
  });

  campGroup.add(campfireGroup);

  // Pusat Jaringan & Solar-Battery Microgrid Hub (Mission 5 landmark)
  const solarStand = new THREE.Group();
  solarStand.position.set(2.25, 0, -0.45);
  const standPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 8), steelMat);
  standPost1.position.set(-0.65, 0.425, 0);
  const standPost2 = standPost1.clone();
  standPost2.position.set(0.65, 0.425, 0);
  solarStand.add(standPost1, standPost2);

  const solarPanelPivot = new THREE.Group();
  solarPanelPivot.position.set(0, 0.88, 0);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.08, 1.28), steelMat);
  solarPanelPivot.add(frame);
  const cells = new THREE.Mesh(
    new THREE.BoxGeometry(1.82, 0.09, 1.15),
    new THREE.MeshStandardMaterial({
      map: tex.solarGrid,
      color: 0xffffff,
      roughness: 0.16,
      metalness: 0.32,
    }),
  );
  cells.position.y = 0.01;
  solarPanelPivot.add(cells);

  const solarDustMat = new THREE.MeshStandardMaterial({
    color: 0xd6b588,
    roughness: 0.96,
    transparent: true,
    opacity: 0.05,
    depthWrite: false,
  });
  const dustSheet = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 1.15), solarDustMat);
  dustSheet.rotation.x = -Math.PI / 2;
  dustSheet.position.y = 0.065;
  solarPanelPivot.add(dustSheet);
  solarPanelPivot.rotation.x = THREE.MathUtils.degToRad(25);
  solarStand.add(solarPanelPivot);

  // Island Microgrid Control Cabinet + 4 LED Battery Bars + Status Beacon
  const batteryBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.62, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.45 }),
  );
  batteryBox.position.set(0, 0.31, 0.95);
  solarStand.add(batteryBox);

  const gridStatusMat = new THREE.MeshStandardMaterial({
    color: 0x2ee6a6,
    emissive: 0x2ee6a6,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const gridBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), gridStatusMat);
  gridBeacon.position.set(0.38, 0.72, 0.95);
  solarStand.add(gridBeacon);

  const batteryBarMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 4; i++) {
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x2ee6a6,
      emissive: 0x2ee6a6,
      emissiveIntensity: 0.85,
    });
    batteryBarMats.push(bMat);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.25, 0.05), bMat);
    bar.position.set(-0.29 + i * 0.19, 0.34, 1.27);
    solarStand.add(bar);
  }
  addContactShadow(solarStand, tex.contactShadow, 1.5);
  campGroup.add(solarStand);

  // Shade tree beside expedition camp (kept synced for hero/camp realism)
  const shadeTreeGroup = new THREE.Group();
  const sTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.55, 8), trunkMat);
  sTrunk.position.y = 0.78;
  const sFoliage1 = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.95, 1),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 }),
  );
  sFoliage1.position.y = 2.0;
  shadeTreeGroup.add(sTrunk, sFoliage1);
  shadeTreeGroup.position.set(4.15, 0, -1.65);
  campGroup.add(shadeTreeGroup);
  root.add(campGroup);

  // --- 7. MISSION 4 SECTOR: PETERNAKAN WARGA — COWS, MIXING VAT, BIOGAS DIGESTER & FERTILIZER BIN ---
  const farmGroup = new THREE.Group();
  farmGroup.position.set(8.3, groundHeightAt(8.3, 3.8), 3.8);

  const farmWindowMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0xffd23f,
    emissiveIntensity: 0.2,
    roughness: 0.3,
  });

  // Red Timber Cattle Barn
  const barnBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 1.35, 1.7),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.82 }),
  );
  barnBody.position.set(-1.35, 0.675, -0.85);
  barnBody.castShadow = true;
  farmGroup.add(barnBody);
  const barnRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 0.9, 4),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 }),
  );
  barnRoof.position.set(-1.35, 1.8, -0.85);
  barnRoof.rotation.y = Math.PI / 4;
  barnRoof.scale.set(1.15, 1, 0.9);
  farmGroup.add(barnRoof);
  const barnWin = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.08), farmWindowMat);
  barnWin.position.set(-1.35, 0.82, 0.01);
  farmGroup.add(barnWin);

  // Wooden Paddock Fence + 2 Grazing Dairy Cows
  for (let i = 0; i < 4; i++) {
    const fPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.56, 6), woodMat);
    fPost.position.set(-2.3 + i * 0.72, 0.28, 1.55);
    farmGroup.add(fPost);
  }
  const fRail = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.05), woodMat);
  fRail.position.set(-1.22, 0.42, 1.55);
  farmGroup.add(fRail);

  const cow1 = createDairyCow(0.95);
  cow1.position.set(-1.8, 0, 0.78);
  cow1.rotation.y = 0.5;
  const cow2 = createDairyCow(0.84);
  cow2.position.set(-0.75, 0, 0.48);
  cow2.rotation.y = -0.7;
  farmGroup.add(cow1, cow2);

  // Concrete Mixing Vat (Bak Pencampur) feeding the digester
  const mixingVat = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.46, 12), concreteMat);
  mixingVat.position.set(0.15, 0.23, -0.45);
  farmGroup.add(mixingVat);
  const slurryTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.75 }),
  );
  slurryTop.position.set(0.15, 0.45, -0.45);
  farmGroup.add(slurryTop);

  // Airtight Biogas Digester Base + Expanding Dome
  const digesterBase = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.15, 0.65, 16), concreteMat);
  digesterBase.position.set(1.15, 0.325, 0.25);
  farmGroup.add(digesterBase);

  const biogasDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.36, metalness: 0.22 }),
  );
  biogasDome.position.set(1.15, 0.62, 0.25);
  farmGroup.add(biogasDome);

  // Leak indicator puffs
  const biogasLeakGroup = new THREE.Group();
  biogasLeakGroup.position.set(1.15, 1.55, 0.25);
  const leakMat = new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.72 });
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16 + i * 0.04, 8, 8), leakMat);
    puff.position.set((i - 1) * 0.22, i * 0.28, 0);
    biogasLeakGroup.add(puff);
  }
  biogasLeakGroup.visible = false;
  farmGroup.add(biogasLeakGroup);

  // Copper gas pipe + stove burner with blue flame
  const gasPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.65, 8), copperMat);
  gasPipe.rotation.z = Math.PI / 2;
  gasPipe.position.set(0.25, 0.45, 0.95);
  farmGroup.add(gasPipe);

  const biogasFlameMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });
  const stoveBurner = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.42, 10), steelMat);
  stoveBurner.position.set(-0.55, 0.21, 1.05);
  farmGroup.add(stoveBurner);
  const blueFlame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.46, 8), biogasFlameMat);
  blueFlame.position.set(-0.55, 0.62, 1.05);
  farmGroup.add(blueFlame);

  // Organic Fertilizer Bin (Wadah Pupuk Organik)
  const fertBin = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.44, 0.65), woodMat);
  fertBin.position.set(2.35, 0.22, 0.85);
  farmGroup.add(fertBin);
  const fertSoil = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.1, 0.54),
    new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.95 }),
  );
  fertSoil.position.set(2.35, 0.44, 0.85);
  farmGroup.add(fertSoil);

  addContactShadow(farmGroup, tex.contactShadow, 2.35);
  root.add(farmGroup);

  // --- 8. MISSION 6 LANDMARK: BALAI PULAU ENERGENZ (Pendopo Summit, South-West) ---
  const balaiWindowMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    emissive: 0xffd23f,
    emissiveIntensity: 0.45,
    roughness: 0.28,
  });
  const balai = createBalaiPendopo(tex, balaiWindowMat);
  const bx = -7.6;
  const bz = 3.2;
  balai.position.set(bx, groundHeightAt(bx, bz), bz);
  balai.rotation.y = 0.42;
  root.add(balai);

  // --- 9. PUSKESMAS CLINIC (Center-North, critical load for Mission 5 & Lab) ---
  const puskesmasWindowMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0x2ee6a6,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const puskesmas = createVillageHouse(tex, puskesmasWindowMat, 0x0f766e, 1.05);
  const crossMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.08), crossMat);
  crossH.position.set(0, 1.48, 0.64);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.38, 0.08), crossMat);
  crossV.position.set(0, 1.48, 0.64);
  puskesmas.add(crossH, crossV);
  const px = 0.2;
  const pz = -4.6;
  puskesmas.position.set(px, groundHeightAt(px, pz), pz);
  root.add(puskesmas);

  // --- 10. INTERCONNECTED ISLAND POWER POLES & OVERHEAD LINES (System Thinking Visual!) ---
  const poleCoords: [number, number][] = [
    [-2.5, -1.3], // near Microhydro powerhouse
    [0.2, -3.1],  // near Puskesmas
    [3.5, -1.5],  // near Sekolah Desa
    [7.4, -3.1],  // near Desa Pesisir Wind & Cooler
    [3.6, 1.9],   // at Pusat Jaringan Hub
    [6.5, 2.9],   // toward Peternakan Biogas
  ];
  const poleTops: THREE.Vector3[] = [];
  for (const [ux, uz] of poleCoords) {
    const uy = groundHeightAt(ux, uz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 2.4, 7), woodMat);
    pole.position.set(ux, uy + 1.2, uz);
    root.add(pole);
    const crossArm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.07), steelMat);
    crossArm.position.set(ux, uy + 2.24, uz);
    root.add(crossArm);
    poleTops.push(new THREE.Vector3(ux, uy + 2.24, uz));
  }

  const powerLineMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x2ee6a6,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });
  const cablePairs: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
    [4, 5],
    [0, 4],
  ];
  const pulseGeo = new THREE.SphereGeometry(0.085, 8, 8);
  const pulseMatMint = new THREE.MeshBasicMaterial({ color: 0x2ee6a6 });
  const pulseMatGold = new THREE.MeshBasicMaterial({ color: 0xffd23f });
  const powerPulses: VillageSceneHandles['powerPulses'] = [];
  cablePairs.forEach(([a, b], idx) => {
    const { mesh, curve } = createPowerCable(poleTops[a], poleTops[b], powerLineMat);
    root.add(mesh);
    const orb = new THREE.Mesh(pulseGeo, idx % 2 === 0 ? pulseMatMint : pulseMatGold);
    orb.position.copy(poleTops[a]);
    root.add(orb);
    powerPulses.push({
      mesh: orb,
      curve,
      offset: (idx * 0.19) % 1,
      speed: 0.34 + (idx % 3) * 0.06,
    });
  });

  return {
    root,
    waterMaterial,
    oceanMaterial,
    boulderMesh,
    waterwheel,
    riceWaterMesh,
    villageWindowMats,
    villageLampLights,
    schoolWindowMat,
    schoolSolarPivot,
    schoolSolarDustMat,
    schoolShadeTree,
    windRigGroup,
    windTowerMesh,
    windHeadGroup,
    windBlades,
    fishingBoat,
    fishCoolerWindowMat,
    solarPanelPivot,
    solarDustMat,
    shadeTreeGroup,
    tentLanternMat,
    tentLight,
    campfireFlames,
    campfireLight,
    batteryBarMats,
    gridStatusMat,
    powerLineMat,
    biogasDome,
    biogasLeakGroup,
    biogasFlameMat,
    farmWindowMat,
    balaiWindowMat,
    puskesmasWindowMat,
    sunMesh,
    cloudsGroup,
    flagGroup,
    soaringBirds,
    campfireEmbers,
    powerPulses,
  };
}
