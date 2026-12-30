const T = THREE,
  $ = (s) => document.querySelector(s),
  v = (...a) => new T.Vector3(...a);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
document.body.append(renderer.domElement);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(45, 1, 0.04, 900);
scene.fog = new T.FogExp2(0xeac09f, 0.0058);
const sun = new T.DirectionalLight(0xffce94, 3.45);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.normalBias = 0.015;
scene.add(sun.target);
scene.add(sun, new T.HemisphereLight(0xd3e0ff, 0xffc49d, 0.72));
const cube = new T.BoxGeometry(),
  leaf = new T.IcosahedronGeometry(1, 1),
  disc = new T.CylinderGeometry(0.5, 0.5, 1, 32),
  mat = new T.MeshStandardMaterial({ roughness: 0.82 });
let batch = new Map(),
  seed = 31;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function box(x, y, z, w, h, d, c, g = cube, r = 0) {
  if (g === cube && [0xc99d69, 0x80503b, 0xba9069, 0xad835e].includes(c))
    g = timber;
  if (!batch.has(g)) batch.set(g, []);
  batch
    .get(g)
    .push([
      new T.Matrix4().compose(
        v(x, y, z),
        new T.Quaternion().setFromAxisAngle(v(0, 1, 0), r),
        v(w, h, d),
      ),
      new T.Color(c),
    ]);
}
function flush(group) {
  for (const [g, list] of batch) {
    let mesh = new T.InstancedMesh(g, g.surface || mat, list.length);
    list.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = group !== scene && g !== rail;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  batch.clear();
}
const green = [0x476039, 0x718342, 0x344c37, 0x94a055],
  ink = 0x293734;

const load = new T.TextureLoader();
function panorama(file, key) {
  load.load(file, (t) => {
    t.mapping = T.EquirectangularReflectionMapping;
    t.colorSpace = T.SRGBColorSpace;
    if (key === "background") {
      t.mapping = T.UVMapping;
      const dome = new T.Mesh(
        new T.SphereGeometry(480, 72, 48).scale(-1, 1, 1),
        new T.MeshBasicMaterial({ map: t, fog: false, toneMapped: false }),
      );
      scene.add(dome);
      scene.background = new T.Color(0x8995a8);
    } else scene.environment = t;
    dirty = true;
  });
}
panorama("city.webp", "background");
panorama("light.webp", "environment");
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
function painted(size, paint) {
  let c = document.createElement("canvas");
  c.width = c.height = size;
  paint(c.getContext("2d"), size);
  let t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const texture = painted(512, (c, N) => {
  c.fillStyle = "#eee";
  c.fillRect(0, 0, N, N);
  for (let i = 0; i < 75000; i++) {
    c.fillStyle = `rgba(18,16,14,${rand() * 0.23})`;
    c.fillRect(rand() * N, rand() * N, 1, 1);
  }
});
const ripple = painted(512, (c, N) => {
  c.fillStyle = "#888";
  c.fillRect(0, 0, N, N);
  for (let i = 0; i < 2900; i++) {
    c.fillStyle = rand() < 0.5 ? "#ffffff65" : "#00000066";
    c.beginPath();
    c.ellipse(
      rand() * N,
      rand() * N,
      rand() * 19,
      rand() * 5,
      rand() * 0.4,
      0,
      7,
    );
    c.fill();
  }
});
ripple.repeat.set(3, 2);
const grove = painted(512, (c, N) => {
  for (let i = 0; i < 140; i++) {
    let a = rand() * 6.28,
      r = Math.sqrt(rand()) * 187,
      x = 256 + Math.cos(a) * r,
      y = 241 + Math.sin(a) * r;
    for (let j = 0; j < 90; j++) {
      let dx = rand() * 90 - 45,
        dy = rand() * 90 - 45;
      c.fillStyle = `hsl(${65 + rand() * 30},${23 + rand() * 22}%,${23 + rand() * 27 - y * 0.036 - dy * 0.15}%)`;
      c.beginPath();
      c.ellipse(
        x + dx,
        y + dy,
        rand() * 7 + 2,
        rand() * 4 + 2,
        rand() * 3,
        0,
        7,
      );
      c.fill();
    }
  }
});
grove.colorSpace = T.SRGBColorSpace;
function finish(geometry, options) {
  geometry.surface = new T.MeshStandardMaterial(options);
  return geometry;
}
function veneer(file, u, v) {
  const map = load.load(file, () => (dirty = true));
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(u, v);
  map.anisotropy = 8;
  return finish(cube.clone(), {
    map,
    bumpMap: map,
    bumpScale: 0.012,
    roughness: 0.48,
  });
}
const flooring = veneer("wood_floor_deck.webp", 4, 3),
  timber = veneer("wood_table_001.webp", 1, 1),
  glass = finish(cube.clone(), {
    metalness: 0.78,
    roughness: 0.09,
    envMapIntensity: 2.6,
  }),
  rail = finish(cube.clone(), {
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    roughness: 0.08,
    metalness: 0.64,
    envMapIntensity: 3,
  }),
  water = finish(cube.clone(), {
    roughness: 0.09,
    metalness: 0.7,
    envMapIntensity: 1.55,
    bumpMap: ripple,
    bumpScale: 0.21,
  }),
  plants = finish(new T.PlaneGeometry(), {
    map: grove,
    side: T.DoubleSide,
    alphaTest: 0.47,
  }),
  glow = finish(cube.clone(), { emissive: 0xffa653, emissiveIntensity: 2.6 });
mat.map = texture;
const bulb = finish(new T.SphereGeometry(0.5, 32, 16), {
  emissive: 0xffae51,
  emissiveIntensity: 3,
});
const soft = finish(new T.BoxGeometry(1, 1, 1, 10, 10, 10), {
  map: texture,
  roughness: 0.92,
});
const points = soft.attributes.position;
for (let i = 0; i < points.count; i++) {
  const p = v().fromBufferAttribute(points, i),
    center = p.clone().clampScalar(-0.32, 0.32),
    rounded = center.clone().addScaledVector(p.sub(center).normalize(), 0.18);
  points.setXYZ(i, rounded.x, rounded.y, rounded.z);
  soft.attributes.normal.setXYZ(i, p.x, p.y, p.z);
}

function tree(x, y, z, s) {
  box(x, y + s * 0.42, z, s * 0.041, s * 0.84, s * 0.041, 0x563119, disc);
  for (let i = 0; i < 4; i++)
    box(
      x,
      y + s * 0.94,
      z,
      s * 1.13,
      s * 1.38,
      1,
      0xffffff,
      plants,
      i * 0.785 + rand() * 0.12,
    );
}
// Landscaped rooftop podium
box(0, -5, 0, 35, 10, 31, 0x303338);
box(0, 0.01, 0, 35.5, 0.18, 31.5, 0x948979);
for (let i = -16; i <= 16; i++) box(i, 0.103, 0, 0.012, 0.008, 31.45, ink);
for (let i = -15; i <= 15; i++) box(0, 0.103, i, 35.45, 0.008, 0.012, ink);
for (let j = 1; j <= 4; j++) {
  box(0, -j * 2.35, 0, 35.6, 0.19, 31.6, 0xc0ad94);
  box(0, -j * 2.35 - 0.13, 0, 35.48, 0.04, 31.48, 0xffdca5, glow);
}
for (let i of [-1, 1]) {
  box(i * 15, 0.35, 0, 4, 0.65, 30, 0x595546);
  box(0, 0.35, i * 13, 26, 0.65, 3, 0x595546);
  for (let j = 0; j < 52; j++) {
    tree(i * (14 + rand() * 2), 0.59, rand() * 29 - 14.5, 1.3 + rand() * 3.5);
    tree(rand() * 25 - 12.5, 0.59, i * (12 + rand() * 2), 0.8 + rand() * 2.2);
  }
}
flush(scene);
const tower = new T.Group();
scene.add(tower);
let n = 10,
  h = 6,
  style = "Modern",
  pool = true,
  roofY,
  started;
function build() {
  seed = 15;
  tower.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
  });
  tower.clear();
  roofY = (n - 1) * 3.3;
  const radius = roofY / 2 + 18;
  sun.target.position.set(0, roofY / 2, 0);
  sun.position.set(-64, roofY / 2 + 25, 53);
  Object.assign(sun.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    far: 180,
  });
  sun.shadow.camera.updateProjectionMatrix();
  let jap = style === "Japandi",
    wood = jap ? 0xc99d69 : 0x80503b,
    stone = jap ? 0xeedbc1 : 0xe9e1d1;
  for (let i = 0; i < n; i++) {
    let last = i === n - 1,
      H = last ? h : 3.3,
      L = new T.Group();
    tower.add(L);
    L.position.y = i * 3.3;
    box(0, 0, 0, 22, 0.35, 17, stone);
    box(0, -0.24, 0, 21.8, 0.14, 16.8, wood);
    box(0, -0.318, 8.29, 21.5, 0.034, 0.032, 0xffddb4, glow);
    box(10.72, -0.318, 0, 0.026, 0.034, 16.3, 0xffddb4, glow);
    if (!last) {
      box(0, H / 2, 0, 17, H, 11, 0xb0bec4, glass);
      for (let j = -8; j <= 8; j += 2) {
        box(j, 1.6, 0, 0.1, 3.2, 11.15, ink);
        if (rand() > 0.59 && j < 8) {
          box(j + 1, 1.58, 5.53, 1.91, 2.77, 0.018, 0xfac387, timber);
          for (let q = 0; q < 15; q++)
            box(j + 0.1 + q * 0.129, 1.57, 5.56, 0.031, 2.78, 0.025, 0xbda280);
        }
      }
      for (let j = -5; j <= 5; j += 2) box(0, 1.6, j, 17.1, 3.2, 0.12, ink);
      for (let k = 0; k < 19; k++)
        box(
          (i % 2 ? 3 : -8) + k * 0.29,
          1.6,
          5.96,
          0.14,
          3.2,
          0.58,
          wood,
          cube,
          0.28,
        );
      for (let k = 0; k < 12; k++)
        box(8.96, 1.6, (i % 2 ? -5 : 0.7) + k * 0.32, 0.55, 3.2, 0.15, wood);
    } else {
      box(0, H, -2, 21, 0.34, 12, stone);
      box(0, H - 0.22, -2, 20.8, 0.15, 11.8, wood);
      box(0, H / 2, -7, 19, H, 0.25, wood);
      box(-9, H / 2, -2, 0.25, H, 10, stone);
      for (let j = -9; j <= 9; j += 3) box(j, H / 2, 3, 0.11, H, 0.11, ink);
      for (let k = 0; k < 30; k++)
        box(9, H / 2, -7 + k * 0.32, 0.4, H, 0.12, wood, cube, -0.45);
      box(0, 0.19, -2, 17.8, 0.04, 9.95, jap ? 0xe9c497 : 0xb98460, flooring);
      // Deck daybeds and rolled towels
      for (let x of [-7.25, -5.7]) {
        box(x, 0.32, 5.08, 1.14, 0.28, 2.52, wood);
        box(x, 0.55, 5.08, 1.13, 0.2, 2.5, stone, soft);
        box(x, 0.75, 4.22, 0.93, 0.21, 0.51, 0xe9decd, soft);
        box(x, 0.69, 5.69, 1.14, 0.08, 0.51, 0x405e60, soft);
      }
      // Low asymmetric pottery and a stack of books
      for (let i = 0; i < 3; i++)
        box(
          -2.51,
          0.716 + i * 0.054,
          0.49,
          0.42,
          0.05,
          0.31,
          [ink, 0xe1caba, wood][i],
          cube,
          i * 0.19,
        );
      for (let j of [3, 5])
        for (let k of [-1.46, -0.54]) {
          box(j, 1.083, k, 0.43, 0.024, 0.43, ink, disc);
          box(j, 1.102, k, 0.36, 0.025, 0.36, stone, disc);
          box(j + 0.28, 1.08, k, 0.03, 0.02, 0.28, 0xc0ad94);
        }
      for (let j of [-7.8, 7.8])
        for (let k = 0; k < 23; k++)
          box(
            j + k * 0.052 - 0.55,
            H / 2,
            2.71 + Math.sin(k * 1.6) * 0.06,
            0.062,
            H - 0.3,
            0.07,
            k % 3 ? 0xc1aa91 : 0xe9daca,
          );
      box(-2, 0.23, 0, 6, 0.05, 4, 0xe0cdb1);
      box(-2, 0.34, -1.62, 4.52, 0.17, 1.15, ink, soft);
      for (let j of [-3.5, -2, -0.5]) {
        box(j, 0.54, -1.53, 1.49, 0.33, 1.3, stone, soft);
        box(j, 0.86, -2.05, 1.49, 0.94, 0.33, stone, soft);
        box(
          j + 0.21,
          0.96,
          -1.77,
          0.57,
          0.55,
          0.24,
          jap ? 0xb5a991 : 0x9a5430,
          soft,
          0.22,
        );
      }
      for (let j of [-4.33, 0.33])
        box(j, 0.68, -1.56, 0.23, 0.69, 1.35, stone, soft);
      for (let i = 0; i < 64; i++)
        box(-8.8 + i * 0.28, H / 2, -6.79, 0.075, H, 0.12, wood);
      for (let j of [-3.8, -1.8, 0.2]) {
        box(j, 1.98, -6.62, 1.83, 2.44, 0.14, ink);
        box(j, 1.98, -6.52, 1.76, 2.36, 0.1, stone);
        box(
          j,
          1.95,
          -6.45,
          1.28,
          1.9,
          0.05,
          j < -3 ? 0xab5f41 : j < 0 ? 0x283532 : 0x997552,
          soft,
        );
      }
      for (let j of [-7, 7]) {
        box(j, 0.54, 1.5, 0.87, 0.7, 0.87, 0x80614a, disc);
        box(j, 0.9, 1.5, 0.8, 0.03, 0.8, ink, disc);
      }
      for (let j of [-8, -5, -2, 1, 4, 7])
        box(j, H - 0.31, 0.9, 0.13, 0.025, 0.13, 0xffdac0, bulb);
      for (let j of [-5, 4]) {
        const light = new T.PointLight(0xffbf78, 19, 10);
        light.position.set(j, 2.55, -2);
        L.add(light);
      }
      box(-2, 0.45, 0.46, 1.2, 0.36, 1.2, wood, disc);
      box(-2, 0.65, 0.46, 1.83, 0.08, 1.83, stone, disc);
      box(-2, 0.78, 0.46, 0.34, 0.21, 0.34, ink, disc);
      box(4, 1, -1, 3.7, 0.14, 1.5, wood);
      for (let j of [3, 5]) {
        box(j, 0.6, -1, 0.4, 0.8, 0.9, ink);
        for (let k of [-2.2, 0.2]) {
          for (let a of [-0.24, 0.24])
            for (let b of [-0.21, 0.21])
              box(j + a, 0.42, k + b, 0.045, 0.45, 0.045, ink);
          box(j, 0.7, k, 0.62, 0.14, 0.62, stone, soft);
          box(j, 0.92, k + (k > 0 ? 0.3 : -0.3), 0.64, 0.59, 0.12, wood, soft);
        }
      }
      for (let x of [3, 4, 5]) {
        box(x, H / 2 + 1, -1, 0.02, H - 2, 0.02, ink);
        box(x, 2.12, -1, 0.38, 0.38, 0.38, 0xffd57a, bulb);
      }
      for (let x of [-7, 7]) tree(x, 0.2, 1.5, 1.9);
      if (pool) {
        for (let x of [-3.1, 9.1]) box(x, 0.44, 6, 0.18, 0.58, 4.86, stone);
        box(3, 0.44, 3.52, 12, 0.58, 0.14, stone);
        box(3, 0.44, 6, 12, 0.54, 4.9, 0x21414a);
        box(3, 0.73, 6, 12, 0.05, 4.9, 0x307b83, water);
      }
    }
    for (let sign of [-1, 1]) {
      box(0, 0.68, sign * 8.34, 21.6, 1, 0.022, 0x83a6ab, rail);
      box(sign * 10.8, 0.68, 0, 0.022, 1, 16.7, 0x83a6ab, rail);
      box(0, 1.18, sign * 8.34, 21.7, 0.065, 0.065, ink);
      box(sign * 10.8, 1.18, 0, 0.065, 0.065, 16.7, ink);
      for (let k = -10; k <= 10; k++)
        box(k, 0.65, sign * 8.34, 0.04, 1.06, 0.04, ink);
      for (let k = -8; k <= 8; k++)
        box(sign * 10.8, 0.65, k, 0.04, 1.06, 0.04, ink);
      box(sign * 9.8, H / 2, -2, 0.46, H, 0.5, stone);
      tree(sign * 9.8, 0.24, -5.3, 1.65);
    }
    let X = last ? -7 : i % 2 ? -5 : 5;
    box(X, 0.52, 7.65, 6, 0.71, 1.36, stone);
    for (let k = 0; k < 19; k++)
      box(
        X - 2.7 + 0.3 * k,
        0.97,
        7.65,
        0.85,
        0.54 + rand() * 0.55,
        0.5,
        0xffffff,
        plants,
        rand() * 2,
      );
    tree(X, 0.65, 7.5, 1.25);
    flush(L);
  }
  started = performance.now();
  $("output").textContent =
    `${n} floors · ${style} · ${h} m ceiling${pool ? " · Pool" : ""}`;
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let startFov = 45,
  startRotation = new T.Quaternion(),
  lastFrame = 0,
  aimYaw = 0.62,
  aimPitch = 0.08,
  aimZoom = 1;
