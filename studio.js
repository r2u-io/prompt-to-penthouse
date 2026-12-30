const T = THREE,
  $ = (s) => document.querySelector(s),
  v = (...a) => new T.Vector3(...a);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
document.body.append(renderer.domElement);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(45, 1, 0.04, 900);
scene.fog = new T.FogExp2(0xffdfbc, 0.0058);
const sun = new T.DirectionalLight(0xffdeb1, 2.1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.035;
scene.add(sun.target);
scene.add(sun, new T.HemisphereLight(0xfffaff, 0x948576, 1.82));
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
    let mesh = new T.InstancedMesh(g, mat, list.length);
    list.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = group !== scene;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  batch.clear();
}
const green = [0x476039, 0x718342, 0x344c37, 0x94a055],
  ink = 0x293734;
function tree(x, y, z, s) {
  box(x, y + s * 0.5, z, s * 0.095, s, s * 0.095, 0x624837);
  for (let i = 0; i < 5; i++)
    box(
      x + (rand() - 0.5) * s,
      y + s * (0.82 + rand() * 0.65),
      z + (rand() - 0.5) * s,
      s * 0.49,
      s * 0.57,
      s * 0.47,
      green[i % 4],
      leaf,
    );
}
box(0, -0.4, 0, 800, 0.7, 800, 0x79835a);
box(0, 0, 0, 36, 0.25, 31, 0xc0ad94);
for (let i = 0; i < 850; i++) {
  let x = rand() * 260 - 130,
    z = rand() * 260 - 130;
  if (Math.abs(x) > 18 || Math.abs(z) > 16) tree(x, 0, z, 2 + rand() * 6);
}
for (let i = 0; i < 450; i++) {
  let a = rand() * 6.28,
    r = 177 + rand() * 140,
    x = Math.sin(a) * r,
    z = Math.cos(a) * r,
    h = 8 + rand() * 64,
    w = 7 + rand() * 13;
  box(x, h / 2, z, w, h, 12, [0xa69b90, 0xd4cbbc, 0x869292][i % 3]);
  for (let k = 3; k < h; k += 3) box(x, k, z, w + 0.1, 1, 12.1, 0x52636c);
  box(x, h + 1, z, w / 2, 2, 7, 0xb5aba2);
}
for (let i = -1; i <= 1; i += 2)
  for (let k = -13; k <= 13; k += 5) tree(15 * i, 0, k, 4);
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
  sun.position.set(65, roofY / 2 + 56, 52);
  Object.assign(sun.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    far: 180,
  });
  sun.shadow.camera.updateProjectionMatrix();
  let jap = style === "Japandi",
    wood = jap ? 0xc99d69 : 0x9a5430,
    stone = jap ? 0xeedbc1 : 0xe9e1d1;
  for (let i = 0; i < n; i++) {
    let last = i === n - 1,
      H = last ? h : 3.3,
      L = new T.Group();
    tower.add(L);
    L.position.y = i * 3.3;
    box(0, 0, 0, 22, 0.35, 17, stone);
    box(0, -0.24, 0, 21.8, 0.14, 16.8, wood);
    if (!last) {
      box(0, H / 2, 0, 17, H, 11, [0x234047, 0x335158, 0x33474b][i % 3]);
      for (let j = -8; j <= 8; j += 2) {
        box(j, 1.6, 0, 0.1, 3.2, 11.15, ink);
        if (rand() > 0.74) box(j, 0.99, 5.55, 1.75, 1.55, 0.03, 0xeeb671);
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
      for (let j = -35; j <= 35; j++)
        box(j * 0.25, 0.19, -2, 0.246, 0.04, 9.95, j % 3 ? 0xba9069 : 0xad835e);
      box(-2, 0.23, 0, 6, 0.05, 4, 0xe0cdb1);
      box(-2, 0.49, -1.62, 4.7, 0.52, 1.35, 0xd7bfa1);
      box(-2, 0.88, -2.14, 4.7, 0.82, 0.35, stone);
      for (let j = -3; j <= -1; j++) {
        box(-2 + (j + 2) * 1.5, 0.8, -1.5, 1.46, 0.22, 1, stone);
        box(
          -2 + (j + 2) * 1.5,
          1.07,
          -1.9,
          0.61,
          0.58,
          0.24,
          jap ? 0xb5a991 : 0xc86132,
          cube,
          0.2,
        );
      }
      box(-2, 0.45, 0.46, 1.2, 0.36, 1.2, wood, disc);
      box(-2, 0.65, 0.46, 1.83, 0.08, 1.83, stone, disc);
      box(-2, 0.78, 0.46, 0.34, 0.21, 0.34, ink, disc);
      box(4, 1, -1, 3.7, 0.14, 1.5, wood);
      for (let j of [3, 5]) {
        box(j, 0.6, -1, 0.4, 0.8, 0.9, ink);
        for (let k of [-2.2, 0.2]) {
          box(j, 0.46, k, 0.7, 0.5, 0.7, wood);
          box(j, 0.92, k + (k > 0 ? 0.3 : -0.3), 0.7, 0.5, 0.12, wood);
        }
      }
      for (let x of [3, 4, 5]) {
        box(x, H / 2 + 1, -1, 0.02, H - 2, 0.02, ink);
        box(x, 2.12, -1, 0.41, 0.35, 0.41, 0xffd57a, leaf);
      }
      for (let x of [-7, 7]) tree(x, 0.2, 1.5, 1.9);
      if (pool) {
        box(3, 0.44, 6, 12, 0.54, 4.9, 0x348b98);
        box(3, 0.73, 6, 12, 0.05, 4.9, 0x57c6cc);
        for (let k = 0; k < 75; k++)
          box(
            -2.6 + rand() * 11,
            0.76,
            4 + rand() * 4,
            0.13 + rand() * 0.65,
            0.008,
            0.024,
            0xbce8d9,
          );
      }
    }
    for (let sign of [-1, 1]) {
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
        0.43,
        0.25 + rand() * 0.45,
        0.5,
        green[k % 4],
        leaf,
      );
    tree(X, 0.65, 7.5, 1.25);
    flush(L);
  }
  started = performance.now();
  $("output").textContent =
    `${n} floors · ${style} · ${h} m ceiling${pool ? " · Pool" : ""}`;
}
let mode = "outside",
  yaw = 0.62,
  pitch = 0.29,
  zoom = 1,
  from,
  look = v(0, 15, 0),
  previous,
  fly = -5000;
