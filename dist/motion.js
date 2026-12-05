const stage = document.getElementById('product-stage');
let enabled = true;

async function init() {
  if (!enabled || !stage) return;
  const THREE = await import('./vendor/three.module.min.js');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const mount = document.getElementById('three-phone');
  if (!mount) return;
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.z = 8.8;

  const group = new THREE.Group();
  scene.add(group);

  function shape(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  const bodyGeo = new THREE.ExtrudeGeometry(shape(2.08, 4.42, 0.23), {
    depth: 0.13,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    curveSegments: 16
  });
  const body = new THREE.Mesh(
    bodyGeo,
    new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.75, roughness: 0.28 })
  );
  body.position.z = -0.14;
  group.add(body);

  const texture = await new THREE.TextureLoader().loadAsync('./assets/fullgram-home.jpg');
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  const screenGeo = new THREE.ShapeGeometry(shape(1.96, 4.245, 0.17), 24);
  const pos = screenGeo.attributes.position;
  const uv = screenGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + 0.98) / 1.96, (pos.getY(i) + 2.1225) / 4.245);
  }
  const screen = new THREE.Mesh(
    screenGeo,
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
  );
  screen.position.z = 0.045;
  group.add(screen);

  scene.add(new THREE.AmbientLight(0xffffff, 2));
  const light = new THREE.DirectionalLight(0xffffff, 5);
  light.position.set(-4, 5, 4);
  scene.add(light);
  const edge = new THREE.DirectionalLight(0xffba65, 2);
  edge.position.set(4, 0, 2);
  scene.add(edge);

  let pointerX = 0, pointerY = 0, hovering = false;
  let frame = 0, visible = true;
  const startTime = performance.now();

  group.rotation.y = -0.14;
  group.rotation.x = 0.025;

  function draw(now = performance.now()) {
    frame = 0;
    if (!visible || document.hidden || !enabled) return;
    const t = (now - startTime) * 0.001;
    const idleY = -0.14 + Math.sin(t * 0.85) * 0.09;
    const idleX = 0.025 + Math.cos(t * 0.65) * 0.03;
    const targetY = hovering ? pointerY : idleY;
    const targetX = hovering ? pointerX : idleX;

    group.rotation.x += (targetX - group.rotation.x) * 0.075;
    group.rotation.y += (targetY - group.rotation.y) * 0.075;
    group.position.y = Math.sin(t * 1.2) * 0.11;

    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }

  function request() {
    if (!frame && visible && !document.hidden && enabled) {
      frame = requestAnimationFrame(draw);
    }
  }

  function resize() {
    const w = mount.clientWidth, h = mount.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    request();
  }

  new ResizeObserver(resize).observe(mount);
  resize();

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !enabled) return;
    hovering = true;
    const r = stage.getBoundingClientRect();
    pointerY = ((e.clientX - r.left) / r.width - 0.5) * 0.44;
    pointerX = ((e.clientY - r.top) / r.height - 0.5) * 0.18;
    request();
  });

  stage.addEventListener('pointerleave', () => {
    hovering = false;
    request();
  });

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) request();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }).observe(stage);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) request();
  });

  renderer.domElement.addEventListener('webglcontextlost', () => {
    stage.classList.remove('has-three');
    cancelAnimationFrame(frame);
    frame = 0;
  });

  renderer.render(scene, camera);
  stage.classList.add('has-three');
  request();
}

init().catch(() => {
  enabled = false;
  if (stage) stage.classList.remove('has-three');
});
