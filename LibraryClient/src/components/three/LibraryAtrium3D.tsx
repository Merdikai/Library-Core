import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createClothBumpTexture, createPageBlockTexture } from '../../three/textures';

function buildMultiPartBook(
  loader: THREE.TextureLoader,
  coverUrl: string,
  boardHex: string,
  bumpTex: THREE.Texture,
  pageTex: THREE.Texture,
  w = 1.32,
  h = 1.84,
  d = 0.24
): THREE.Group {
  const group = new THREE.Group();
  const coverTex = loader.load(coverUrl);
  coverTex.colorSpace = THREE.SRGBColorSpace;
  coverTex.anisotropy = 8;

  const boardMat = new THREE.MeshPhysicalMaterial({
    color: boardHex,
    bumpMap: bumpTex,
    bumpScale: 0.008,
    roughness: 0.58,
    metalness: 0.06,
    sheen: 0.3,
  });

  const frontMat = new THREE.MeshPhysicalMaterial({
    map: coverTex,
    bumpMap: bumpTex,
    bumpScale: 0.006,
    roughness: 0.42,
    metalness: 0.1,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
  });

  const pageMat = new THREE.MeshStandardMaterial({
    map: pageTex,
    color: 0xd6c7ac,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const boardT = 0.026;
  const pages = new THREE.Mesh(
    new RoundedBoxGeometry(w - 0.07, h - 0.08, d - boardT * 2, 2, 0.008),
    pageMat
  );
  pages.castShadow = true;
  pages.receiveShadow = true;
  group.add(pages);

  const backBoard = new THREE.Mesh(new RoundedBoxGeometry(w, h, boardT, 2, 0.008), boardMat);
  backBoard.position.set(0, 0, -d / 2 + boardT / 2);
  backBoard.castShadow = true;
  group.add(backBoard);

  const spine = new THREE.Mesh(new RoundedBoxGeometry(boardT + 0.008, h, d, 3, 0.012), boardMat);
  spine.position.set(-w / 2 + boardT / 2, 0, 0);
  spine.castShadow = true;
  group.add(spine);

  const frontBoard = new THREE.Mesh(
    new RoundedBoxGeometry(w, h, boardT, 2, 0.008),
    [boardMat, boardMat, boardMat, boardMat, frontMat, boardMat]
  );
  frontBoard.position.set(0, 0, d / 2 - boardT / 2);
  frontBoard.castShadow = true;
  group.add(frontBoard);

  return group;
}

export function LibraryAtrium3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 680;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(2.4, 2.15, 3.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const loader = new THREE.TextureLoader();

    // Warm studio key light + cool skylight rim
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.4);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -3;
    keyLight.shadow.camera.right = 3;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.0);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    // Real photographic travertine plinth resting on dark walnut surface
    const travertineTex = loader.load('/assets/materials/travertine-floor.jpg');
    travertineTex.colorSpace = THREE.SRGBColorSpace;
    travertineTex.anisotropy = 8;

    const walnutTex = loader.load('/assets/materials/walnut-wood.jpg');
    walnutTex.colorSpace = THREE.SRGBColorSpace;
    walnutTex.anisotropy = 8;

    const tableBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.4, 0.12, 64),
      new THREE.MeshPhysicalMaterial({
        map: walnutTex,
        bumpMap: walnutTex,
        bumpScale: 0.015,
        roughness: 0.45,
        clearcoat: 0.25,
      })
    );
    tableBase.position.y = -0.52;
    tableBase.receiveShadow = true;
    scene.add(tableBase);

    const plinth = new THREE.Mesh(
      new RoundedBoxGeometry(2.35, 0.22, 2.35, 3, 0.03),
      new THREE.MeshPhysicalMaterial({
        map: travertineTex,
        bumpMap: travertineTex,
        bumpScale: 0.01,
        roughness: 0.38,
        clearcoat: 0.2,
      })
    );
    plinth.position.y = -0.35;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const bumpTex = createClothBumpTexture();
    const pageTex = createPageBlockTexture();

    // Base volume lying flat on travertine plinth
    const baseBook = buildMultiPartBook(
      loader,
      '/assets/covers/ethiopian-classic.jpg',
      '#2c1a12',
      bumpTex,
      pageTex,
      1.36,
      1.88,
      0.24
    );
    baseBook.rotation.x = -Math.PI / 2;
    baseBook.rotation.z = 0.28;
    baseBook.position.set(-0.08, -0.12, 0.05);
    scene.add(baseBook);

    // Hero volume resting atop at an architectural angle
    const heroBook = buildMultiPartBook(
      loader,
      '/assets/covers/clean-architecture.jpg',
      '#152232',
      bumpTex,
      pageTex,
      1.32,
      1.82,
      0.22
    );
    heroBook.rotation.x = -Math.PI / 2 + 0.18;
    heroBook.rotation.z = -0.18;
    heroBook.rotation.y = 0.06;
    heroBook.position.set(0.08, 0.22, -0.02);
    scene.add(heroBook);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.target.set(0, 0.1, 0);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 0.9;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 680;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 340,
        backgroundImage: 'linear-gradient(to bottom, rgba(14,12,10,0.42), rgba(14,12,10,0.75)), url(/assets/library-hero.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div
        ref={mountRef}
        style={{ width: '100%', height: '100%', minHeight: 340, cursor: 'grab' }}
        aria-label="Interactive 3D Collector's Edition Book Pedestal"
      />
      <div style={{ position: 'absolute', bottom: 12, left: 12, right: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
        <span className="badge" style={{ background: 'rgba(18,16,14,0.75)', color: '#f5efe6', borderColor: 'rgba(255,255,255,0.16)', backdropFilter: 'blur(8px)' }}>
          Interactive 3D Editions • Drag to inspect
        </span>
        <button
          type="button"
          onClick={() => setAutoRotate((r) => !r)}
          style={{
            pointerEvents: 'auto',
            padding: '0.32rem 0.72rem',
            borderRadius: '999px',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(18,16,14,0.78)',
            color: '#f5efe6',
            fontSize: '0.72rem',
            fontWeight: 600,
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
          }}
        >
          {autoRotate ? 'Pause Orbit' : 'Resume Orbit'}
        </button>
      </div>
    </div>
  );
}
