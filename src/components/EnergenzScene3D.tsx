import { useContext, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createProceduralTextures } from '../three/proceduralTextures';
import { buildEnergenzVillage } from '../three/models';
import { GraphicsModeContext } from '../lib/graphicsMode';
import type { MissionId, WeatherCondition } from '../types/game';
import EnergenzScene2D from './EnergenzScene2D';

export interface MapMarkerProjection {
  id: MissionId;
  x: number; // % in container (0..100) for floating pin button
  y: number; // % in container (0..100) for floating pin button
  anchorX: number; // % in container for exact 3D landmark point
  anchorY: number; // % in container for exact 3D landmark point
  visible: boolean;
}

export type SceneCameraPreset =
  | 'hero'
  | 'map'
  | 'mission1'
  | 'mission2'
  | 'mission3'
  | 'mission4'
  | 'mission5'
  | 'mission6'
  | 'lab';

export interface Scene3DStateProps {
  preset: SceneCameraPreset;
  completedCount?: number; // 0..6 village brightness on map
  // Mission 1 live params
  boulderCleared?: boolean;
  turbineRpm?: number; // 0..100
  villageLightLevel?: number; // 0..100
  riceWaterLevel?: number; // 0..100
  // Mission 2 live params
  windTowerHeight?: number; // 20..100
  windAtOpenHill?: boolean;
  windRotorSpeed?: number; // 0..100
  schoolLightLevel?: number; // 0..100
  // Mission 3 live params
  solarTilt?: number; // 0..60
  solarShade?: number; // 0..100
  solarDust?: number; // 0..100
  batteryCharge?: number; // 0..100
  tentLightLevel?: number; // 0..100
  // Mission 4 live params
  biogasVolume?: number; // 0..100
  biogasLeaky?: boolean;
  biogasLightLevel?: number; // 0..100
  // ENERGENZ LAB params
  weather?: WeatherCondition;
  puskesmasLit?: boolean;
  interactive?: boolean;
  onProjectMapMarkers?: (markers: MapMarkerProjection[]) => void;
  className?: string;
}

// Exact 3D world landmark coordinates for the 6 sequential missions around Pulau ENERGENZ
const MAP_LANDMARK_ANCHORS: {
  id: MissionId;
  anchor: [number, number, number];
  pin: [number, number, number];
}[] = [
  // 1: Basecamp Rinjani microhydro powerhouse & waterwheel (West river)
  { id: 1, anchor: [-4.2, 0.9, -1.6], pin: [-4.2, 3.4, -1.6] },
  // 2: Sekolah Desa rooftop solar array (North-Center-East)
  { id: 2, anchor: [4.3, 2.25, -3.4], pin: [3.2, 4.0, -2.8] },
  // 3: Desa Pesisir coastal wind turbine & harbor pier (Far North-East)
  { id: 3, anchor: [8.9, 3.85, -6.0], pin: [9.4, 6.0, -6.0] },
  // 4: Peternakan Warga biogas digester & cattle barn (South-East)
  { id: 4, anchor: [9.45, 1.35, 4.05], pin: [9.8, 3.35, 4.05] },
  // 5: Pusat Jaringan Pulau microgrid battery hub (South-Center)
  { id: 5, anchor: [3.45, 1.15, 3.15], pin: [3.45, 2.95, 3.15] },
  // 6: Balai Pulau ENERGENZ pendopo summit pavilion (South-West across bridge)
  { id: 6, anchor: [-7.6, 2.15, 3.2], pin: [-7.6, 4.05, 3.2] },
];

const CAMERA_PRESETS: Record<
  SceneCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [0.4, 3.9, 12.6], target: [0.2, 2.0, -3.0] },
  map: { pos: [1.6, 12.4, 18.2], target: [1.4, 0.8, -0.7] },
  mission1: { pos: [-5.4, 3.6, 5.4], target: [-4.1, 0.75, -0.8] },
  mission2: { pos: [4.2, 4.3, 2.4], target: [4.3, 1.45, -3.2] },
  mission3: { pos: [11.6, 5.2, 1.8], target: [9.7, 1.65, -4.6] },
  mission4: { pos: [9.0, 4.2, 10.6], target: [8.4, 0.85, 3.8] },
  mission5: { pos: [-0.4, 8.8, 12.8], target: [1.8, 0.9, -0.6] },
  mission6: { pos: [-5.2, 6.2, 11.4], target: [-0.4, 1.0, -0.8] },
  lab: { pos: [1.6, 11.0, 16.4], target: [1.2, 0.8, -0.8] },
};

