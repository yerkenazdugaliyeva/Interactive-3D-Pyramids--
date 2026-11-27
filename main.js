// =====================================================
// DESERT SCENE WITH PYRAMIDS, CAMEL CARAVAN & TURTLE
// =====================================================

// === Scene Setup ===
const scene = new THREE.Scene();

// === Camera ===
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(10, 7, 15);
camera.lookAt(0, 2, 0);

// === Renderer ===
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// === Lights ===
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffd27f, 1.4);
sunLight.position.set(-15, 12, -10);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -30;
sunLight.shadow.camera.right = 30;
sunLight.shadow.camera.top = 30;
sunLight.shadow.camera.bottom = -30;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 60;
sunLight.shadow.bias = -0.0003;
scene.add(sunLight);

// === Skybox ===
const skyboxLoader = new THREE.CubeTextureLoader();
const skybox = skyboxLoader.load([
  'textures/sky/px.jpg',
  'textures/sky/nx.jpg',
  'textures/sky/py.jpg',
  'textures/sky/ny.jpg',
  'textures/sky/pz.jpg',
  'textures/sky/nz.jpg'
]);
scene.background = skybox;

// === Fog ===
scene.fog = new THREE.Fog(0x87CEEB, 18, 70);

// === Ground (Sand) ===
const textureLoader = new THREE.TextureLoader();
const sandTexture = textureLoader.load('textures/sand.jpg');
const sandBump = textureLoader.load('textures/sand_bump.jpg');
sandTexture.wrapS = sandTexture.wrapT = THREE.RepeatWrapping;
sandTexture.repeat.set(20, 20);
sandBump.wrapS = sandBump.wrapT = THREE.RepeatWrapping;
sandBump.repeat.set(20, 20);

const groundMaterial = new THREE.MeshStandardMaterial({
  map: sandTexture,
  bumpMap: sandBump,
  bumpScale: 0.4,
  roughness: 1.0,
  metalness: 0.0
});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// === Pyramids (Static - no animation) ===
function createPyramid(x, y, z, size) {
  const pyramidTexture = textureLoader.load('textures/pyramid.jpg');
  const engraveTexture = textureLoader.load('textures/engrave.png');

  const material = new THREE.MeshStandardMaterial({
    map: pyramidTexture,
    roughness: 0.9,
    metalness: 0.1,
    bumpMap: engraveTexture,
    bumpScale: 18,
    emissive: new THREE.Color(0x5a3d00),
    emissiveIntensity: 0.25
  });

  const geometry = new THREE.ConeGeometry(size, size * 1.7, 4);
  geometry.attributes.uv2 = geometry.attributes.uv;

  const pyramid = new THREE.Mesh(geometry, material);
  pyramid.position.set(x, y, z);
  pyramid.rotation.y = Math.PI / 4;
  pyramid.castShadow = true;
  pyramid.receiveShadow = true;
  scene.add(pyramid);
}

createPyramid(0, 2.5, 0, 3);
createPyramid(-6, 2.1, -3, 2.5);
createPyramid(5, 1.75, -4, 2);

// === Desert Dust Effect ===
const dustTexture = new THREE.TextureLoader().load('textures/smoke.png');
const dustMaterial = new THREE.SpriteMaterial({
  map: dustTexture,
  transparent: true,
  opacity: 0.07,
  color: 0xD2B48C,
  depthWrite: false
});

const dustSprites = [];
for (let i = 0; i < 25; i++) {
  const sprite = new THREE.Sprite(dustMaterial);
  sprite.position.set(
    (Math.random() - 0.5) * 80,
    Math.random() * 2 + 0.3,
    (Math.random() - 0.5) * 80
  );
  const size = 10 + Math.random() * 10;
  sprite.scale.set(size, size, 1);
  sprite.material.opacity = 0.2 + Math.random() * 0.1;
  scene.add(sprite);
  dustSprites.push(sprite);
}

