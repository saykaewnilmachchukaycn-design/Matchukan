import { MAP_LOCATIONS } from '../data/locations';

export function downloadStandaloneHtml(): void {
  const locationsJson = JSON.stringify(MAP_LOCATIONS);

  const html = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ศูนย์การเรียนรู้เศรษฐกิจพอเพียง ชีววิถี — แผนที่ 3 มิติ</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@500;600;700&family=Sarabun:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; font-family: 'Sarabun', sans-serif; background: #CBEBF7; }
    #canvas-wrap { position: fixed; inset: 0; }
    #labels-layer { position: fixed; inset: 0; pointer-events: none; z-index: 10; }
    .floating-label {
      position: absolute; left: 0; top: 0; pointer-events: auto; cursor: pointer;
      padding: 4px 10px; border-radius: 8px; border: 1px solid rgba(15,23,42,0.14);
      background: rgba(255,255,255,0.94); color: #0f172a; font-family: 'Prompt', sans-serif;
      font-size: 12px; font-weight: 600; white-space: nowrap;
      box-shadow: 0 3px 10px rgba(0,0,0,0.14); transition: background 0.15s, color 0.15s;
    }
    .floating-label.active, .floating-label:hover { background: #0f766e; color: #fff; border-color: #0f766e; }
    .topbar {
      position: fixed; top: 14px; left: 14px; right: 14px; z-index: 20;
      display: flex; align-items: center; justify-content: space-between; gap: 12px; pointer-events: none;
    }
    .panel {
      pointer-events: auto; background: rgba(255,255,255,0.94); color: #0f172a;
      border: 1px solid rgba(15,23,42,0.1); border-radius: 12px; box-shadow: 0 6px 20px rgba(0,0,0,0.12);
    }
    .brand { padding: 10px 16px; font-family: 'Prompt', sans-serif; font-weight: 700; font-size: 16px; }
    .actions { display: flex; gap: 8px; pointer-events: auto; }
    .btn {
      padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(15,23,42,0.12);
      background: rgba(255,255,255,0.94); color: #0f172a; font-family: 'Prompt', sans-serif;
      font-size: 13px; font-weight: 500; cursor: pointer;
    }
    .btn:hover { background: #f0fdfa; border-color: #0f766e; color: #0f766e; }
    .left-menu {
      position: fixed; top: 74px; left: 14px; bottom: 14px; width: 240px; z-index: 20;
      display: flex; flex-direction: column; overflow: hidden;
    }
    .left-menu-head { padding: 12px 14px; border-bottom: 1px solid rgba(15,23,42,0.08); font-family: 'Prompt', sans-serif; font-weight: 600; font-size: 14px; }
    .left-menu-list { flex: 1; overflow-y: auto; padding: 8px; }
    .zone-title { font-family: 'Prompt', sans-serif; font-size: 11px; font-weight: 600; color: #64748b; padding: 8px 8px 4px; }
    .loc-btn {
      width: 100%; text-align: left; padding: 7px 10px; border: none; border-radius: 8px;
      background: transparent; color: #1e293b; font-size: 13px; cursor: pointer; display: block;
    }
    .loc-btn:hover { background: #f1f5f9; }
    .loc-btn.active { background: #0f766e; color: #fff; font-weight: 600; }
    .right-time {
      position: fixed; top: 74px; right: 14px; width: 220px; padding: 14px; z-index: 20;
    }
    .time-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px; font-family: 'Prompt', sans-serif; font-size: 13px; font-weight: 600; }
    .time-slider { width: 100%; margin: 8px 0 10px; cursor: pointer; }
    .preset-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
    .preset-btn {
      padding: 5px 4px; font-size: 11px; border-radius: 6px; border: 1px solid rgba(15,23,42,0.12);
      background: #f8fafc; cursor: pointer; font-family: 'Prompt', sans-serif;
    }
    .preset-btn:hover { background: #e2e8f0; }
    .info-card {
      position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); width: min(460px, 90vw);
      padding: 14px 16px; z-index: 25; display: none;
    }
    .info-card h3 { font-family: 'Prompt', sans-serif; font-size: 16px; margin-bottom: 4px; }
    .info-card p { font-size: 13px; color: #334155; line-height: 1.5; }
  </style>
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.170.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.170.0/examples/jsm/"
      }
    }
  </script>
</head>
<body>
  <div id="canvas-wrap"></div>
  <div id="labels-layer"></div>

  <div class="topbar">
    <div class="panel brand">ศูนย์การเรียนรู้เศรษฐกิจพอเพียง ชีววิถี</div>
    <div class="actions">
      <button class="btn" id="btn-reset">ภาพรวมทั้งหมด</button>
      <button class="btn" id="btn-toggle-labels">ซ่อน/แสดงป้ายชื่อ</button>
    </div>
  </div>

  <aside class="panel left-menu">
    <div class="left-menu-head">รายชื่ออาคารและฐานเรียนรู้</div>
    <div class="left-menu-list" id="menu-list"></div>
  </aside>

  <aside class="panel right-time">
    <div class="time-head">
      <span>เวลา กลางวัน / กลางคืน</span>
      <span id="time-readout">13:30</span>
    </div>
    <input class="time-slider" id="time-slider" type="range" min="5" max="23.5" step="0.1" value="13.5" />
    <div class="preset-grid">
      <button class="preset-btn" data-hour="6.5">เช้า</button>
      <button class="preset-btn" data-hour="12.5">กลางวัน</button>
      <button class="preset-btn" data-hour="17.8">เย็น</button>
      <button class="preset-btn" data-hour="21.5">กลางคืน</button>
    </div>
  </aside>

  <div class="panel info-card" id="info-card">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
      <span id="info-zone" style="font-size:11px;color:#0f766e;font-weight:600;"></span>
      <button id="info-close" style="border:none;background:none;cursor:pointer;font-size:15px;">✕</button>
    </div>
    <h3 id="info-title"></h3>
    <p id="info-desc"></p>
  </div>

  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

    const LOCATIONS = ${locationsJson};
    const ZONE_LABELS = { front: 'ด้านหน้า (ทิศใต้)', center: 'โซนกลาง', left: 'โซนซ้าย', right: 'โซนขวา' };

    const wrap = document.getElementById('canvas-wrap');
    const labelsLayer = document.getElementById('labels-layer');
    const menuList = document.getElementById('menu-list');
    const timeSlider = document.getElementById('time-slider');
    const timeReadout = document.getElementById('time-readout');
    const infoCard = document.getElementById('info-card');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#CBEBF7');
    scene.fog = new THREE.FogExp2('#CBEBF7', 0.0058);

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.5, 360);
    camera.position.set(0, 34, 48);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    wrap.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.minDistance = 8;
    controls.maxDistance = 86;

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x6b8e4e, 0.78);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff8e7, 1.8);
    sun.position.set(28, 42, 24);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const d = 44;
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
    sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    scene.add(sun);

    const windowMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, emissive: 0xffb84d, emissiveIntensity: 0, flatShading: true });
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffb733, emissiveIntensity: 0.1 });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x2ec4e6, roughness: 0.15, transparent: true, opacity: 0.88, flatShading: true });

    const ground = new THREE.Mesh(new THREE.BoxGeometry(72, 1.2, 52), new THREE.MeshStandardMaterial({ color: 0x7bcb62, roughness: 0.9, flatShading: true }));
    ground.position.y = -0.6;
    ground.receiveShadow = true;
    scene.add(ground);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(73.2, 2.2, 53.2), new THREE.MeshStandardMaterial({ color: 0x8d6346, roughness: 0.95 }));
    skirt.position.y = -2.25;
    scene.add(skirt);

    const pathMat = new THREE.MeshStandardMaterial({ color: 0xe6cfa8, roughness: 0.9 });
    [[3.8, 34, 0, 7], [38, 2.8, -1, 14.5], [58, 3, 0, -10.5]].forEach(([w, dp, x, z]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, dp), pathMat);
      p.position.set(x, 0.04, z);
      p.receiveShadow = true;
      scene.add(p);
    });

    const nightLights = [];
    [[0,4,21.5],[0,4.2,10.5],[-11.5,3.6,16.5],[-14,3.8,-12],[16,3.8,-12],[20,3.6,13]].forEach(([x,y,z]) => {
      const pl = new THREE.PointLight(0xffb74d, 0, 22, 1.5);
      pl.position.set(x, y, z);
      scene.add(pl);
      nightLights.push(pl);
    });

    const labelBtns = new Map();
    const clickables = [];
    LOCATIONS.forEach((loc) => {
      const g = new THREE.Group();
      g.position.set(...loc.position);
      const col = new THREE.Color(loc.accentColor);

      if (loc.id.includes('pond') || loc.id === 'khlong_sai_kai') {
        const pond = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.0, 0.25, 10), waterMat);
        pond.position.y = 0.12;
        g.add(pond);
      } else if (loc.id === 'big_tree' || loc.id === 'mango_grove') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 2.6, 7), new THREE.MeshStandardMaterial({ color: 0x7c4d2b, flatShading: true }));
        trunk.position.y = 1.3;
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), new THREE.MeshStandardMaterial({ color: col, flatShading: true }));
        crown.position.y = 3.5;
        g.add(trunk, crown);
      } else if (loc.id.includes('plot') || loc.id.includes('garden') || loc.id === 'dragon_tea') {
        const bed = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.45, 3.2), new THREE.MeshStandardMaterial({ color: 0xa47148, flatShading: true }));
        bed.position.y = 0.22;
        const veg = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.4, 2.8), new THREE.MeshStandardMaterial({ color: col, flatShading: true }));
        veg.position.y = 0.55;
        g.add(bed, veg);
      } else {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.3, 3.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc, flatShading: true }));
        wall.position.y = 1.15;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.5, 4), new THREE.MeshStandardMaterial({ color: col, flatShading: true }));
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 3.05;
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 3.3), windowMat);
        win.position.y = 1.35;
        g.add(wall, roof, win);
      }

      g.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.userData.locId = loc.id; clickables.push(c); } });
      scene.add(g);

      const btn = document.createElement('button');
      btn.className = 'floating-label';
      btn.textContent = loc.shortName;
      btn.onclick = () => selectLoc(loc.id);
      labelsLayer.appendChild(btn);
      labelBtns.set(loc.id, btn);
    });

    // Street lanterns
    [[-4.2,22],[4.2,22],[-4.2,12.8],[4.2,12.8],[-9.5,13.5],[9.5,13.5],[-14,-10.5],[16,-10.5]].forEach(([lx,lz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.09,2.5,6), new THREE.MeshStandardMaterial({color:0x2d3748}));
      post.position.set(lx, 1.25, lz);
      const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22,0), bulbMat);
      bulb.position.set(lx, 2.7, lz);
      scene.add(post, bulb);
    });

    // Build Left Menu
    ['front', 'center', 'left', 'right'].forEach((zone) => {
      const zTitle = document.createElement('div');
      zTitle.className = 'zone-title';
      zTitle.textContent = ZONE_LABELS[zone];
      menuList.appendChild(zTitle);
      LOCATIONS.filter(l => l.zone === zone).forEach((loc) => {
        const b = document.createElement('button');
        b.className = 'loc-btn';
        b.dataset.id = loc.id;
        b.textContent = loc.shortName;
        b.onclick = () => selectLoc(loc.id);
        menuList.appendChild(b);
      });
    });

    let flyCam = null, flyLook = null, activeId = null;
    function selectLoc(id) {
      const loc = LOCATIONS.find(l => l.id === id);
      if (!loc) return;
      activeId = id;
      flyLook = new THREE.Vector3(loc.position[0], 1.2, loc.position[2]);
      flyCam = new THREE.Vector3(loc.position[0] + loc.cameraOffset[0], loc.cameraOffset[1], loc.position[2] + loc.cameraOffset[2]);
      document.querySelectorAll('.loc-btn').forEach(el => el.classList.toggle('active', el.dataset.id === id));
      labelBtns.forEach((el, k) => el.classList.toggle('active', k === id));
      document.getElementById('info-zone').textContent = loc.zoneLabel;
      document.getElementById('info-title').textContent = loc.name;
      document.getElementById('info-desc').textContent = loc.description;
      infoCard.style.display = 'block';
    }

    document.getElementById('btn-reset').onclick = () => {
      activeId = null;
      flyLook = new THREE.Vector3(0, 0, 2);
      flyCam = new THREE.Vector3(0, 34, 48);
      infoCard.style.display = 'none';
      document.querySelectorAll('.loc-btn').forEach(el => el.classList.remove('active'));
      labelBtns.forEach(el => el.classList.remove('active'));
    };
    document.getElementById('info-close').onclick = () => { infoCard.style.display = 'none'; };
    let labelsVisible = true;
    document.getElementById('btn-toggle-labels').onclick = () => {
      labelsVisible = !labelsVisible;
      labelsLayer.style.display = labelsVisible ? 'block' : 'none';
    };
    controls.addEventListener('start', () => { flyCam = null; flyLook = null; });

    function updateTime(hour) {
      const h = Math.floor(hour);
      const m = Math.round((hour - h) * 60);
      timeReadout.textContent = String(h).padStart(2,'0') + ':' + String(m === 60 ? 0 : m).padStart(2,'0');
      let night = 0;
      if (hour < 6) night = 1;
      else if (hour < 7.5) night = 1 - (hour - 6) / 1.5;
      else if (hour > 17 && hour < 19) night = (hour - 17) / 1.8;
      else if (hour >= 19) night = 1;
      night = Math.max(0, Math.min(1, night));
      const skyCol = new THREE.Color('#CBEBF7').lerp(new THREE.Color('#0E182D'), night);
      scene.background.copy(skyCol);
      scene.fog.color.copy(skyCol);
      sun.intensity = THREE.MathUtils.lerp(1.8, 0.45, night);
      hemi.intensity = THREE.MathUtils.lerp(0.78, 0.28, night);
      windowMat.emissiveIntensity = night * 2.3;
      bulbMat.emissiveIntensity = 0.1 + night * 2.6;
      nightLights.forEach(pl => pl.intensity = night * 14);
    }
    timeSlider.oninput = (e) => updateTime(parseFloat(e.target.value));
    document.querySelectorAll('.preset-btn').forEach(b => {
      b.onclick = () => { const h = parseFloat(b.dataset.hour); timeSlider.value = h; updateTime(h); };
    });
    updateTime(13.5);

    const v3 = new THREE.Vector3();
    function animate() {
      requestAnimationFrame(animate);
      if (flyCam && flyLook) {
        camera.position.lerp(flyCam, 0.08);
        controls.target.lerp(flyLook, 0.08);
        if (camera.position.distanceTo(flyCam) < 0.1) { flyCam = null; flyLook = null; }
      }
      controls.update();
      LOCATIONS.forEach((loc) => {
        const btn = labelBtns.get(loc.id);
        if (!btn) return;
        v3.set(loc.position[0], loc.labelHeight, loc.position[2]).project(camera);
        if (v3.z > 1 || v3.z < -1) { btn.style.opacity = '0'; return; }
        const sx = (v3.x + 1) * 0.5 * window.innerWidth;
        const sy = (-v3.y + 1) * 0.5 * window.innerHeight;
        btn.style.opacity = '1';
        btn.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-100%)';
      });
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'chiwawithi-3d-map.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
