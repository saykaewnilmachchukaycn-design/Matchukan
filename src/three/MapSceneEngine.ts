import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MAP_LOCATIONS, MapLocation } from '../data/locations';
import { buildAllWorldObjects } from './builders';
import { createMaterialRegistry } from './materials';

export interface LabelDomSlot {
  id: string;
  el: HTMLButtonElement | null;
}

const OVERVIEW_POS = new THREE.Vector3(0, 34, 48);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0, 2);

// Pre-allocated scratch math helpers (Zero GC in render loop)
const _v3 = new THREE.Vector3();
const _skyDay = new THREE.Color('#CBEBF7');
const _skyDawn = new THREE.Color('#FBCFE8');
const _skySunset = new THREE.Color('#F59E6C');
const _skyNight = new THREE.Color('#0E182D');
const _curSky = new THREE.Color();

const _sunDay = new THREE.Color('#FFF8E7');
const _sunWarm = new THREE.Color('#FF9E5E');
const _moonCool = new THREE.Color('#93C5FD');

export class MapSceneEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private sunMesh: THREE.Mesh;
  private moonMesh: THREE.Mesh;
  private starPoints: THREE.Points;
  private starMaterial: THREE.PointsMaterial;
  private fireflyPoints: THREE.Points;
  private fireflyMaterial: THREE.PointsMaterial;
  private fireflyBase: Float32Array;
  private nightLights: THREE.PointLight[] = [];

  private regs: ReturnType<typeof createMaterialRegistry>;
  private animated: { update: (elapsed: number, delta: number) => void }[] = [];
  private clickables: THREE.Object3D[] = [];
  private clock = new THREE.Clock();

  private isFlying = false;
  private flyTargetCam = OVERVIEW_POS.clone();
  private flyTargetLook = OVERVIEW_TARGET.clone();

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };

  private labelSlots = new Map<string, HTMLButtonElement>();
  private locationAnchors = new Map<string, THREE.Vector3>();
  private onSelectLocation: (locId: string | null) => void;
  private onContextLostChange?: (lost: boolean) => void;

  private currentHour = 13.5;

  constructor(
    container: HTMLElement,
    opts: {
      initialHour: number;
      onSelectLocation: (locId: string | null) => void;
      onContextLostChange?: (lost: boolean) => void;
    },
  ) {
    this.container = container;
    this.currentHour = opts.initialHour;
    this.onSelectLocation = opts.onSelectLocation;
    this.onContextLostChange = opts.onContextLostChange;

    // 1. Software WebGL probe
    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // 3. Scene & Studio Environment
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#CBEBF7');
    this.scene.fog = new THREE.FogExp2('#CBEBF7', 0.0058);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // 4. Camera & OrbitControls
    this.camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      360,
    );
    this.camera.position.copy(OVERVIEW_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(OVERVIEW_TARGET);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 86;
    this.controls.maxPolarAngle = Math.PI * 0.46;
    this.controls.minPolarAngle = 0.14;
    this.controls.rotateSpeed = 0.78;
    this.controls.zoomSpeed = 0.9;
    this.controls.panSpeed = 0.85;
    this.controls.addEventListener('start', () => {
      this.isFlying = false;
    });

    // 5. Three-Point / Outdoor Daylight Rig
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x6b8e4e, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff8e7, 1.85);
    this.sunLight.position.set(28, 42, 24);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 140;
    const d = 44;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);

    // Subtle Rim Light from North-West
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.38);
    rimLight.position.set(-30, 18, -32);
    this.scene.add(rimLight);

    // Sun & Moon celestial meshes
    this.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfde047, fog: false }),
    );
    this.scene.add(this.sunMesh);

    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false }),
    );
    this.scene.add(this.moonMesh);

    // Night Starfield
    const starCount = 320;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 135 + Math.random() * 25;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 12;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starMaterial = new THREE.PointsMaterial({
      color: 0xfef9c3,
      size: 1.4,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    this.starPoints = new THREE.Points(starGeo, this.starMaterial);
    this.scene.add(this.starPoints);

    // Night Fireflies over ponds & Khlong Sai Kai
    const fireflyCount = 48;
    const ffPos = new Float32Array(fireflyCount * 3);
    this.fireflyBase = new Float32Array(fireflyCount * 3);
    const ffHotspots = [
      [21, 14],
      [-27, 14],
      [4.5, -4],
      [13, -4],
      [0, 9.5],
      [-11.5, 17],
    ];
    for (let i = 0; i < fireflyCount; i++) {
      const spot = ffHotspots[i % ffHotspots.length];
      const fx = spot[0] + (Math.random() - 0.5) * 9;
      const fy = 0.8 + Math.random() * 2.2;
      const fz = spot[1] + (Math.random() - 0.5) * 8;
      ffPos[i * 3] = fx;
      ffPos[i * 3 + 1] = fy;
      ffPos[i * 3 + 2] = fz;
      this.fireflyBase[i * 3] = fx;
      this.fireflyBase[i * 3 + 1] = fy;
      this.fireflyBase[i * 3 + 2] = fz;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    this.fireflyMaterial = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.42,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.fireflyPoints = new THREE.Points(ffGeo, this.fireflyMaterial);
    this.scene.add(this.fireflyPoints);

    // 6. Build Low-Poly World Objects
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.regs = createMaterialRegistry(maxAniso, this.isSoftwareGl);
    const built = buildAllWorldObjects(this.regs);
    this.scene.add(built.root);
    this.clickables = built.clickables;
    this.animated = built.animated;

    // 7. Zone Night PointLights (covering entrance, arch, gazebo, north row, canal)
    const lightAnchors: [number, number, number][] = [
      [0, 4.0, 21.5],     // Entrance & Sign
      [0, 4.2, 10.5],     // Pink Arch
      [-11.5, 3.6, 16.5], // Gazebo
      [-22, 3.8, -12.0],  // North-West (Nursery/Compost/Pig)
      [-2, 3.8, -12.0],   // North-Center (Microbe/Coop)
      [16, 3.8, -12.0],   // North-East (Mushroom/House/Restroom)
      [20, 3.6, 13.0],    // Khlong Sai Kai & Bridge
    ];
    lightAnchors.forEach(([lx, ly, lz]) => {
      const pl = new THREE.PointLight(0xffb74d, 0, 22, 1.5);
      pl.position.set(lx, ly, lz);
      this.scene.add(pl);
      this.nightLights.push(pl);
    });

    // 8. Register anchor positions for floating Thai labels
    MAP_LOCATIONS.forEach((loc) => {
      this.locationAnchors.set(
        loc.id,
        new THREE.Vector3(loc.position[0], loc.labelHeight, loc.position[2]),
      );
    });

    // Apply initial lighting
    this.setTimeOfDay(this.currentHour);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind events
    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.tick();
  }

  public registerLabelButton(id: string, el: HTMLButtonElement | null) {
    if (el) {
      this.labelSlots.set(id, el);
    } else {
      this.labelSlots.delete(id);
    }
  }

  public focusLocation(loc: MapLocation) {
    this.flyTargetLook.set(loc.position[0], 1.2, loc.position[2]);
    this.flyTargetCam.set(
      loc.position[0] + loc.cameraOffset[0],
      loc.cameraOffset[1],
      loc.position[2] + loc.cameraOffset[2],
    );
    this.isFlying = true;
  }

  public resetOverview() {
    this.flyTargetLook.copy(OVERVIEW_TARGET);
    this.flyTargetCam.copy(OVERVIEW_POS);
    this.isFlying = true;
  }

  public setTimeOfDay(hour: number) {
    this.currentHour = hour;
    // Normalized day progression: 6:00 sunrise, 12:00 noon, 18:00 sunset, 22:00 midnight
    const sunAngle = ((hour - 6) / 12) * Math.PI;
    const isDayArc = hour >= 5.5 && hour <= 18.5;

    const sunX = -Math.cos(sunAngle) * 75;
    const sunY = Math.sin(sunAngle) * 68;
    const sunZ = 28;

    this.sunMesh.position.set(sunX, sunY, sunZ);
    this.sunMesh.visible = sunY > -4;

    const moonAngle = sunAngle + Math.PI;
    const moonX = -Math.cos(moonAngle) * 75;
    const moonY = Math.sin(moonAngle) * 62;
    this.moonMesh.position.set(moonX, moonY, -24);
    this.moonMesh.visible = moonY > -4;

    // Night factor: 0 in full day, 1 in full night
    let nightFactor = 0;
    if (hour < 6) {
      nightFactor = 1;
    } else if (hour < 7.5) {
      nightFactor = 1 - (hour - 6) / 1.5;
    } else if (hour > 17 && hour < 19) {
      nightFactor = (hour - 17) / 1.8;
    } else if (hour >= 19) {
      nightFactor = 1;
    }
    nightFactor = THREE.MathUtils.clamp(nightFactor, 0, 1);

    // Golden/dawn warmth factor
    const dawnFactor = Math.max(0, 1 - Math.abs(hour - 6.6) / 1.4);
    const sunsetFactor = Math.max(0, 1 - Math.abs(hour - 17.8) / 1.5);

    // Sky color interpolation
    _curSky.copy(_skyDay);
    if (dawnFactor > 0) _curSky.lerp(_skyDawn, dawnFactor * 0.72);
    if (sunsetFactor > 0) _curSky.lerp(_skySunset, sunsetFactor * 0.78);
    if (nightFactor > 0) _curSky.lerp(_skyNight, nightFactor);

    (this.scene.background as THREE.Color).copy(_curSky);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(_curSky);
      this.scene.fog.density = THREE.MathUtils.lerp(0.0054, 0.0085, nightFactor);
    }

    // Directional sun/moon key light
    if (isDayArc && sunY > 4) {
      this.sunLight.position.set(sunX * 0.65, Math.max(12, sunY * 0.8), sunZ);
      this.sunLight.intensity = THREE.MathUtils.lerp(1.9, 0.45, nightFactor);
      this.sunLight.color
        .copy(_sunDay)
        .lerp(_sunWarm, Math.max(dawnFactor, sunsetFactor) * 0.85);
    } else {
      this.sunLight.position.set(moonX * 0.6, Math.max(18, moonY * 0.8), -20);
      this.sunLight.intensity = 0.55;
      this.sunLight.color.copy(_moonCool);
    }

    // Hemisphere ambient fill
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.76, 0.28, nightFactor);
    this.hemiLight.color.setHex(nightFactor > 0.5 ? 0x3b82f6 : 0xdbeafe);
    this.hemiLight.groundColor.setHex(nightFactor > 0.5 ? 0x1e293b : 0x6b8e4e);

    // Building windows & street lanterns glow brightly at night
    this.regs.windowMaterial.emissiveIntensity = nightFactor * 2.3;
    this.regs.lanternBulbMaterial.emissiveIntensity = 0.12 + nightFactor * 2.6;
    this.nightLights.forEach((pl) => {
      pl.intensity = nightFactor * 14.5;
    });

    this.starMaterial.opacity = Math.max(0, (nightFactor - 0.35) / 0.65) * 0.92;
    this.fireflyMaterial.opacity = Math.max(0, (nightFactor - 0.45) / 0.55) * 0.95;
  }

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y,
    );
    if (dist > 6) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickables, false);
    if (hits.length > 0) {
      const locId = hits[0].object.userData.locationId as string | undefined;
      if (locId) {
        this.onSelectLocation(locId);
      }
    }
  };

  private lastHoverCheck = 0;
  private handlePointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - this.lastHoverCheck < 60) return;
    this.lastHoverCheck = now;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickables, false);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.onContextLostChange?.(true);
  };

  private handleContextRestored = () => {
    this.onContextLostChange?.(false);
  };

  private updateLabelProjections() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.labelSlots.forEach((btn, id) => {
      const anchor = this.locationAnchors.get(id);
      if (!anchor) return;
      _v3.copy(anchor).project(this.camera);
      // Behind camera or way off-screen
      if (_v3.z > 1 || _v3.z < -1) {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
        return;
      }
      const sx = ((_v3.x + 1) * 0.5) * w;
      const sy = ((-_v3.y + 1) * 0.5) * h;
      const inView = sx > -60 && sx < w + 60 && sy > 48 && sy < h - 20;
      btn.style.opacity = inView ? '1' : '0';
      btn.style.pointerEvents = inView ? 'auto' : 'none';
      btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.getElapsedTime();

    // Smooth camera flight damping
    if (this.isFlying) {
      const lambda = 5.5;
      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        this.flyTargetCam.x,
        lambda,
        delta,
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        this.flyTargetCam.y,
        lambda,
        delta,
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        this.flyTargetCam.z,
        lambda,
        delta,
      );
      this.controls.target.x = THREE.MathUtils.damp(
        this.controls.target.x,
        this.flyTargetLook.x,
        lambda,
        delta,
      );
      this.controls.target.y = THREE.MathUtils.damp(
        this.controls.target.y,
        this.flyTargetLook.y,
        lambda,
        delta,
      );
      this.controls.target.z = THREE.MathUtils.damp(
        this.controls.target.z,
        this.flyTargetLook.z,
        lambda,
        delta,
      );

      if (
        this.camera.position.distanceTo(this.flyTargetCam) < 0.08 &&
        this.controls.target.distanceTo(this.flyTargetLook) < 0.08
      ) {
        this.isFlying = false;
      }
    }

    this.controls.update();

    // Animate cute fish, frog, pigs, hens
    for (let i = 0; i < this.animated.length; i++) {
      this.animated[i].update(elapsed, delta);
    }

    // Animate drifting fireflies at night
    if (this.fireflyMaterial.opacity > 0.02) {
      const posAttr = this.fireflyPoints.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = this.fireflyBase[i * 3];
        const by = this.fireflyBase[i * 3 + 1];
        const bz = this.fireflyBase[i * 3 + 2];
        posAttr.setXYZ(
          i,
          bx + Math.sin(elapsed * 0.9 + i) * 1.1,
          by + Math.sin(elapsed * 1.7 + i * 0.7) * 0.35,
          bz + Math.cos(elapsed * 0.8 + i * 1.2) * 1.1,
        );
      }
      posAttr.needsUpdate = true;
    }

    this.updateLabelProjections();
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.controls.dispose();
    this.scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material.dispose();
        }
      }
    });
    this.regs.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