function view(id) {
  from = camera.position.clone();
  previous = look.clone();
  fly = performance.now();
  mode = id;
  yaw = id === "outside" ? 0.62 : id === "inside" ? -0.35 : 0.4;
  pitch = id === "outside" ? 0.29 : id === "inside" ? -0.095 : 0.43;
  zoom = 1;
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
  yaw -= (e.clientX - drag.clientX) * 0.008;
  pitch = T.MathUtils.clamp(
    pitch + (e.clientY - drag.clientY) * 0.006,
    mode === "inside" ? -0.85 : 0.04,
    1.36,
  );
  drag = e;
};
canvas.onpointerup = canvas.onpointercancel = () => (drag = null);
canvas.onwheel = (e) =>
  (zoom = T.MathUtils.clamp(zoom * Math.exp(e.deltaY * 0.001), 0.53, 1.6));
function resize() {
  camera.aspect = innerWidth / innerHeight;
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight);
}
window.onresize = resize;
resize();
build();
function render(now) {
  let age = (now - started) / 1000,
    t = T.MathUtils.smoothstep(now - fly, 0, 1700),
    interior = mode === "inside",
    wide = Math.max(1, 0.78 / camera.aspect);
  let direction = v(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch),
  );
  let target = v(0, mode === "outside" ? (roofY + h) * 0.43 : roofY + 1, 0),
    pos = target
      .clone()
      .addScaledVector(
        direction,
        (mode === "outside"
          ? Math.max(52 * wide, (roofY + h) * 1.95)
          : 29 * wide) * zoom,
      );
  if (interior) {
    pos = v(1.6, roofY + 1.91, -5.8);
    target = pos.clone().addScaledVector(direction, 6);
  }
  if (t < 1) {
    pos.lerp(from, 1 - t);
    target.lerp(previous, 1 - t);
  }
  camera.position.copy(pos);
  scene.fog.density = 0.85 / (100 + pos.length());
  look.copy(target);
  camera.lookAt(look);
  camera.fov = interior ? Math.min(96, 74 * zoom) : 45;
  camera.updateProjectionMatrix();
  tower.children.forEach(
    (g, i) =>
      (g.scale.y = Math.max(
        0.001,
        T.MathUtils.smoothstep(age - (i / n) * 0.88, 0, 0.46),
      )),
  );
  renderer.render(scene, camera);
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