// === Camel Creation Function ===
function createCamel({ x = 0, z = 0, s = 1, color = 0xC2A074 } = {}) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0 });

  // Helper function to create camel body parts
  function part(geo, px, py, pz, rz = 0) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px, py, pz);
    mesh.rotation.z = rz;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Body parts
  group.add(
    part(new THREE.BoxGeometry(2*s, 1*s, 0.6*s), 0, 0.9*s, 0), // Main body
    part(new THREE.BoxGeometry(0.9*s, 0.6*s, 0.6*s), -0.2*s, 1.4*s, 0), // Hump
    part(new THREE.BoxGeometry(0.3*s, 0.9*s, 0.3*s), 0.95*s, 1.35*s, 0, -0.25), // Neck
    part(new THREE.BoxGeometry(0.5*s, 0.4*s, 0.4*s), 1.35*s, 1.6*s, 0), // Head
    part(new THREE.BoxGeometry(0.08*s, 0.5*s, 0.08*s), -1.05*s, 1.1*s, 0, 0.4) // Tail
  );

  // Legs
  const legGeo = new THREE.BoxGeometry(0.2*s, 0.9*s, 0.2*s);
  group.add(part(legGeo, -0.6*s, 0.45*s, 0.22*s));
  group.add(part(legGeo, -0.6*s, 0.45*s, -0.22*s));
  group.add(part(legGeo, 0.6*s, 0.45*s, 0.22*s));
  group.add(part(legGeo, 0.6*s, 0.45*s, -0.22*s));

  group.position.set(x, 0, z);
  return group;
}

// === Camel Caravan Group (animated group walking forward) ===
const camelCaravan = new THREE.Group();
camelCaravan.add(createCamel({ x: 0, z: 0, s: 1.2 }));
camelCaravan.add(createCamel({ x: -2.5, z: 0, s: 1, color: 0xB89367 }));
camelCaravan.add(createCamel({ x: -5, z: 0, s: 1.1, color: 0xA8825B }));
camelCaravan.add(createCamel({ x: -7.5, z: 0, s: 0.95, color: 0xC9A77A }));
camelCaravan.position.set(-15, 0, 8);
camelCaravan.rotation.y = Math.PI / 2;
scene.add(camelCaravan);

// === Turtle Creation (animated individual element) ===
function createTurtle() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x5C4033, roughness: 0.8, metalness: 0 });
  const shellMat = new THREE.MeshStandardMaterial({ color: 0x8B6F47, roughness: 0.9, metalness: 0 });

  // Shell
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), shellMat);
  shell.scale.set(1, 0.6, 1.2);
  shell.position.y = 0.2;
  shell.castShadow = true;
  shell.receiveShadow = true;
  group.add(shell);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.15, 0.3), mat);
  head.position.set(0.5, 0.1, 0);
  head.castShadow = true;
  group.add(head);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.15, 0.1, 0.2);
  
  const legFL = new THREE.Mesh(legGeo, mat);
  legFL.position.set(0.25, 0.05, 0.35);
  legFL.castShadow = true;
  group.add(legFL);
  
  const legFR = new THREE.Mesh(legGeo, mat);
  legFR.position.set(0.25, 0.05, -0.35);
  legFR.castShadow = true;
  group.add(legFR);
  
  const legBL = new THREE.Mesh(legGeo, mat);
  legBL.position.set(-0.25, 0.05, 0.35);
  legBL.castShadow = true;
  group.add(legBL);
  
  const legBR = new THREE.Mesh(legGeo, mat);
  legBR.position.set(-0.25, 0.05, -0.35);
  legBR.castShadow = true;
  group.add(legBR);

  // Tail
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.15), mat);
  tail.position.set(-0.5, 0.1, 0);
  tail.castShadow = true;
  group.add(tail);

  // Store head reference for animation
  group.userData.head = head;
  group.position.set(-20, 0.1, 3);
  group.rotation.y = Math.PI / 2;
  return group;
}

