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
  createFloorSlateTexture,
  createWoodGrainTexture,
} from '../../three/textures';
import type { BookDto } from '../../types/library';

interface Props {
  books: BookDto[];
  onSelectBook: (book: BookDto) => void;
}

const COVER_COLORS = ['#1d3557', '#2b2d42', '#1d322b', '#4a2c2a', '#2e294e', '#3b2f2f'];

export function ShelfNavigator3D({ books, onSelectBook }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<BookDto | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090b, 0.032);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 3.1, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.22, 0.55, 0.85));
    composer.addPass(new OutputPass());

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const dirLight = new THREE.DirectionalLight(0xfff1dc, 1.85);
    dirLight.position.set(5, 8, 6);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);

    const fillLight = new THREE.PointLight(0x60a5fa, 3.0, 16);
    fillLight.position.set(-4, 4, 4);
    scene.add(fillLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshStandardMaterial({ map: createFloorSlateTexture(), roughness: 0.75, metalness: 0.08 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const oakMat = new THREE.MeshPhysicalMaterial({
      map: createWoodGrainTexture('#523724', '#2b1b10'),
      roughness: 0.52,
      metalness: 0.04,
      clearcoat: 0.22,
    });

    const bayPositions = [-2.2, 2.2];
    for (const bx of bayPositions) {
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 0.08), oakMat);
      back.position.set(bx, 1.8, -1.2);
      back.receiveShadow = true;
      scene.add(back);

      for (const sx of [-1.85, 1.85]) {
        const side = new THREE.Mesh(new RoundedBoxGeometry(0.1, 3.6, 0.65, 2, 0.015), oakMat);
        side.position.set(bx + sx, 1.8, -0.9);
        side.castShadow = true;
        scene.add(side);
      }

      for (let row = 0; row < 4; row++) {
        const ry = 0.4 + row * 0.92;
        const plank = new THREE.Mesh(new RoundedBoxGeometry(3.75, 0.06, 0.62, 2, 0.01), oakMat);
        plank.position.set(bx, ry, -0.9);
        plank.castShadow = true;
        plank.receiveShadow = true;
        scene.add(plank);
      }
    }

    const loader = new THREE.TextureLoader();
    const interactiveMeshes: THREE.Mesh[] = [];
    const meshToBook = new Map<THREE.Mesh, BookDto>();

    books.forEach((book, idx) => {
      const bayIdx = idx % 2;
      const shelfIdx = Math.floor(idx / 2) % 4;
      const slotInRow = Math.floor(idx / 8);
      const bx = bayPositions[bayIdx];
      const ry = 0.43 + (3 - shelfIdx) * 0.92;
      const xOffset = -1.45 + ((idx % 4) * 0.72) + slotInRow * 0.32;

      const color = COVER_COLORS[book.id % COVER_COLORS.length];
      const coverTex = loader.load(resolveBookCoverUrl(book));
      coverTex.colorSpace = THREE.SRGBColorSpace;
      const spineTex = createBookSpineTexture(book.title, book.authorName, color);

      const frontMat = new THREE.MeshPhysicalMaterial({ map: coverTex, roughness: 0.48, clearcoat: 0.3 });
      const spineMat = new THREE.MeshPhysicalMaterial({ map: spineTex, roughness: 0.52, metalness: 0.1 });
      const sideMat = new THREE.MeshStandardMaterial({ color, roughness: 0.68 });

      const bw = 0.24;
      const bh = 0.66;
      const bd = 0.46;
      const mesh = new THREE.Mesh(
        new RoundedBoxGeometry(bw, bh, bd, 2, 0.01),
        [frontMat, sideMat, sideMat, sideMat, spineMat, sideMat]
      );
      mesh.position.set(bx + xOffset, ry + bh / 2, -0.82);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { baseZ: -0.82 };
      scene.add(mesh);

      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 12, 12),
        new THREE.MeshBasicMaterial({ color: book.availableCopies > 0 ? 0x10b981 : 0xef4444 })
      );
      led.position.set(bx + xOffset, ry - 0.01, -0.58);
      scene.add(led);

      interactiveMeshes.push(mesh);
      meshToBook.set(mesh, book);
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1.75, -0.85);
    controls.minDistance = 3.5;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let activeHover: THREE.Mesh | null = null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes);
      if (hits.length > 0) {
        const hit = hits[0].object as THREE.Mesh;
        activeHover = hit;
        setHovered(meshToBook.get(hit) ?? null);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        activeHover = null;
        setHovered(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onClick = () => {
      if (activeHover) {
        const book = meshToBook.get(activeHover);
        if (book) onSelectBook(book);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      for (const m of interactiveMeshes) {
        const targetZ = m === activeHover ? -0.62 : (m.userData.baseZ as number);
        m.position.z += (targetZ - m.position.z) * 0.14;
      }
      controls.update();
      composer.render();
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      composer.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [books, onSelectBook]);

  return (
    <div className="panel" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
      <div ref={mountRef} className="shelf-3d-canvas" />
      <div style={{ position: 'absolute', top: 14, left: 14, right: 14, display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', pointerEvents: 'none' }}>
        <span className="badge" style={{ backdropFilter: 'blur(8px)' }}>
          3D Shelf Explorer • Drag to Orbit • Click any spine to inspect
        </span>
        {hovered && (
          <span className="badge available" style={{ backdropFilter: 'blur(8px)' }}>
            {hovered.title} — Shelf {hovered.shelfLocation || 'Main'} ({hovered.availableCopies}/{hovered.totalCopies} avail)
          </span>
        )}
      </div>
    </div>
  );
}