let mode = "outside",
  yaw = 0.62,
  pitch = 0.08,
  zoom = 1,
  from,
  fly = -5000;
function view(id) {
  startFov = camera.fov;
  startRotation.copy(camera.quaternion);
  from = camera.position.clone();

  fly = performance.now();
  mode = id;
  yaw = id === "outside" ? 0.62 : id === "inside" ? 0.9 : 0.4;
  pitch = id === "outside" ? 0.08 : id === "inside" ? -0.07 : 0.32;
  zoom = 1;
  aimYaw = yaw;
  aimPitch = pitch;
  aimZoom = zoom;
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.toggle("active", b.id === id));
}
document
  .querySelectorAll("nav button")
  .forEach((b) => (b.onclick = () => view(b.id)));
function apply(text) {
  let s = text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ""),
    m = s.match(/(\d+)\s*[- ]?(floor|andar|pavimento|stor)/);
  if (!m && !/japandi|modern|piscina|pool|dupl|double|normal|single/.test(s)) {
    $("output").textContent = "Try: 8 floors, Japandi, double height, pool";
    return;
  }
  if (m) n = Math.min(24, Math.max(3, +m[1]));
  if (/japandi/.test(s)) style = "Japandi";
  if (/modern/.test(s)) style = "Modern";
  if (/dupl|double/.test(s)) h = 6;
  if (/normal|single/.test(s)) h = 3;
  if (/pool|piscina/.test(s))
    pool = !/(sem|no|without|remove) (a )?(pool|piscina)/.test(s);
  build();
  if (!m) started -= 3000;
  renderer.shadowMap.needsUpdate = true;
  view(m ? "outside" : mode);
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  apply($("input").value);
  $("input").value = "";
  $("input").blur();
};
document
  .querySelectorAll("aside button")
  .forEach((b) => (b.onclick = () => apply(b.innerText)));