// Scratch vectors at module scope (zero GC inside render loop)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _skyColor = new THREE.Color();
const _projAnchor = new THREE.Vector3();
const _projPin = new THREE.Vector3();
const _pulsePos = new THREE.Vector3();
const _projectedMarkers: MapMarkerProjection[] = MAP_LANDMARK_ANCHORS.map((m) => ({
  id: m.id,
  x: 50,
  y: 50,
  anchorX: 50,
  anchorY: 50,
  visible: true,
}));

export default function EnergenzScene3D(props: Scene3DStateProps) {
  const graphicsMode = useContext(GraphicsModeContext);
  if (graphicsMode === '2d') {
    return <EnergenzScene2D {...props} />;
  }
  return <EnergenzScene3DCanvas {...props} />;
}

function EnergenzScene3DCanvas(props: Scene3DStateProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<Scene3DStateProps>(props);
  stateRef.current = props;

  const userInteractingRef = useRef(false);
  const lastPresetRef = useRef<SceneCameraPreset>(props.preset);
  const [webglError, setWebglError] = useState(false);

  // Trigger camera transition whenever preset changes
  if (lastPresetRef.current !== props.preset) {
    lastPresetRef.current = props.preset;
    userInteractingRef.current = false;
  }

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL via renderer string (never user agent)
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialWidth = Math.max(240, container.clientWidth);
    const initialHeight = Math.max(200, container.clientHeight);
    renderer.setSize(initialWidth, initialHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1f2d5e);
    scene.fog = new THREE.FogExp2(0x1f2d5e, 0.018);

    // Studio PBR environment reflections via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());

    // Sky dome with warm sunrise gradient
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(52, 24, 16),
      new THREE.MeshBasicMaterial({ map: textures.skyGradient, side: THREE.BackSide, fog: false }),
    );
    scene.add(skyDome);

    // Balanced warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0x8bb8ff, 0x3b2f2f, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffe1a8, 1.9);
    sunLight.position.set(-14, 18, -16);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.left = -16;
      sunLight.shadow.camera.right = 16;
      sunLight.shadow.camera.top = 16;
      sunLight.shadow.camera.bottom = -16;
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 48;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x6366f1, 0.45);
    rimLight.position.set(15, 8, 12);
    scene.add(rimLight);

    const village = buildEnergenzVillage(textures, isSoftwareGl);
    scene.add(village.root);

    const camera = new THREE.PerspectiveCamera(44, initialWidth / initialHeight, 0.2, 120);
    const startPreset = CAMERA_PRESETS[stateRef.current.preset];
    const initAspect = initialWidth / initialHeight;
    const initScale =
      stateRef.current.preset === 'map' && initAspect < 1.55
        ? Math.min(1.82, 1.55 / Math.max(0.75, initAspect))
        : 1;
    camera.position.set(
      startPreset.target[0] + (startPreset.pos[0] - startPreset.target[0]) * initScale,
      startPreset.target[1] + (startPreset.pos[1] - startPreset.target[1]) * initScale,
      startPreset.target[2] + (startPreset.pos[2] - startPreset.target[2]) * initScale,
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...startPreset.target);
    controls.enablePan = false;
    controls.minDistance = 4.5;
    controls.maxDistance = 42;
    controls.maxPolarAngle = Math.PI / 2.18;
    controls.minPolarAngle = 0.28;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enabled = stateRef.current.interactive !== false;
    controls.update();

    const onControlStart = () => {
      userInteractingRef.current = true;
    };
    controls.addEventListener('start', onControlStart);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      if (!mountRef.current) return;
      const w = Math.max(240, mountRef.current.clientWidth);
      const h = Math.max(200, mountRef.current.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now * 0.001;
      const s = stateRef.current;

      controls.enabled = s.interactive !== false;

      // Smooth damped camera preset transitions
      const presetCfg = CAMERA_PRESETS[s.preset];
      if (!userInteractingRef.current) {
        const dampAlpha = 1 - Math.exp(-3.6 * dt);
        const mapScale =
          s.preset === 'map' && camera.aspect < 1.55
            ? Math.min(1.82, 1.55 / Math.max(0.75, camera.aspect))
            : 1;
        _targetCamPos.set(
          presetCfg.target[0] + (presetCfg.pos[0] - presetCfg.target[0]) * mapScale,
          presetCfg.target[1] + (presetCfg.pos[1] - presetCfg.target[1]) * mapScale,
          presetCfg.target[2] + (presetCfg.pos[2] - presetCfg.target[2]) * mapScale,
        );
        // Lively sunrise showcase glide on hero screen while user isn't dragging
        if (s.preset === 'hero') {
          _targetCamPos.x += Math.sin(elapsed * 0.42) * 1.15;
          _targetCamPos.y += Math.sin(elapsed * 0.84) * 0.24;
          _targetCamPos.z += Math.cos(elapsed * 0.42) * 0.42;
        }
        _targetLookAt.set(...presetCfg.target);
        camera.position.lerp(_targetCamPos, dampAlpha);
        controls.target.lerp(_targetLookAt, dampAlpha);
      }
      controls.update();

      // Animate mountain river flow & coastal ocean bay waves
      const flowBoost = s.boulderCleared === false ? 0.25 : 0.75 + ((s.turbineRpm ?? 65) / 100) * 0.9;
      textures.waterRipple.offset.y -= dt * flowBoost;
      textures.oceanRipple.offset.x += dt * 0.14;
      textures.oceanRipple.offset.y += dt * 0.08;

      // Gentle harbor boat bobbing at Desa Pesisir
      village.fishingBoat.position.y = -0.22 + Math.sin(elapsed * 2.1) * 0.045;
      village.fishingBoat.rotation.z = Math.sin(elapsed * 1.6) * 0.04;

      // Mission 1: Boulder slide & Waterwheel rotation & Rice paddy water level
      const boulderTargetX = s.boulderCleared === false ? -0.1 : -3.05;
      village.boulderMesh.position.x = THREE.MathUtils.lerp(
        village.boulderMesh.position.x,
        boulderTargetX,
        1 - Math.exp(-5 * dt),
      );
      const wheelSpeed = ((s.turbineRpm ?? (s.preset === 'hero' ? 65 : 55)) / 100) * 4.5;
      village.waterwheel.rotation.x += dt * wheelSpeed;

      const riceLevel = (s.riceWaterLevel ?? 75) / 100;
      village.riceWaterMesh.position.y = 0.14 + riceLevel * 0.13;
      (village.riceWaterMesh.material as THREE.MeshStandardMaterial).color.setHex(
        riceLevel < 0.35 ? 0x92784f : 0x38bdf8,
      );

      // Village house & Balai Pulau illumination (grows brighter per completed mission 0..6 or live lightLevel)
      const baseMapGlow = ((s.completedCount ?? 1) / 6) * 0.85 + 0.15;
      const houseGlow =
        s.villageLightLevel !== undefined ? s.villageLightLevel / 100 : baseMapGlow;
      village.villageWindowMats.forEach((mat) => {
        mat.emissiveIntensity = 0.08 + houseGlow * 1.45;
      });
      village.villageLampLights.forEach((pt) => {
        pt.intensity = 0.15 + houseGlow * 1.8;
      });
      village.balaiWindowMat.emissiveIntensity = 0.15 + houseGlow * 1.25;

      // Mission 3 (Desa Pesisir): Wind turbine height, harbor vs sheltered location, rotor spin & fish cooler
      const targetTowerScale = 1.9 + ((s.windTowerHeight ?? 65) / 100) * 3.0;
      village.windTowerMesh.scale.y = THREE.MathUtils.lerp(
        village.windTowerMesh.scale.y,
        targetTowerScale,
        1 - Math.exp(-5 * dt),
      );
      village.windHeadGroup.position.y = 0.22 + village.windTowerMesh.scale.y;

      const windTargetX = s.windAtOpenHill === false ? -1.85 : 0.3;
      const windTargetZ = s.windAtOpenHill === false ? 0.35 : -1.0;
      village.windRigGroup.position.x = THREE.MathUtils.lerp(
        village.windRigGroup.position.x,
        windTargetX,
        1 - Math.exp(-4.5 * dt),
      );
      village.windRigGroup.position.z = THREE.MathUtils.lerp(
        village.windRigGroup.position.z,
        windTargetZ,
        1 - Math.exp(-4.5 * dt),
      );
      const rotorVel = ((s.windRotorSpeed ?? 62) / 100) * 5.2;
      village.windBlades.rotation.z -= dt * rotorVel;

      const coolerGlow = ((s.windRotorSpeed ?? 55) / 100) * 0.9 + baseMapGlow * 0.45;
      village.fishCoolerWindowMat.emissiveIntensity = 0.12 + coolerGlow;

      const schoolGlow =
        s.schoolLightLevel !== undefined ? s.schoolLightLevel / 100 : baseMapGlow;
      village.schoolWindowMat.emissiveIntensity = 0.08 + schoolGlow * 1.4;

      // Mission 2 (Sekolah Desa rooftop solar) + Hero Camp solar tilt, dust, shade tree & battery LEDs
      const targetTiltRad = THREE.MathUtils.degToRad(s.solarTilt ?? 24);
      const tiltAlpha = 1 - Math.exp(-6 * dt);
      village.solarPanelPivot.rotation.x = THREE.MathUtils.lerp(
        village.solarPanelPivot.rotation.x,
        targetTiltRad,
        tiltAlpha,
      );
      village.schoolSolarPivot.rotation.x = THREE.MathUtils.lerp(
        village.schoolSolarPivot.rotation.x,
        targetTiltRad,
        tiltAlpha,
      );
      const dustAlpha = ((s.solarDust ?? 8) / 100) * 0.78;
      village.solarDustMat.opacity = dustAlpha;
      village.schoolSolarDustMat.opacity = dustAlpha;

      const shadeRatio = (s.solarShade ?? 10) / 100;
      const schoolShadeX = 3.15 - shadeRatio * 1.45;
      village.schoolShadeTree.position.x = THREE.MathUtils.lerp(
        village.schoolShadeTree.position.x,
        schoolShadeX,
        1 - Math.exp(-5 * dt),
      );
      const campShadeX = 4.35 - shadeRatio * 1.45;
      village.shadeTreeGroup.position.x = THREE.MathUtils.lerp(
        village.shadeTreeGroup.position.x,
        campShadeX,
        1 - Math.exp(-5 * dt),
      );

      const charge = s.batteryCharge ?? 80;
      village.batteryBarMats.forEach((mat, idx) => {
        const lit = charge >= (idx + 1) * 22;
        mat.emissiveIntensity = lit ? 1.0 : 0.05;
        mat.color.setHex(lit ? 0x2ee6a6 : 0x334155);
      });

      // Microgrid status beacon & overhead power lines
      const gridHealthy = (s.villageLightLevel ?? 70) >= 55 && s.puskesmasLit !== false;
      village.gridStatusMat.color.setHex(gridHealthy ? 0x2ee6a6 : 0xf59e0b);
      village.gridStatusMat.emissive.setHex(gridHealthy ? 0x2ee6a6 : 0xf59e0b);
      village.powerLineMat.emissiveIntensity = 0.12 + houseGlow * 0.65;

      const tentGlow = s.tentLightLevel !== undefined ? s.tentLightLevel / 100 : 0.85;
      village.tentLanternMat.emissiveIntensity = 0.1 + tentGlow * 1.3;
      village.tentLight.intensity = 0.2 + tentGlow * 1.6;

      // Animated crackling campfire
      const flicker = 0.9 + Math.sin(elapsed * 11) * 0.12 + Math.cos(elapsed * 17) * 0.08;
      village.campfireFlames.scale.set(1, flicker, 1);
      village.campfireLight.intensity = 1.6 + flicker * 0.7;

      // Mission 4: Biogas dome expansion, leak puffs & flame/lamp intensity
      const gasRatio = (s.biogasVolume ?? 70) / 100;
      const targetDomeY = 0.52 + gasRatio * 0.72;
      village.biogasDome.scale.y = THREE.MathUtils.lerp(
        village.biogasDome.scale.y,
        targetDomeY,
        1 - Math.exp(-5 * dt),
      );
      village.biogasLeakGroup.visible = Boolean(s.biogasLeaky);
      if (village.biogasLeakGroup.visible) {
        village.biogasLeakGroup.position.y = 1.52 + Math.sin(elapsed * 4) * 0.14;
      }
      const bioGlow = s.biogasLightLevel !== undefined ? s.biogasLightLevel / 100 : baseMapGlow;
      village.biogasFlameMat.emissiveIntensity = 0.1 + bioGlow * 1.4;
      village.farmWindowMat.emissiveIntensity = 0.08 + bioGlow * 1.25;

      // Puskesmas clinic glow (Mission 5 & ENERGENZ LAB)
      const clinicGlow = s.puskesmasLit === false ? 0.08 : 0.25 + baseMapGlow * 1.2;
      village.puskesmasWindowMat.emissiveIntensity = clinicGlow;

      // Weather atmosphere (Cerah / Mendung / Kemarau)
      const weather = s.weather ?? 'cerah';
      if (weather === 'mendung') {
        sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, 0.72, 1 - Math.exp(-3 * dt));
        _skyColor.setHex(0x283554);
        village.cloudsGroup.scale.setScalar(1.35);
      } else if (weather === 'kemarau') {
        sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, 2.3, 1 - Math.exp(-3 * dt));
        _skyColor.setHex(0x4a3136);
        village.cloudsGroup.scale.setScalar(0.55);
      } else {
        sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, 1.9, 1 - Math.exp(-3 * dt));
        _skyColor.setHex(0x1f2d5e);
        village.cloudsGroup.scale.setScalar(1.0);
      }
      (scene.fog as THREE.FogExp2).color.lerp(_skyColor, 1 - Math.exp(-3 * dt));
      village.cloudsGroup.position.x = Math.sin(elapsed * 0.15) * 1.5;

      // Fluttering Merah-Putih flag in island coastal breeze
      village.flagGroup.rotation.y =
        Math.sin(elapsed * 4.2) * 0.24 + Math.cos(elapsed * 2.4) * 0.08;

      // Soaring coastal seabirds circling smoothly above the sunrise island
      for (let i = 0; i < village.soaringBirds.length; i++) {
        const b = village.soaringBirds[i];
        const angle = elapsed * b.speed + b.phase;
        const bx = b.centerX + Math.cos(angle) * b.radius;
        const bz = b.centerZ + Math.sin(angle) * b.radius;
        const by = b.height + Math.sin(elapsed * 1.4 + b.phase) * 0.32;
        b.group.position.set(bx, by, bz);
        // Face tangent direction of circular flight path
        b.group.rotation.y = -angle;
        b.group.rotation.z = 0.18;
        const flap = Math.sin(elapsed * 6.8 + b.phase * 2.3) * 0.52;
        b.leftWing.rotation.z = flap;
        b.rightWing.rotation.z = -flap;
      }

      // Rising golden embers above campfire
      for (let i = 0; i < village.campfireEmbers.length; i++) {
        const e = village.campfireEmbers[i];
        const cycle = (elapsed * e.speed + e.offset) % 1;
        const swirl = elapsed * 2.4 + e.angleOffset;
        e.mesh.position.set(
          Math.cos(swirl) * e.swayRadius * (0.4 + cycle),
          0.32 + cycle * 1.45,
          Math.sin(swirl) * e.swayRadius * (0.4 + cycle),
        );
        const sVal = Math.max(0.01, (1 - cycle) * 1.15);
        e.mesh.scale.setScalar(sVal);
      }

      // Flowing clean-energy pulses traveling along overhead island power lines
      const gridActive = houseGlow > 0.18;
      for (let i = 0; i < village.powerPulses.length; i++) {
        const p = village.powerPulses[i];
        p.mesh.visible = gridActive;
        if (gridActive) {
          const t = (elapsed * p.speed + p.offset) % 1;
          p.curve.getPointAt(t, _pulsePos);
          p.mesh.position.copy(_pulsePos);
          const pulseScale = 0.85 + Math.sin(elapsed * 7 + i) * 0.25;
          p.mesh.scale.setScalar(pulseScale);
        }
      }

      renderer.render(scene, camera);

      // Project 3D island landmarks to 2D viewport % so map buttons & route lines track orbit/zoom live
      if (s.preset === 'map' && s.onProjectMapMarkers) {
        camera.updateMatrixWorld();
        for (let i = 0; i < MAP_LANDMARK_ANCHORS.length; i++) {
          const item = MAP_LANDMARK_ANCHORS[i];
          _projAnchor.set(item.anchor[0], item.anchor[1], item.anchor[2]).project(camera);
          _projPin.set(item.pin[0], item.pin[1], item.pin[2]).project(camera);

          const ax = (_projAnchor.x * 0.5 + 0.5) * 100;
          const ay = (-_projAnchor.y * 0.5 + 0.5) * 100;
          const px = (_projPin.x * 0.5 + 0.5) * 100;
          const py = (-_projPin.y * 0.5 + 0.5) * 100;
          const inFront = _projAnchor.z < 1 && _projPin.z < 1;
          const inBounds = px > -8 && px < 108 && py > -8 && py < 108;

          const out = _projectedMarkers[i];
          out.anchorX = ax;
          out.anchorY = ay;
          out.x = px;
          out.y = py;
          out.visible = inFront && inBounds;
        }
        s.onProjectMapMarkers(_projectedMarkers);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      textures.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return <EnergenzScene2D {...props} fallbackReason="3d-unavailable" />;
  }

  return (
    <div
      data-testid="scene-3d-container"
      className={`relative overflow-hidden rounded-2xl bg-[#0f1b47] border border-white/15 ${props.className ?? ''}`}
    >
      <div ref={mountRef} className="h-full w-full" />
      {props.interactive !== false && (
        <div className="pointer-events-none absolute bottom-3 right-3 rounded-lg bg-[#0C1433]/85 px-2.5 py-1 text-[11px] font-medium text-slate-200 border border-white/10">
          Geser untuk memutar 3D
        </div>
      )}
    </div>
  );
}
