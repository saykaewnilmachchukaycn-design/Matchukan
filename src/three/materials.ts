import * as THREE from 'three';

export interface MaterialRegistry {
  materials: Map<string, THREE.MeshStandardMaterial>;
  windowMaterial: THREE.MeshStandardMaterial;
  lanternBulbMaterial: THREE.MeshStandardMaterial;
  waterMaterial: THREE.MeshPhysicalMaterial;
  textures: THREE.Texture[];
  get: (key: string, options?: THREE.MeshStandardMaterialParameters) => THREE.MeshStandardMaterial;
  createSignTexture: (
    lines: string[],
    opts?: {
      bgColor?: string;
      borderColor?: string;
      textColor?: string;
      width?: number;
      height?: number;
      fontSize?: number;
    },
  ) => THREE.CanvasTexture;
  createGroundTexture: () => THREE.CanvasTexture;
  dispose: () => void;
}

export function createMaterialRegistry(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): MaterialRegistry {
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const textures: THREE.Texture[] = [];

  const get = (
    key: string,
    options: THREE.MeshStandardMaterialParameters = {},
  ): THREE.MeshStandardMaterial => {
    const existing = materials.get(key);
    if (existing) return existing;
    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.78,
      metalness: 0.04,
      flatShading: true,
      ...options,
    });
    materials.set(key, mat);
    return mat;
  };

  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.25,
    metalness: 0.15,
    emissive: new THREE.Color(0xffb84d),
    emissiveIntensity: 0.0,
    flatShading: true,
  });

  const lanternBulbMaterial = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    roughness: 0.2,
    metalness: 0.05,
    emissive: new THREE.Color(0xffb733),
    emissiveIntensity: 0.1,
    flatShading: false,
  });

  const waterMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x2ec4e6,
    roughness: 0.14,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.35,
    transparent: true,
    opacity: 0.88,
    ior: 1.33,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
    flatShading: true,
  });

  const createSignTexture = (
    lines: string[],
    opts: {
      bgColor?: string;
      borderColor?: string;
      textColor?: string;
      width?: number;
      height?: number;
      fontSize?: number;
    } = {},
  ): THREE.CanvasTexture => {
    const width = opts.width ?? 512;
    const height = opts.height ?? 200;
    const bgColor = opts.bgColor ?? '#C68B59';
    const borderColor = opts.borderColor ?? '#7C4D2B';
    const textColor = opts.textColor ?? '#2E1A0B';
    const fontSize = opts.fontSize ?? 42;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    // Wood plank base
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    // Subtle horizontal wood grain bands
    ctx.fillStyle = 'rgba(0, 0, 0, 0.055)';
    for (let y = 14; y < height; y += 26) {
      ctx.fillRect(0, y, width, 4);
    }

    // Outer frame border
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, width - 14, height - 14);

    // Inner highlight line
    ctx.strokeStyle = 'rgba(255, 245, 225, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    // Text
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${fontSize}px "Prompt", "Sarabun", sans-serif`;

    const lineHeight = fontSize * 1.28;
    const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + idx * lineHeight, width - 48);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.needsUpdate = true;
    textures.push(tex);
    return tex;
  };

  const createGroundTexture = (): THREE.CanvasTexture => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    // Vibrant meadow base
    ctx.fillStyle = '#7BCB62';
    ctx.fillRect(0, 0, size, size);

    // Subtle organic meadow patches
    const patchColors = ['#71C258', '#86D46C', '#68B950', '#8EDB72'];
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = patchColors[i % patchColors.length];
      const x = ((i * 73) % size);
      const y = ((i * 137) % size);
      const r = 10 + (i % 18);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 6);
    tex.anisotropy = maxAnisotropy;
    tex.needsUpdate = true;
    textures.push(tex);
    return tex;
  };

  const dispose = () => {
    materials.forEach((m) => m.dispose());
    materials.clear();
    windowMaterial.dispose();
    lanternBulbMaterial.dispose();
    waterMaterial.dispose();
    textures.forEach((t) => t.dispose());
    textures.length = 0;
  };

  return {
    materials,
    windowMaterial,
    lanternBulbMaterial,
    waterMaterial,
    textures,
    get,
    createSignTexture,
    createGroundTexture,
    dispose,
  };
}
