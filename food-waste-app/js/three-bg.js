// js/three-bg.js

let scene, camera, renderer, earth, clouds, atmosphere;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

const canvas = document.getElementById('webgl-bg');

function initThreeBackground() {
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 250;

    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const textureLoader = new THREE.TextureLoader();

    // Textures for realistic Earth
    const earthMap = textureLoader.load('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg');
    const earthBumpMap = textureLoader.load('https://unpkg.com/three-globe/example/img/earth-topology.png');
    const earthWaterMap = textureLoader.load('https://unpkg.com/three-globe/example/img/earth-water.png');
    const cloudMap = textureLoader.load('https://unpkg.com/three-globe/example/img/earth-clouds.png');

    // 1. Earth Sphere
    const earthGeometry = new THREE.SphereGeometry(100, 64, 64);
    const earthMaterial = new THREE.MeshStandardMaterial({
        map: earthMap,
        bumpMap: earthBumpMap,
        bumpScale: 2,
        roughnessMap: earthWaterMap,
        roughness: 0.8,
        metalness: 0.1
    });
    earth = new THREE.Mesh(earthGeometry, earthMaterial);
    earth.rotation.z = 23.5 * Math.PI / 180; // Earth's tilt
    scene.add(earth);

    // 2. Cloud Layer
    const cloudGeometry = new THREE.SphereGeometry(101.5, 64, 64);
    const cloudMaterial = new THREE.MeshStandardMaterial({
        map: cloudMap,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
    earth.add(clouds);

    // 3. Atmosphere Glow effect
    const atmosGeometry = new THREE.SphereGeometry(105, 64, 64);
    const atmosMaterial = new THREE.MeshLambertMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide
    });
    atmosphere = new THREE.Mesh(atmosGeometry, atmosMaterial);
    scene.add(atmosphere);

    // 4. Add Glowing Data Hubs (Sci-Fi Data Visuals)
    const dataHubs = [
        { lat: 19.0760, lng: 72.8777 }, // Mumbai
        { lat: 28.7041, lng: 77.1025 }, // Delhi
        { lat: 12.9716, lng: 77.5946 }, // Bangalore
        { lat: 40.7128, lng: -74.0060 }, // NYC
        { lat: 51.5074, lng: -0.1278 } // London
    ];
    
    // Create glowing dot texture programmatically
    const gcanvas = document.createElement('canvas');
    gcanvas.width = 16;
    gcanvas.height = 16;
    const gctx = gcanvas.getContext('2d');
    const grad = gctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255,45,45,1)');
    grad.addColorStop(1, 'rgba(255,45,45,0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0,0,16,16);
    const glowTex = new THREE.CanvasTexture(gcanvas);
    
    const nodeMaterial = new THREE.PointsMaterial({
        size: 5,
        map: glowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    
    const nodeGeometry = new THREE.BufferGeometry();
    const nodePositions = new Float32Array(dataHubs.length * 3);
    
    dataHubs.forEach((hub, i) => {
        const phi = (90 - hub.lat) * (Math.PI / 180);
        const theta = (hub.lng + 180) * (Math.PI / 180);
        
        const r = 100.2; // slightly above surface
        nodePositions[i*3] = -(r * Math.sin(phi) * Math.cos(theta));
        nodePositions[i*3+1] = r * Math.cos(phi);
        nodePositions[i*3+2] = r * Math.sin(phi) * Math.sin(theta);
    });
    
    nodeGeometry.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    const heatmapLayer = new THREE.Points(nodeGeometry, nodeMaterial);
    earth.add(heatmapLayer); // Automatically rotates with Earth!

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.05); // Very dark ambient
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2);
    sunLight.position.set(200, 50, 150); // Sun from the top right
    scene.add(sunLight);

    // Backlight for a subtle rim light
    const backLight = new THREE.DirectionalLight(0x3b82f6, 0.5);
    backLight.position.set(-200, -50, -150);
    scene.add(backLight);

    // Interactions
    document.addEventListener('mousemove', onDocumentMouseMove);
    // 5. Enable WebXR (VR Mode)
    renderer.xr.enabled = true;
    if (typeof VRButton !== 'undefined') {
        const vrBtn = VRButton.createButton(renderer);
        // Custom styling to fit sci-fi theme
        vrBtn.style.bottom = '30px';
        vrBtn.style.border = '1px solid rgba(255,255,255,0.4)';
        vrBtn.style.background = 'rgba(0,0,0,0.5)';
        vrBtn.style.backdropFilter = 'blur(10px)';
        vrBtn.style.fontFamily = "'Inter', sans-serif";
        vrBtn.style.fontWeight = "600";
        document.body.appendChild(vrBtn);
    }

    // Handle Window Resize
    window.addEventListener('resize', onWindowResize, false);

    animate();
}

function onDocumentMouseMove(event) {
    mouseX = (event.clientX - windowHalfX) * 0.0005;
    mouseY = (event.clientY - windowHalfY) * 0.0005;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    // Smooth dampening towards mouse target
    targetX = mouseX * 1.5;
    targetY = mouseY * 1.5;

    if (earth) {
        // Natural rotation over time
        earth.rotation.y += 0.0005;
        clouds.rotation.y += 0.0008; // Clouds move slightly faster
        
        // Mouse parallax
        earth.rotation.x += (targetY - earth.rotation.x) * 0.05;
        earth.position.x += (mouseX * 50 - earth.position.x) * 0.05;
        earth.position.y += (-mouseY * 50 - earth.position.y) * 0.05;
        
        atmosphere.position.copy(earth.position);
    }

    renderer.render(scene, camera);
}

// Initialize on load
if (typeof THREE !== 'undefined') {
    initThreeBackground();
} else {
    console.warn("Three.js not loaded.");
}
