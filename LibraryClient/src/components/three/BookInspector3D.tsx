import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createBookCoverTexture,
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
    const height = container.clientHeight || 260;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(2.4, 1.45, 3.3);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
    keyLight.position.set(3.5, 5, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    // Shadow-catching studio plinth
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 48),
      new THREE.ShadowMaterial({ opacity: 0.35 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.08;
    floor.receiveShadow = true;
    scene.add(floor);

    // Real-life articulated hardcover book
    const bookGroup = new THREE.Group();
    const coverColor = COVER_PALETTE[book.id % COVER_PALETTE.length];
    const bumpTex = createClothBumpTexture();
    const coverTex = createBookCoverTexture(book.title, book.authorName, book.isbn, coverColor, book.categoryName);
    const spineTex = createBookSpineTexture(book.title, book.authorName, coverColor);
    const pageTex = createPageBlockTexture();

    const boardMat = new THREE.MeshStandardMaterial({
      color: coverColor,
      bumpMap: bumpTex,
      bumpScale: 0.012,
      roughness: 0.72,
      metalness: 0.06,
    });

    const frontMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      bumpMap: bumpTex,
      bumpScale: 0.008,
      roughness: 0.58,
      metalness: 0.14,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      bumpMap: bumpTex,
      bumpScale: 0.01,
      roughness: 0.6,
      metalness: 0.15,
    });

    const pageMat = new THREE.MeshStandardMaterial({
      map: pageTex,
      roughness: 0.88,
      metalness: 0.0,
    });

    const bookW = 1.38;
    const bookH = 1.98;
    const bookD = 0.28;
    const boardT = 0.028;

    // Paper page block
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(bookW - 0.06, bookH - 0.08, bookD - boardT * 2),
      pageMat
    );
    pages.castShadow = true;
    pages.receiveShadow = true;
    bookGroup.add(pages);

    // Back board
    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(bookW, bookH, boardT), boardMat);
    backBoard.position.set(0, 0, -bookD / 2 + boardT / 2);
    backBoard.castShadow = true;
    bookGroup.add(backBoard);

    // Spine
    const spine = new THREE.Mesh(new THREE.BoxGeometry(boardT, bookH, bookD), spineMat);
    spine.position.set(-bookW / 2 + boardT / 2, 0, 0);
    spine.castShadow = true;
    bookGroup.add(spine);

    // Articulated Front Cover Pivot at spine hinge
    const coverPivot = new THREE.Group();
    coverPivot.position.set(-bookW / 2 + boardT / 2, 0, bookD / 2 - boardT / 2);
    const frontBoard = new THREE.Mesh(
      new THREE.BoxGeometry(bookW, bookH, boardT),
      [boardMat, boardMat, boardMat, boardMat, frontMat, boardMat]
    );
    frontBoard.position.set(bookW / 2 - boardT / 2, 0, 0);
    frontBoard.castShadow = true;
    coverPivot.add(frontBoard);
    bookGroup.add(coverPivot);

    bookGroup.rotation.y = -0.35;
    scene.add(bookGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 2.1;
    controls.maxDistance = 5.5;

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
        bookGroup.position.y = Math.sin(t * 1.4) * 0.03;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 260;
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
  }, [book.id, book.title, book.authorName, book.isbn, book.categoryName]);

  return (
    <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'radial-gradient(circle at 50% 45%, rgba(59,130,246,0.08), transparent 72%)', overflow: 'hidden' }}>
      <div ref={mountRef} style={{ width: '100%', height: 265, cursor: 'grab' }} />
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