const turtle = createTurtle();
scene.add(turtle);

// === Animation Controls ===
const controls = {
  caravanSpeed: 0.5,
  caravanDirection: 1,
  turtleSpeed: 1.0,
  dustSpeed: 1.0,
  pauseAnimation: false
};

// Time tracking for FPS-independent animation
let lastTime = performance.now();
let turtleWalkTime = 0;

// === UI Control Menu ===
const menuDiv = document.createElement('div');
menuDiv.style.cssText = `
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 20px;
  border-radius: 10px;
  font-family: Arial, sans-serif;
  min-width: 280px;
  z-index: 1000;
  max-height: 90vh;
  overflow-y: auto;
`;

menuDiv.innerHTML = `
  <h3 style="margin: 0 0 15px 0; text-align: center;">Animation Controls</h3>
  
  <div style="margin-bottom: 12px;">
    <label>Caravan Speed: <span id="caravanVal">0.5</span></label>
    <input type="range" id="caravanSpeed" min="0" max="2" step="0.1" value="0.5" style="width: 100%;">
  </div>
  
  <div style="margin-bottom: 12px;">
    <label>Caravan Direction: <span id="directionVal">Forward</span></label>
    <input type="range" id="caravanDir" min="-1" max="1" step="2" value="1" style="width: 100%;">
  </div>
  
  <div style="margin-bottom: 12px;">
    <label>Turtle Speed: <span id="turtleVal">1.0</span></label>
    <input type="range" id="turtleSpeed" min="0" max="3" step="0.1" value="1.0" style="width: 100%;">
  </div>
  
  <div style="margin-bottom: 12px;">
    <label>Dust Speed: <span id="dustVal">1.0</span></label>
    <input type="range" id="dustSpeed" min="0" max="3" step="0.1" value="1.0" style="width: 100%;">
  </div>
  
  <hr style="margin: 15px 0; border: 1px solid rgba(255,255,255,0.3);">
  <h4 style="margin: 10px 0; text-align: center;">Turtle Controls</h4>
  
  <div style="margin-bottom: 12px;">
    <label>Turtle Position X: <span id="turtlePosVal">-20</span></label>
    <input type="range" id="turtlePos" min="-25" max="25" step="0.5" value="-20" style="width: 100%;">
  </div>
  
  <div style="margin-bottom: 12px;">
    <label>Turtle Rotation: <span id="turtleRotVal">90°</span></label>
    <input type="range" id="turtleRot" min="0" max="360" step="5" value="90" style="width: 100%;">
  </div>
  
  <div style="margin-bottom: 12px;">
    <label>Turtle Size: <span id="turtleSizeVal">1.0x</span></label>
    <input type="range" id="turtleSize" min="0.5" max="3" step="0.1" value="1.0" style="width: 100%;">
  </div>
  
  <button id="pauseBtn" style="width: 100%; padding: 10px; margin-top: 10px; cursor: pointer; background: #4CAF50; color: white; border: none; border-radius: 5px; font-size: 14px;">
    Pause Animation
  </button>
  
  <button id="resetBtn" style="width: 100%; padding: 10px; margin-top: 5px; cursor: pointer; background: #ff9800; color: white; border: none; border-radius: 5px; font-size: 14px;">
    Reset All
  </button>
`;

document.body.appendChild(menuDiv);

// === Slider Event Listeners (Continuous Animation Control) ===

// Caravan speed slider (continuous)
document.getElementById('caravanSpeed').addEventListener('input', (e) => {
  controls.caravanSpeed = parseFloat(e.target.value);
  document.getElementById('caravanVal').textContent = e.target.value;
});

// Caravan direction slider (continuous)
document.getElementById('caravanDir').addEventListener('input', (e) => {
  controls.caravanDirection = parseFloat(e.target.value);
  document.getElementById('directionVal').textContent = e.target.value > 0 ? 'Forward' : 'Backward';
});

