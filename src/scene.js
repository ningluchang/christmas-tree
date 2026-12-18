import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function createChristmasScene(container) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  renderer.setClearColor(0x080d12, 0);
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 2.3, 16.8);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.5, 0);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.045;
  controls.minDistance = 12;
  controls.maxDistance = 23;
  controls.minPolarAngle = Math.PI * 0.31;
  controls.maxPolarAngle = Math.PI * 0.57;
  controls.autoRotate = !reduced;
  controls.autoRotateSpeed = 0.3;
  const tree = new THREE.Group();
  scene.add(tree);
  const colors = {
    gold: ["#cfa66a", "#fff0ba", "#a27537"],
    ice: ["#80c9de", "#dffbff", "#4783b7"],
    rose: ["#d78797", "#ffe2cc", "#a54769"],
  };
  const materials = [];
  function points(positions, sizes, phases, color, opacity = 1) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
    geometry.setAttribute(
      "aPhase",
      new THREE.Float32BufferAttribute(phases, 1),
    );
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uTime: { value: 0 },
        uOpacity: { value: opacity },
        uPixel: { value: renderer.getPixelRatio() },
        uBurst: { value: 0 },
      },
      vertexShader:
        "attribute float aSize; attribute float aPhase; uniform float uTime; uniform float uPixel; uniform float uBurst; varying float vAlpha; void main(){ vec3 p=position; p.xz *= 1.0 + uBurst * 0.06; vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(aSize*uPixel*(95.0/-mv.z),1.0,45.0); vAlpha=0.65+0.35*sin(uTime*1.5+aPhase); }",
      fragmentShader:
        "uniform vec3 uColor; uniform float uOpacity; uniform float uBurst; varying float vAlpha; void main(){ float d=length(gl_PointCoord-0.5)*2.0; if(d>1.0)discard; float core=exp(-d*d*18.0); float glow=pow(1.0-d,3.0)*0.38; gl_FragColor=vec4(uColor*(1.0+uBurst*.6),(core+glow)*vAlpha*uOpacity); }",
    });
    materials.push(material);
    return new THREE.Points(geometry, material);
  }
  let seed = 1225;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const p = [],
    sz = [],
    ph = [];
  const count = mobile ? 6500 : 11500;
  for (let i = 0; i < count; i++) {
    const h = Math.pow(random(), 0.85),
      y = -2.65 + h * 6.35;
    const tier =
      (1 - h) *
      2.62 *
      (0.8 + 0.2 * Math.pow(0.5 + 0.5 * Math.cos(h * 12 * Math.PI), 2));
    const r = tier * Math.sqrt(random()),
      a = random() * Math.PI * 2;
    p.push(Math.cos(a) * r, y, Math.sin(a) * r);
    sz.push(0.23 + random() * 0.65);
    ph.push(random() * Math.PI * 2);
  }
  const foliage = points(p, sz, ph, colors.gold[0], 0.85);
  tree.add(foliage);
  const lp = [],
    ls = [],
    lf = [];
  for (let i = 0; i < 2400; i++) {
    const t = i / 2399,
      a = t * Math.PI * 2 * 7.3,
      r = (1 - t) * 2.68 + 0.035;
    lp.push(
      Math.cos(a) * r + (random() - 0.5) * 0.07,
      -2.63 + t * 6.36 + (random() - 0.5) * 0.065,
      Math.sin(a) * r + (random() - 0.5) * 0.07,
    );
    ls.push(0.38 + random() * 0.48);
    lf.push(t * 24);
  }
  const ribbon = points(lp, ls, lf, colors.gold[1], 1);
  tree.add(ribbon);
  const op = [],
    os = [],
    of = [];
  for (let i = 0; i < 155; i++) {
    const h = random() * 0.94,
      a = random() * Math.PI * 2,
      r = (1 - h) * 2.5;
    op.push(Math.cos(a) * r, -2.6 + h * 6.35, Math.sin(a) * r);
    os.push(1 + random() * 0.95);
    of.push(random() * 6.28);
  }
  const ornaments = points(op, os, of, colors.gold[1], 1);
  tree.add(ornaments);
  // Five-point faceted star, with a luminous halo drawn locally.
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.15 : 0.35;
    const x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    i ? shape.lineTo(x, y) : shape.moveTo(x, y);
  }
  shape.closePath();
  const starMaterial = new THREE.MeshBasicMaterial({
    color: 0xffe3a1,
    side: THREE.DoubleSide,
  });
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 1,
      steps: 1,
    }),
    starMaterial,
  );
  star.position.y = 4.02;
  tree.add(star);
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 256;
  glowCanvas.height = 256;
  const ctx = glowCanvas.getContext("2d"),
    gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, "rgba(255,239,194,.8)");
  gradient.addColorStop(0.12, "rgba(255,217,140,.35)");
  gradient.addColorStop(0.4, "rgba(255,195,93,.08)");
  gradient.addColorStop(1, "rgba(255,195,93,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(glowCanvas),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  halo.position.y = 4.02;
  halo.scale.set(2.4, 2.4, 1);
  tree.add(halo);
  const floorP = [],
    floorS = [],
    floorF = [];
  for (let i = 0; i < 1400; i++) {
    const a = random() * Math.PI * 2,
      r = Math.pow(random(), 0.65) * 4.5;
    floorP.push(Math.cos(a) * r, -2.85 + random() * 0.055, Math.sin(a) * r);
    floorS.push(0.15 + random() * 0.45);
    floorF.push(random() * 6.28);
  }
  const ground = points(floorP, floorS, floorF, colors.gold[2], 0.45);
  scene.add(ground);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0xa58049,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(3.25, 3.26, 160),
    ringMaterial,
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -2.83;
  scene.add(ring);
  const snowP = [],
    snowS = [],
    snowF = [];
  for (let i = 0; i < (mobile ? 210 : 450); i++) {
    snowP.push(
      (random() - 0.5) * 24,
      (random() - 0.5) * 18,
      (random() - 0.5) * 13,
    );
    snowS.push(0.15 + random() * 0.65);
    snowF.push(random() * 6.28);
  }
  const snow = points(snowP, snowS, snowF, "#c4d2de", 0.48);
  scene.add(snow);
  const burstP = [],
    burstS = [],
    burstF = [],
    velocities = [];
  for (let i = 0; i < 220; i++) {
    burstP.push(0, 0, 0);
    burstS.push(0.5 + random() * 1.1);
    burstF.push(random() * 6);
    const a = random() * Math.PI * 2;
    velocities.push(
      Math.cos(a) * (1 + random() * 3),
      1 + random() * 4,
      Math.sin(a) * (1 + random() * 3),
    );
  }
  const burst = points(burstP, burstS, burstF, colors.gold[1], 1);
  burst.visible = false;
  scene.add(burst);
  let burstStart = -100,
    time = 0,
    last = performance.now(),
    snowEnabled = true;
  function resize() {
    const w = container.clientWidth,
      h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  function render(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (document.hidden) return;
    time += dt;
    controls.update(dt);
    for (const m of materials) m.uniforms.uTime.value = reduced ? 0 : time;
    const celebration = Math.max(0, 1 - (time - burstStart) / 3);
    foliage.material.uniforms.uBurst.value = celebration;
    if (!reduced) {
      star.rotation.y = Math.sin(time * 0.4) * 0.3;
      halo.material.opacity = 0.8 + Math.sin(time * 1.7) * 0.15;
      if (snowEnabled) {
        const a = snow.geometry.attributes.position.array;
        for (let i = 0; i < a.length; i += 3) {
          a[i + 1] -= dt * (0.2 + snowS[i / 3] * 0.3);
          a[i] += Math.sin(time * 0.25 + i) * dt * 0.045;
          if (a[i + 1] < -8) a[i + 1] = 10;
        }
        snow.geometry.attributes.position.needsUpdate = true;
      }
    }
    if (burst.visible) {
      const t = time - burstStart;
      const a = burst.geometry.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) {
        a[i] = velocities[i] * t;
        a[i + 1] = 1 + velocities[i + 1] * t - t * t * 0.9;
        a[i + 2] = velocities[i + 2] * t;
      }
      burst.geometry.attributes.position.needsUpdate = true;
      burst.material.uniforms.uOpacity.value = Math.max(0, 1 - t / 3);
      if (t > 3) burst.visible = false;
    }
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(render);
  if (reduced) {
    const b = document.querySelector("#rotate");
    b.classList.remove("on");
    b.setAttribute("aria-checked", "false");
  }
  return {
    setTheme(name) {
      const c = colors[name] || colors.gold;
      foliage.material.uniforms.uColor.value.set(c[0]);
      ribbon.material.uniforms.uColor.value.set(c[1]);
      ornaments.material.uniforms.uColor.value.set(c[1]);
      ground.material.uniforms.uColor.value.set(c[2]);
      burst.material.uniforms.uColor.value.set(c[1]);
      starMaterial.color.set(c[1]);
      halo.material.color.set(c[0]);
      ringMaterial.color.set(c[2]);
    },
    setSnow(value) {
      snowEnabled = value;
      snow.visible = value;
    },
    setRotate(value) {
      controls.autoRotate = value;
    },
    celebrate() {
      burstStart = time;
      burst.visible = !reduced;
    },
    async save() {
      renderer.render(scene, camera);
      const canvas = document.createElement("canvas");
      canvas.width = renderer.domElement.width;
      canvas.height = renderer.domElement.height;
      const c = canvas.getContext("2d");
      c.fillStyle = "#080d12";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.drawImage(renderer.domElement, 0, 0);
      const scale = canvas.width / 1000;
      c.fillStyle = "#e2c691";
      c.textAlign = "center";
      c.font = "italic " + Math.round(34 * scale) + "px Georgia";
      c.fillText(
        "Merry Christmas",
        canvas.width / 2,
        canvas.height - 70 * scale,
      );
      c.font = Math.round(11 * scale) + "px sans-serif";
      c.fillStyle = "#909a9f";
      c.fillText(
        "N O Ë L  ·  A LITTLE CHRISTMAS MAGIC",
        canvas.width / 2,
        canvas.height - 38 * scale,
      );
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) throw new Error("PNG encoding failed");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "NOEL-christmas.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    },
  };
}