const canvas = renderer.domElement;
let drag;
canvas.onpointerdown = (e) => {
  drag = e;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (!drag) return;
  aimYaw -= (e.clientX - drag.clientX) * 0.008;
  aimPitch = T.MathUtils.clamp(
    aimPitch + (e.clientY - drag.clientY) * 0.006,
    mode === "inside" ? -0.85 : 0.04,
    1.36,
  );
  drag = e;
};
canvas.onpointerup = canvas.onpointercancel = () => (drag = null);
canvas.onwheel = (e) =>
  (aimZoom = T.MathUtils.clamp(
    aimZoom * Math.exp(e.deltaY * 0.001),
    0.53,
    1.6,
  ));
function resize() {
  camera.aspect = innerWidth / innerHeight;
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight);
}
window.onresize = resize;
resize();
build();
let dirty = true,
  settled = false;
for (let event of ["pointermove", "wheel", "resize", "click", "keydown"])
  window.addEventListener(event, () => (dirty = true));
renderer.shadowMap.autoUpdate = false;
let previousAge = -1;
function draw(now) {
  const damping = reduced.matches
    ? 1
    : 1 - Math.exp(-Math.max(0, now - lastFrame) / 85);
  lastFrame = now;
  const active =
    Math.abs(yaw - aimYaw) +
      Math.abs(pitch - aimPitch) +
      Math.abs(zoom - aimZoom) >
    0.00008;
  yaw += (aimYaw - yaw) * damping;
  pitch += (aimPitch - pitch) * damping;
  zoom += (aimZoom - zoom) * damping;
  let age = (now - started) / 1000,
    t = reduced.matches ? 1 : T.MathUtils.smootherstep(now - fly, 0, 1900),
    interior = mode === "inside",
    wide = Math.max(1, 0.78 / camera.aspect);
  if (reduced.matches) age = 3;
  let direction = v(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch),
  );
  let target = v(0, mode === "outside" ? (roofY + h) * 0.39 : roofY + 1, 0),
    pos = target
      .clone()
      .addScaledVector(
        direction,
        (mode === "outside"
          ? Math.max(52 * wide, (roofY + h) * 2.04)
          : 24 * wide) * zoom,
      );
  if (interior) {
    pos = v(-6.65, roofY + 1.64, -3.58);
    target = pos.clone().addScaledVector(direction, 6);
  }
  camera.position.copy(pos);
  camera.lookAt(target);
  if (t < 1) {
    const endRotation = camera.quaternion.clone();
    camera.quaternion.copy(startRotation).slerp(endRotation, t);
    camera.position.lerpVectors(from, pos, t);
    if (interior || from.z < 0) {
      const arc = 4 * t * (1 - t);
      camera.position.y += arc * Math.max(2, roofY + 2 - (pos.y + from.y) / 2);
      camera.position.z += arc * 5;
    }
  }
  scene.fog.density = 0.0007;
  camera.fov = T.MathUtils.lerp(
    startFov,
    interior ? Math.min(96, 63 * zoom) : 45,
    t,
  );
  camera.updateProjectionMatrix();
  tower.children.forEach(
    (g, i) =>
      (g.scale.y = Math.max(
        0.001,
        T.MathUtils.smootherstep(age - (i / n) * 0.72, 0, 0.65),
      )),
  );
  if (dirty || active || age < 2 || t < 1 || !settled) {
    renderer.shadowMap.needsUpdate ||=
      age < 1.5 ||
      previousAge < 1.5 ||
      previousAge > age ||
      (dirty && reduced.matches);
    previousAge = age;
    const ratio = Math.min(
      devicePixelRatio,
      active || t < 1 || age < 1.4 ? 0.85 : 1.75,
    );
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    ripple.offset.set(now * 0.000016, now * 0.00001);
    renderer.render(scene, camera);
    dirty = false;
    settled = !active && t === 1 && age >= 2;
  }
}
function render(now) {
  draw(now);
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