// Turtle speed slider (continuous)
document.getElementById('turtleSpeed').addEventListener('input', (e) => {
  controls.turtleSpeed = parseFloat(e.target.value);
  document.getElementById('turtleVal').textContent = e.target.value;
});

// Dust speed slider (continuous)
document.getElementById('dustSpeed').addEventListener('input', (e) => {
  controls.dustSpeed = parseFloat(e.target.value);
  document.getElementById('dustVal').textContent = e.target.value;
});

// === Turtle Control Sliders (onChange - immediate property changes) ===

// Turtle position slider (onChange)
document.getElementById('turtlePos').addEventListener('input', (e) => {
  turtle.position.x = parseFloat(e.target.value);
  document.getElementById('turtlePosVal').textContent = e.target.value;
});

// Turtle rotation slider (onChange)
document.getElementById('turtleRot').addEventListener('input', (e) => {
  const degrees = parseFloat(e.target.value);
  turtle.rotation.y = (degrees * Math.PI) / 180;
  document.getElementById('turtleRotVal').textContent = degrees + '°';
});

// Turtle size/scale slider (onChange)
document.getElementById('turtleSize').addEventListener('input', (e) => {
  const scale = parseFloat(e.target.value);
  turtle.scale.set(scale, scale, scale);
  document.getElementById('turtleSizeVal').textContent = scale.toFixed(1) + 'x';
});

// === Pause Button ===
document.getElementById('pauseBtn').addEventListener('click', () => {
  controls.pauseAnimation = !controls.pauseAnimation;
  document.getElementById('pauseBtn').textContent = controls.pauseAnimation ? 'Resume Animation' : 'Pause Animation';
  document.getElementById('pauseBtn').style.background = controls.pauseAnimation ? '#f44336' : '#4CAF50';
});

// === Reset Button ===
document.getElementById('resetBtn').addEventListener('click', () => {
  // Reset slider values
  document.getElementById('caravanSpeed').value = 0.5;
  document.getElementById('caravanDir').value = 1;
  document.getElementById('turtleSpeed').value = 1.0;
  document.getElementById('dustSpeed').value = 1.0;
  document.getElementById('turtlePos').value = -20;
  document.getElementById('turtleRot').value = 90;
  document.getElementById('turtleSize').value = 1.0;
  
  // Reset animation controls
  controls.caravanSpeed = 0.5;
  controls.caravanDirection = 1;
  controls.turtleSpeed = 1.0;
  controls.dustSpeed = 1.0;
  
  // Reset turtle properties
  turtle.position.x = -20;
  turtle.rotation.y = Math.PI / 2;
  turtle.scale.set(1, 1, 1);
  
  // Update display text
  document.getElementById('caravanVal').textContent = '0.5';
  document.getElementById('directionVal').textContent = 'Forward';
  document.getElementById('turtleVal').textContent = '1.0';
  document.getElementById('dustVal').textContent = '1.0';
  document.getElementById('turtlePosVal').textContent = '-20';
  document.getElementById('turtleRotVal').textContent = '90°';
  document.getElementById('turtleSizeVal').textContent = '1.0x';
});

// === Animation Functions (FPS-independent with deltaTime) ===

// Animate desert dust particles
function animateDust(deltaTime) {
  if (controls.pauseAnimation) return;
  const time = performance.now() * 0.0004 * controls.dustSpeed;
  for (let i = 0; i < dustSprites.length; i++) {
    const d = dustSprites[i];
    d.position.x += Math.sin(time + i) * 0.03 * deltaTime;
    d.position.z += Math.cos(time + i) * 0.03 * deltaTime;
    d.material.opacity = 0.25 + Math.sin(time * 3 + i) * 0.03;
  }
}

