import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { resolveBookCoverUrl } from '../../three/coverResolver';
import {
  createBookSpineTexture,
  createClothBumpTexture,
  createPageBlockTexture,
} from '../../three/textures';
import type { BookDto } from '../../types/library';

interface Props {
  book: BookDto;
}

const COVER_PALETTE = ['#1b2a38', '#2a1f2d', '#1d322b', '#332419', '#1e2436', '#2e1d22'];

export function BookInspector3D({ book }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const isOpenRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(2.3, 1.35, 3.25);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.06, 0.4, 0.96));
    composer.addPass(new OutputPass());

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.3);
    keyLight.position.set(3.5, 5, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 48),
      new THREE.ShadowMaterial({ opacity: 0.36 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.08;
    floor.receiveShadow = true;
    scene.add(floor);

    const bookGroup = new THREE.Group();
    const coverColor = COVER_PALETTE[book.id % COVER_PALETTE.length];
    const bumpTex = createClothBumpTexture();
    const spineTex = createBookSpineTexture(book.title, book.authorName, coverColor);
    const pageTex = createPageBlockTexture();

    const loader = new THREE.TextureLoader();
    const photoCoverTex = loader.load(resolveBookCoverUrl(book));
    photoCoverTex.colorSpace = THREE.SRGBColorSpace;
    photoCoverTex.anisotropy = 8;

    const boardMat = new THREE.MeshPhysicalMaterial({
      color: coverColor,
      bumpMap: bumpTex,
      bumpScale: 0.01,
      roughness: 0.65,
      metalness: 0.06,
      sheen: 0.35,
      sheenRoughness: 0.6,
    });

    const frontMat = new THREE.MeshPhysicalMaterial({
      map: photoCoverTex,
      bumpMap: bumpTex,
      bumpScale: 0.008,
      roughness: 0.45,
      metalness: 0.12,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    });

    const spineMat = new THREE.MeshPhysicalMaterial({
      map: spineTex,
      bumpMap: bumpTex,
      bumpScale: 0.01,
      roughness: 0.55,
      metalness: 0.16,
      sheen: 0.3,
    });

    const pageMat = new THREE.MeshStandardMaterial({
      map: pageTex,
      color: 0xd6c7ac,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.22,
    });

    const bookW = 1.42;
    const bookH = 1.98;
    const bookD = 0.28;
    const boardT = 0.032;

    const pages = new THREE.Mesh(
      new RoundedBoxGeometry(bookW - 0.06, bookH - 0.08, bookD - boardT * 2, 3, 0.012),
      pageMat
    );
    pages.castShadow = true;
    pages.receiveShadow = true;
    bookGroup.add(pages);

    const backBoard = new THREE.Mesh(new RoundedBoxGeometry(bookW, bookH, boardT, 3, 0.012), boardMat);
    backBoard.position.set(0, 0, -bookD / 2 + boardT / 2);
    backBoard.castShadow = true;
    bookGroup.add(backBoard);

    const spine = new THREE.Mesh(new RoundedBoxGeometry(boardT + 0.01, bookH, bookD, 4, 0.014), spineMat);
    spine.position.set(-bookW / 2 + boardT / 2, 0, 0);
    spine.castShadow = true;
    bookGroup.add(spine);

    const coverPivot = new THREE.Group();
    coverPivot.position.set(-bookW / 2 + boardT / 2, 0, bookD / 2 - boardT / 2);
    const frontBoard = new THREE.Mesh(
      new RoundedBoxGeometry(bookW, bookH, boardT, 3, 0.012),
      [boardMat, boardMat, boardMat, boardMat, frontMat, boardMat]
    );
    frontBoard.position.set(bookW / 2 - boardT / 2, 0, 0);
    frontBoard.castShadow = true;
    coverPivot.add(frontBoard);
    bookGroup.add(coverPivot);

    bookGroup.rotation.y = -0.32;
    scene.add(bookGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 2.1;
    controls.maxDistance = 5.4;

    let animId = 0;
    let currentAngle = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      const targetAngle = isOpenRef.current ? -Math.PI * 0.62 : 0;
      currentAngle += (targetAngle - currentAngle) * 0.08;
      coverPivot.rotation.y = currentAngle;

      if (!isOpenRef.current) {
        bookGroup.position.y = Math.sin(t * 1.4) * 0.025;
      }

      controls.update();
      composer.render();
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      composer.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [book.id, book.title, book.authorName, book.isbn, book.categoryName, book.coverImageUrl]);

  return (
    <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'radial-gradient(circle at 50% 45%, rgba(59,130,246,0.08), transparent 72%)', overflow: 'hidden' }}>
      <div ref={mountRef} style={{ width: '100%', height: 280, cursor: 'grab' }} />
      <div style={{ position: 'absolute', bottom: 10, left: 10, right: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
        <span className="badge" style={{ pointerEvents: 'auto', backdropFilter: 'blur(6px)' }}>
          Drag to orbit 360°
        </span>
        <button
          type="button"
          className="btn btn-primary"
          style={{ pointerEvents: 'auto', padding: '0.35rem 0.7rem', fontSize: '0.76rem' }}
          onClick={() => setIsOpen((v) => !v)}
        >
          {isOpen ? 'Close Cover' : 'Open Cover'}
        </button>
      </div>
    </div>
  );
}
