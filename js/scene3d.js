/**
 * Escena 3D interactiva para el Hero de Kaja (Three.js ESM con fallback ligero).
 * Renderiza un cristal/cubo Kaja 3D giratorio, anillo orbital, esferas flotantes
 * y campo de partículas 3D en la paleta oficial (#0F172A, #EA580C, #6AE6C5).
 */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.168.0/build/three.module.js";

const canvas = document.getElementById("heroParticles");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas && !prefersReduced) {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 11);

    // Iluminación estudio Kaja (naranja cálido + aqua frío)
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const orangeLight = new THREE.PointLight(0xea580c, 18, 30);
    orangeLight.position.set(-6, 4, 6);
    scene.add(orangeLight);

    const aquaLight = new THREE.PointLight(0x6ae6c5, 14, 30);
    aquaLight.position.set(6, -3, 5);
    scene.add(aquaLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(3, 6, 8);
    scene.add(dirLight);

    // Grupo central 3D flotante (a la derecha/fondo del Hero)
    const coreGroup = new THREE.Group();
    const isMobile = window.innerWidth < 860;
    coreGroup.position.set(isMobile ? 0 : 2.9, isMobile ? -0.8 : 0.1, -1.2);
    scene.add(coreGroup);

    // Poliedro metálico Kaja (icosaedro facetado oscuro con brillo naranja)
    const coreGeo = new THREE.IcosahedronGeometry(1.55, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x172542,
      metalness: 0.72,
      roughness: 0.24,
      emissive: 0x3b1506,
      emissiveIntensity: 0.45,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // Jaula wireframe naranja sutil sobre el núcleo
    const wireMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.62, 1),
      new THREE.MeshBasicMaterial({ color: 0xf97316, wireframe: true, transparent: true, opacity: 0.22 })
    );
    coreGroup.add(wireMesh);

    // Anillo orbital aqua 3D
    const ringMesh = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.045, 16, 80),
      new THREE.MeshStandardMaterial({ color: 0x6ae6c5, emissive: 0x10b981, emissiveIntensity: 0.5, metalness: 0.5, roughness: 0.2 })
    );
    ringMesh.rotation.x = Math.PI * 0.36;
    ringMesh.rotation.y = -0.3;
    coreGroup.add(ringMesh);

    // 4 esferas/nodos satélite orbitando en 3D
    const satGroup = new THREE.Group();
    coreGroup.add(satGroup);
    const satSpecs = [
      { r: 0.28, color: 0xea580c, pos: [2.45, 0.5, 0.4] },
      { r: 0.2, color: 0x6ae6c5, pos: [-2.3, -0.7, 0.8] },
      { r: 0.18, color: 0xf97316, pos: [0.4, 2.35, -0.6] },
      { r: 0.16, color: 0xf8fafc, pos: [-1.2, 1.9, 1.1] },
    ];
    satSpecs.forEach((s) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(s.r, 20, 20),
        new THREE.MeshStandardMaterial({ color: s.color, emissive: s.color, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.4 })
      );
      m.position.set(...s.pos);
      satGroup.add(m);
    });

    // Campo de partículas 3D en profundidad
    const pCount = isMobile ? 75 : 170;
    const positions = new Float32Array(pCount * 3);
    const colors = new Float32Array(pCount * 3);
    const palette = [new THREE.Color(0xf97316), new THREE.Color(0x6ae6c5), new THREE.Color(0xe2e8f0)];
    for (let i = 0; i < pCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ size: isMobile ? 0.08 : 0.095, vertexColors: true, transparent: true, opacity: 0.85 })
    );
    scene.add(particles);

    let targetX = 0;
    let targetY = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 1.1;
        targetY = (e.clientY / window.innerHeight - 0.5) * 0.8;
      },
      { passive: true }
    );

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = Math.max(rect.width, 1) / Math.max(rect.height, 1);
      camera.updateProjectionMatrix();
      const mob = window.innerWidth < 860;
      coreGroup.position.x = mob ? 0 : 2.9;
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    let visible = true;
    let rafId = null;
    const clock = new THREE.Clock();

    function animate() {
      if (!visible) return;
      const t = clock.getElapsedTime();
      coreMesh.rotation.y = t * 0.28 + targetX * 0.5;
      coreMesh.rotation.x = t * 0.18 + targetY * 0.4;
      wireMesh.rotation.copy(coreMesh.rotation);
      ringMesh.rotation.z = t * 0.35;
      satGroup.rotation.y = -t * 0.42;
      satGroup.rotation.x = Math.sin(t * 0.5) * 0.25;
      coreGroup.position.y = (window.innerWidth < 860 ? -0.8 : 0.1) + Math.sin(t * 1.1) * 0.22;
      particles.rotation.y = t * 0.03 + targetX * 0.12;
      particles.rotation.x = targetY * 0.08;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible && !rafId) animate();
        if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);
    animate();
  } catch {
    /* Degradación silenciosa si el navegador no soporta WebGL */
  }
}
