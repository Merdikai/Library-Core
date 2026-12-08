import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { resolveBookCoverUrl } from '../../three/coverResolver';
import {
  createBookSpineTexture,
  createClothBumpTexture,
  createPageBlockTexture,
} from '../../three/textures';
import type { BookDto } from '../../types/library';

interface Props {
  books: BookDto[];
  onSelectBook: (book: BookDto) => void;
}

const COVER_COLORS = ['#1b2a38', '#2a1f2d', '#1d322b', '#3b2418', '#1e2436', '#2e1d22'];

export function ShelfNavigator3D({ books, onSelectBook }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<BookDto | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    RectAreaLightUniformsLib.init();

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161412);
    scene.fog = new THREE.FogExp2(0x161412, 0.025);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 2.35, 6.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // Warm gallery skylight + soft daylight wash
    const sunKey = new THREE.DirectionalLight(0xfff1dc, 1.9);
    sunKey.position.set(4.5, 7, 6);
    sunKey.castShadow = true;
    sunKey.shadow.mapSize.set(1024, 1024);
    sunKey.shadow.camera.left = -6;
    sunKey.shadow.camera.right = 6;
    sunKey.shadow.camera.top = 6;
    sunKey.shadow.camera.bottom = -2;
    scene.add(sunKey);

    const galleryWash = new THREE.RectAreaLight(0xffe8cc, 3.2, 8.2, 1.2);
    galleryWash.position.set(0, 4.1, 1.1);
    galleryWash.lookAt(0, 1.8, -0.8);
    scene.add(galleryWash);

    // Load Real Photographic Architectural Materials
    const loader = new THREE.TextureLoader();

    const walnutTex = loader.load('/assets/materials/walnut-wood.jpg');
    walnutTex.wrapS = THREE.RepeatWrapping;
    walnutTex.wrapT = THREE.RepeatWrapping;
    walnutTex.repeat.set(2, 2);
    walnutTex.colorSpace = THREE.SRGBColorSpace;
    walnutTex.anisotropy = 8;

    const travertineTex = loader.load('/assets/materials/travertine-floor.jpg');
    travertineTex.wrapS = THREE.RepeatWrapping;
    travertineTex.wrapT = THREE.RepeatWrapping;
    travertineTex.repeat.set(5, 5);
    travertineTex.colorSpace = THREE.SRGBColorSpace;
    travertineTex.anisotropy = 8;

    const plasterTex = loader.load('/assets/materials/venetian-plaster.jpg');
    plasterTex.wrapS = THREE.RepeatWrapping;
    plasterTex.wrapT = THREE.RepeatWrapping;
    plasterTex.repeat.set(4, 2);
    plasterTex.colorSpace = THREE.SRGBColorSpace;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 26),
      new THREE.MeshPhysicalMaterial({
        map: travertineTex,
        bumpMap: travertineTex,
        bumpScale: 0.012,
        roughness: 0.42,
        clearcoat: 0.18,
        clearcoatRoughness: 0.3,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 10),
      new THREE.MeshStandardMaterial({
        map: plasterTex,
        bumpMap: plasterTex,
        bumpScale: 0.015,
        roughness: 0.85,
      })
    );
    backWall.position.set(0, 5, -1.45);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const walnutMat = new THREE.MeshPhysicalMaterial({
      map: walnutTex,
      bumpMap: walnutTex,
      bumpScale: 0.018,
      roughness: 0.44,
      metalness: 0.04,
      clearcoat: 0.22,
      clearcoatRoughness: 0.28,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xc5a059,
      roughness: 0.28,
      metalness: 0.88,
    });

    // Two Architectural Walnut Bookcase Bays with Crown Molding & Base Plinth
    const bayPositions = [-2.15, 2.15];
    for (const bx of bayPositions) {
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.85, 0.08), walnutMat);
      back.position.set(bx, 1.92, -1.25);
      back.receiveShadow = true;
      scene.add(back);

      const basePlinth = new THREE.Mesh(new RoundedBoxGeometry(3.92, 0.28, 0.72, 2, 0.015), walnutMat);
      basePlinth.position.set(bx, 0.14, -0.92);
      basePlinth.receiveShadow = true;
      scene.add(basePlinth);

      const crown = new THREE.Mesh(new RoundedBoxGeometry(3.98, 0.18, 0.74, 2, 0.02), walnutMat);
      crown.position.set(bx, 3.92, -0.92);
      crown.castShadow = true;
      scene.add(crown);

      for (const sx of [-1.86, 1.86]) {
        const pilaster = new THREE.Mesh(new RoundedBoxGeometry(0.12, 3.8, 0.68, 2, 0.015), walnutMat);
        pilaster.position.set(bx + sx, 1.92, -0.92);
        pilaster.castShadow = true;
        pilaster.receiveShadow = true;
        scene.add(pilaster);
      }

      for (let row = 0; row < 4; row++) {
        const ry = 0.4 + row * 0.9;
        const plank = new THREE.Mesh(new RoundedBoxGeometry(3.74, 0.058, 0.64, 2, 0.01), walnutMat);
        plank.position.set(bx, ry, -0.92);
        plank.castShadow = true;
        plank.receiveShadow = true;
        scene.add(plank);

        // Subtle brass shelf-label trim
        const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.025, 0.01), brassMat);
        brassTrim.position.set(bx, ry, -0.595);
        scene.add(brassTrim);
      }
    }

    // Multi-Part Photorealistic Books on Shelves
    const bumpTex = createClothBumpTexture();
    const pageTex = createPageBlockTexture();
    const pageMat = new THREE.MeshStandardMaterial({
      map: pageTex,
      color: 0xd6c7ac,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.22,
    });

    const interactiveGroups: THREE.Group[] = [];
    const groupToBook = new Map<THREE.Group, BookDto>();

    books.forEach((book, idx) => {
      const bayIdx = idx % 2;
      const shelfIdx = Math.floor(idx / 2) % 4;
      const slotInRow = Math.floor(idx / 8);
      const bx = bayPositions[bayIdx];
      const ry = 0.43 + (3 - shelfIdx) * 0.9;
      const xOffset = -1.42 + ((idx % 4) * 0.74) + slotInRow * 0.34;

      const color = COVER_COLORS[book.id % COVER_COLORS.length];
      const coverTex = loader.load(resolveBookCoverUrl(book));
      coverTex.colorSpace = THREE.SRGBColorSpace;
      coverTex.anisotropy = 4;
      const spineTex = createBookSpineTexture(book.title, book.authorName, color);

      const boardMat = new THREE.MeshPhysicalMaterial({
        color,
        bumpMap: bumpTex,
        bumpScale: 0.008,
        roughness: 0.6,
        sheen: 0.28,
      });
      const frontMat = new THREE.MeshPhysicalMaterial({
        map: coverTex,
        bumpMap: bumpTex,
        bumpScale: 0.006,
        roughness: 0.44,
        clearcoat: 0.3,
      });
      const spineMat = new THREE.MeshPhysicalMaterial({
        map: spineTex,
        bumpMap: bumpTex,
        bumpScale: 0.008,
        roughness: 0.52,
        metalness: 0.12,
      });

      const bookGroup = new THREE.Group();
      const bw = 0.16;
      const bh = 0.68;
      const bd = 0.46;
      const boardT = 0.018;

      // Recessed paper page block
      const pages = new THREE.Mesh(
        new THREE.BoxGeometry(bw - boardT * 2, bh - 0.035, bd - 0.025),
        pageMat
      );
      pages.castShadow = true;
      pages.receiveShadow = true;
      bookGroup.add(pages);

      // Left board (with photo cover)
      const leftBoard = new THREE.Mesh(
        new RoundedBoxGeometry(boardT, bh, bd, 2, 0.004),
        [boardMat, frontMat, boardMat, boardMat, boardMat, boardMat]
      );
      leftBoard.position.x = -bw / 2 + boardT / 2;
      leftBoard.castShadow = true;
      bookGroup.add(leftBoard);

      // Right board
      const rightBoard = new THREE.Mesh(
        new RoundedBoxGeometry(boardT, bh, bd, 2, 0.004),
        boardMat
      );
      rightBoard.position.x = bw / 2 - boardT / 2;
      rightBoard.castShadow = true;
      bookGroup.add(rightBoard);

      // Rounded Spine facing outward (+Z)
      const spine = new THREE.Mesh(
        new RoundedBoxGeometry(bw, bh, boardT + 0.006, 2, 0.005),
        spineMat
      );
      spine.position.z = bd / 2 - boardT / 2;
      spine.castShadow = true;
      bookGroup.add(spine);

      bookGroup.position.set(bx + xOffset, ry + bh / 2, -0.82);
      bookGroup.userData = { baseZ: -0.82, bookId: book.id };
      scene.add(bookGroup);

      interactiveGroups.push(bookGroup);
      groupToBook.set(bookGroup, book);
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1.85, -0.85);
    controls.minDistance = 3.2;
    controls.maxDistance = 11;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let activeHover: THREE.Group | null = null;

    const findBookGroup = (obj: THREE.Object3D | null): THREE.Group | null => {
      let curr: THREE.Object3D | null = obj;
      while (curr) {
        if (curr instanceof THREE.Group && groupToBook.has(curr)) return curr;
        curr = curr.parent;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveGroups, true);
      if (hits.length > 0) {
        const grp = findBookGroup(hits[0].object);
        activeHover = grp;
        setHovered(grp ? (groupToBook.get(grp) ?? null) : null);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        activeHover = null;
        setHovered(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onClick = () => {
      if (activeHover) {
        const book = groupToBook.get(activeHover);
        if (book) onSelectBook(book);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      for (const g of interactiveGroups) {
        const targetZ = g === activeHover ? -0.58 : (g.userData.baseZ as number);
        const targetRot = g === activeHover ? 0.18 : 0;
        g.position.z += (targetZ - g.position.z) * 0.14;
        g.rotation.y += (targetRot - g.rotation.y) * 0.14;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [books, onSelectBook]);

  return (
    <div className="panel" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
      <div ref={mountRef} className="shelf-3d-canvas" />
      <div style={{ position: 'absolute', top: 14, left: 14, right: 14, display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', pointerEvents: 'none' }}>
        <span className="badge" style={{ background: 'rgba(18,16,14,0.78)', color: '#f5efe6', borderColor: 'rgba(255,255,255,0.16)', backdropFilter: 'blur(8px)' }}>
          3D Reading Room • Drag to Orbit • Click any volume to inspect
        </span>
        {hovered && (
          <span className="badge" style={{ background: 'rgba(18,16,14,0.88)', color: '#f5efe6', borderColor: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(8px)' }}>
            {hovered.title} — Shelf {hovered.shelfLocation || 'Main'} ({hovered.availableCopies}/{hovered.totalCopies} avail)
          </span>
        )}
      </div>
    </div>
  );
}