// Animate camel caravan (group animation)
function animateCaravan(deltaTime) {
  if (controls.pauseAnimation) return;
  const speed = 0.04 * controls.caravanSpeed * controls.caravanDirection * deltaTime;
  
  camelCaravan.position.z -= speed;
  
  // Loop caravan position
  if (camelCaravan.position.z < -20) {
    camelCaravan.position.z = 20;
  } else if (camelCaravan.position.z > 20) {
    camelCaravan.position.z = -20;
  }
}

// Animate turtle (individual element animation with head bobbing while walking)
function animateTurtle(deltaTime) {
  if (controls.pauseAnimation) return;
  const speed = 0.02 * controls.turtleSpeed * deltaTime;
  
  // Only move and animate head if turtle is moving
  if (controls.turtleSpeed > 0) {
    turtle.position.x += speed;
    
    // Loop turtle position
    if (turtle.position.x > 20) {
      turtle.position.x = -20;
    }
    
    // Animate turtle head bobbing while walking (up and down movement)
    turtleWalkTime += deltaTime * controls.turtleSpeed * 0.15;
    if (turtle.userData.head) {
      turtle.userData.head.position.y = 0.1 + Math.sin(turtleWalkTime) * 0.04; // Vertical bobbing
      turtle.userData.head.position.x = 0.5 + Math.sin(turtleWalkTime) * 0.02; // Slight forward/back
    }
  } else {
    // Reset head position when stopped
    if (turtle.userData.head) {
      turtle.userData.head.position.y = 0.1;
      turtle.userData.head.position.x = 0.5;
    }
  }
}

// === Interactive Camera Controls ===
let isDragging = false;
let prevMouse = { x: 0, y: 0 };
let lookAtPoint = new THREE.Vector3(0, 2, 0);
let camDist = 18, camH = 0.8, camV = 0.4;

// Mouse drag to rotate camera
renderer.domElement.addEventListener('mousedown', (e) => {
  isDragging = true;
  prevMouse = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('mouseup', () => { 
  isDragging = false; 
});

renderer.domElement.addEventListener('mousemove', (e) => {
  if (isDragging) {
    const dx = e.clientX - prevMouse.x;
    const dy = e.clientY - prevMouse.y;
    camH -= dx * 0.01;
    camV = Math.max(0.1, Math.min(1.5, camV + dy * 0.01));
    camera.position.x = lookAtPoint.x + camDist * Math.sin(camH) * Math.cos(camV);
    camera.position.z = lookAtPoint.z + camDist * Math.cos(camH) * Math.cos(camV);
    camera.position.y = lookAtPoint.y + camDist * Math.sin(camV);
    camera.lookAt(lookAtPoint);
  }
  prevMouse = { x: e.clientX, y: e.clientY };
});

// Mouse wheel to zoom
renderer.domElement.addEventListener('wheel', (e) => {
  camDist = Math.max(8, Math.min(35, camDist + e.deltaY * 0.02));
  camera.position.x = lookAtPoint.x + camDist * Math.sin(camH) * Math.cos(camV);
  camera.position.z = lookAtPoint.z + camDist * Math.cos(camH) * Math.cos(camV);
  camera.position.y = lookAtPoint.y + camDist * Math.sin(camV);
  camera.lookAt(lookAtPoint);
}, { passive: false });

// === Main Render Loop (with deltaTime for FPS independence) ===
function animate() {
  requestAnimationFrame(animate);
  
  // Calculate deltaTime for FPS-independent animation
  const currentTime = performance.now();
  const deltaTime = (currentTime - lastTime) / 16.67; // Normalized to 60fps
  lastTime = currentTime;
  
  animateDust(deltaTime);
  animateCaravan(deltaTime);
  animateTurtle(deltaTime);
  renderer.render(scene, camera);
}
animate();

// === Window Resize Handler ===
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

console.log("Desert scene loaded successfully - Pyramids, Camel Caravan & Turtle");