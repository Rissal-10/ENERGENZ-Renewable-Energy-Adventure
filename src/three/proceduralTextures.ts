import * as THREE from 'three';

export interface ProceduralTextureSet {
  solarGrid: THREE.CanvasTexture;
  terrainBump: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  oceanRipple: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  skyGradient: THREE.CanvasTexture;
  woodGrain: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. Solar Photovoltaic Cell Grid (SRGB)
  const solarCanvas = document.createElement('canvas');
  solarCanvas.width = 256;
  solarCanvas.height = 256;
  const sCtx = solarCanvas.getContext('2d')!;
  sCtx.fillStyle = '#0f2557';
  sCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const x = c * 64 + 3;
      const y = r * 64 + 3;
      const grad = sCtx.createLinearGradient(x, y, x + 58, y + 58);
      grad.addColorStop(0, '#1d4ed8');
      grad.addColorStop(0.5, '#1e3a8a');
      grad.addColorStop(1, '#172554');
      sCtx.fillStyle = grad;
      sCtx.fillRect(x, y, 58, 58);
      sCtx.strokeStyle = 'rgba(203, 213, 225, 0.58)';
      sCtx.lineWidth = 1.5;
      sCtx.beginPath();
      sCtx.moveTo(x + 19, y);
      sCtx.lineTo(x + 19, y + 58);
      sCtx.moveTo(x + 39, y);
      sCtx.lineTo(x + 39, y + 58);
      sCtx.stroke();
    }
  }
  const solarGrid = new THREE.CanvasTexture(solarCanvas);
  solarGrid.colorSpace = THREE.SRGBColorSpace;
  solarGrid.anisotropy = aniso;

  // 2. Terrain Micro-Relief Bump Map (Linear)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 1800; i++) {
    const x = nextRand() * 256;
    const y = nextRand() * 256;
    const r = 2 + nextRand() * 8;
    const v = Math.floor(95 + nextRand() * 65);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }
  const terrainBump = new THREE.CanvasTexture(bumpCanvas);
  terrainBump.wrapS = THREE.RepeatWrapping;
  terrainBump.wrapT = THREE.RepeatWrapping;
  terrainBump.repeat.set(8, 8);

  // 3. River Water Ripples (SRGB)
  const waterCanvas = document.createElement('canvas');
  waterCanvas.width = 256;
  waterCanvas.height = 256;
  const wCtx = waterCanvas.getContext('2d')!;
  const wGrad = wCtx.createLinearGradient(0, 0, 256, 0);
  wGrad.addColorStop(0, '#0284c7');
  wGrad.addColorStop(0.5, '#38bdf8');
  wGrad.addColorStop(1, '#0284c7');
  wCtx.fillStyle = wGrad;
  wCtx.fillRect(0, 0, 256, 256);
  wCtx.strokeStyle = 'rgba(224, 242, 254, 0.52)';
  wCtx.lineWidth = 3;
  for (let y = 12; y < 256; y += 22) {
    wCtx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const wy = y + Math.sin((x / 256) * Math.PI * 4 + y) * 3.5;
      if (x === 0) wCtx.moveTo(x, wy);
      else wCtx.lineTo(x, wy);
    }
    wCtx.stroke();
  }
  const waterRipple = new THREE.CanvasTexture(waterCanvas);
  waterRipple.colorSpace = THREE.SRGBColorSpace;
  waterRipple.wrapS = THREE.RepeatWrapping;
  waterRipple.wrapT = THREE.RepeatWrapping;
  waterRipple.repeat.set(1, 5);
  waterRipple.anisotropy = aniso;

  // 4. Tropical Coastal Ocean Waves (SRGB, seamlessly tileable)
  const oceanCanvas = document.createElement('canvas');
  oceanCanvas.width = 256;
  oceanCanvas.height = 256;
  const oCtx = oceanCanvas.getContext('2d')!;
  oCtx.fillStyle = '#0377b5';
  oCtx.fillRect(0, 0, 256, 256);
  // Subtle organic depth mottling (periodic so wrapS/wrapT has zero seams)
  for (let y = 0; y < 256; y += 32) {
    oCtx.fillStyle = 'rgba(14, 165, 233, 0.22)';
    oCtx.fillRect(0, y, 256, 14);
  }
  oCtx.strokeStyle = 'rgba(186, 230, 253, 0.32)';
  oCtx.lineWidth = 2.2;
  for (let y = 16; y < 256; y += 32) {
    oCtx.beginPath();
    for (let x = 0; x <= 256; x += 8) {
      const wy = y + Math.sin((x / 256) * Math.PI * 2 + (y / 256) * Math.PI * 2) * 4.0;
      if (x === 0) oCtx.moveTo(x, wy);
      else oCtx.lineTo(x, wy);
    }
    oCtx.stroke();
  }
  const oceanRipple = new THREE.CanvasTexture(oceanCanvas);
  oceanRipple.colorSpace = THREE.SRGBColorSpace;
  oceanRipple.wrapS = THREE.RepeatWrapping;
  oceanRipple.wrapT = THREE.RepeatWrapping;
  oceanRipple.repeat.set(6, 6);
  oceanRipple.anisotropy = aniso;

  // 5. Soft Radial Contact Shadow Disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const shCtx = shadowCanvas.getContext('2d')!;
  const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(6, 10, 26, 0.65)');
  shGrad.addColorStop(0.55, 'rgba(6, 10, 26, 0.28)');
  shGrad.addColorStop(1, 'rgba(6, 10, 26, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);

  // 6. Warm Sunrise Sky Dome Backdrop (SRGB) — equator is at 0.5 on SphereGeometry
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64;
  skyCanvas.height = 256;
  const skyCtx = skyCanvas.getContext('2d')!;
  const skyGrad = skyCtx.createLinearGradient(0, 0, 0, 256);
  skyGrad.addColorStop(0, '#0a1233');
  skyGrad.addColorStop(0.22, '#1b2e6b');
  skyGrad.addColorStop(0.35, '#594282');
  skyGrad.addColorStop(0.43, '#e07257');
  skyGrad.addColorStop(0.48, '#f9b856');
  skyGrad.addColorStop(0.53, '#ffe7a3');
  skyGrad.addColorStop(0.62, '#c87c55');
  skyGrad.addColorStop(1, '#16254a');
  skyCtx.fillStyle = skyGrad;
  skyCtx.fillRect(0, 0, 64, 256);
  const skyGradient = new THREE.CanvasTexture(skyCanvas);
  skyGradient.colorSpace = THREE.SRGBColorSpace;

  // 7. Warm Timber Wood Grain (SRGB)
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 128;
  woodCanvas.height = 128;
  const wdCtx = woodCanvas.getContext('2d')!;
  wdCtx.fillStyle = '#8b5a3c';
  wdCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 36; i++) {
    wdCtx.fillStyle = i % 2 === 0 ? 'rgba(62, 37, 22, 0.24)' : 'rgba(186, 130, 86, 0.18)';
    wdCtx.fillRect(0, i * 4, 128, 2);
  }
  const woodGrain = new THREE.CanvasTexture(woodCanvas);
  woodGrain.colorSpace = THREE.SRGBColorSpace;
  woodGrain.wrapS = THREE.RepeatWrapping;
  woodGrain.wrapT = THREE.RepeatWrapping;

  return {
    solarGrid,
    terrainBump,
    waterRipple,
    oceanRipple,
    contactShadow,
    skyGradient,
    woodGrain,
    dispose: () => {
      solarGrid.dispose();
      terrainBump.dispose();
      waterRipple.dispose();
      oceanRipple.dispose();
      contactShadow.dispose();
      skyGradient.dispose();
      woodGrain.dispose();
    },
  };
}
