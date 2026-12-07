import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  createFloorSlateTexture,
  createPageBlockTexture,
  createWoodGrainTexture,
} from '../../three/textures';

const SPINE_COLORS = [
  0x1d3557, 0x2b2d42, 0x3d405b, 0x5c374c, 0x283618, 0x6b2d2d, 0x1e3a3a, 0x4a3b2c,
];

type CameraPreset = 'atrium' | 'desk' | 'shelves';

const PRESETS: Record<CameraPreset, { pos: [number, number, number]; look: [number, number, number] }> = {
  atrium: { pos: [0.6, 2.25, 6.4], look: [0, 1.4, -1.2] },
  desk: { pos: [-1.1, 1.85, 3.2], look: [0.3, 1.15, 1.35] },
  shelves: { pos: [0.0, 2.0, 2.2], look: [0, 1.9, -2.3] },
};

export function LibraryAtrium3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<CameraPreset>('atrium');
  const presetRef = useRef<CameraPreset>('atrium');

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    RectAreaLightUniformsLib.init();

    const width = container.clientWidth || 680;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x11100e);
    scene.fog = new THREE.FogExp2(0x11100e, 0.042);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(...PRESETS.atrium.pos);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.24, 0.55, 0.85));
    composer.addPass(new OutputPass());

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // Cool daylight pouring through architectural side window (RectAreaLight)
    const windowLight = new THREE.RectAreaLight(0xebf5ff, 4.5, 3.2, 3.4);
    windowLight.position.set(-5.2, 2.4, 0.5);
    windowLight.lookAt(0, 1.2, 0.2);
    scene.add(windowLight);

    const sunKey = new THREE.DirectionalLight(0xfff4e2, 1.35);
    sunKey.position.set(-4.5, 6.5, 4.5);
    sunKey.castShadow = true;
    sunKey.shadow.mapSize.set(1024, 1024);
    sunKey.shadow.camera.left = -5;
    sunKey.shadow.camera.right = 5;
    sunKey.shadow.camera.top = 5;
    sunKey.shadow.camera.bottom = -5;
    scene.add(sunKey);

    // Warm 2700K Brass Banker's Lamp with physical decay=2
    const lampLight = new THREE.PointLight(0xffaa55, 8.5, 11, 2);
    lampLight.position.set(1.35, 1.78, 1.42);
    lampLight.castShadow = true;
    scene.add(lampLight);

    // Physical Materials
    const woodTex = createWoodGrainTexture('#543723', '#29180d');
    const oakMat = new THREE.MeshPhysicalMaterial({
      map: woodTex,
      roughness: 0.45,
      metalness: 0.04,
      clearcoat: 0.22,
      clearcoatRoughness: 0.2,
    });
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0x221f1c, roughness: 0.92 });
    const floorMat = new THREE.MeshPhysicalMaterial({
      map: createFloorSlateTexture(),
      roughness: 0.42,
      metalness: 0.06,
      clearcoat: 0.18,
      clearcoatRoughness: 0.25,
    });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.2, metalness: 0.92 });
    const leatherMat = new THREE.MeshPhysicalMaterial({ color: 0x3b2318, roughness: 0.55, sheen: 0.35, clearcoat: 0.12 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      metalness: 0,
      roughness: 0.08,
      transmission: 0.92,
      thickness: 0.4,
      ior: 1.5,
    });
    const pageMat = new THREE.MeshStandardMaterial({ map: createPageBlockTexture(), roughness: 0.88 });

    // Travertine/Slate Floor & Plaster Back/Side Walls
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 8), plasterMat);
    backWall.position.set(0, 4, -2.7);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Architectural Window Frame & Frosted Daylight Glass on Left Wall
    const windowFrame = new THREE.Mesh(new RoundedBoxGeometry(0.14, 3.6, 3.4, 2, 0.02), oakMat);
    windowFrame.position.set(-5.35, 2.4, 0.5);
    scene.add(windowFrame);

    const windowPane = new THREE.Mesh(new THREE.BoxGeometry(0.04, 3.3, 3.1), glassMat);
    windowPane.position.set(-5.25, 2.4, 0.5);
    scene.add(windowPane);

    // 3 Oak Bookshelf Bays with Crown Molding
    for (let bay = -1; bay <= 1; bay++) {
      const bayX = bay * 2.75;
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 0.08), oakMat);
      back.position.set(bayX, 2.1, -2.58);
      back.receiveShadow = true;
      scene.add(back);

      const crown = new THREE.Mesh(new RoundedBoxGeometry(2.74, 0.14, 0.64, 2, 0.02), oakMat);
      crown.position.set(bayX, 4.24, -2.32);
      crown.castShadow = true;
      scene.add(crown);

      for (const side of [-1.26, 1.26]) {
        const upright = new THREE.Mesh(new RoundedBoxGeometry(0.1, 4.2, 0.56, 2, 0.015), oakMat);
        upright.position.set(bayX + side, 2.1, -2.32);
        upright.castShadow = true;
        upright.receiveShadow = true;
        scene.add(upright);
      }

      for (let shelf = 0; shelf < 5; shelf++) {
        const sy = 0.35 + shelf * 0.85;
        const plank = new THREE.Mesh(new RoundedBoxGeometry(2.55, 0.055, 0.52, 2, 0.01), oakMat);
        plank.position.set(bayX, sy, -2.32);
        plank.castShadow = true;
        plank.receiveShadow = true;
        scene.add(plank);

        let cursor = -1.12;
        while (cursor < 1.05) {
          const bw = 0.065 + Math.random() * 0.05;
          const bh = 0.44 + Math.random() * 0.24;
          const bd = 0.34 + Math.random() * 0.06;
          const color = SPINE_COLORS[Math.floor(Math.random() * SPINE_COLORS.length)];
          const book = new THREE.Mesh(
            new RoundedBoxGeometry(bw, bh, bd, 2, 0.008),
            new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, metalness: 0.08, sheen: 0.28 })
          );
          book.position.set(bayX + cursor + bw / 2, sy + 0.025 + bh / 2, -2.28);
          book.castShadow = true;
          book.receiveShadow = true;
          scene.add(book);
          cursor += bw + 0.012;
        }
      }
    }

    // Walnut Reading Desk
    const deskTop = new THREE.Mesh(new RoundedBoxGeometry(3.8, 0.095, 1.5, 3, 0.02), oakMat);
    deskTop.position.set(0, 0.92, 1.35);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    scene.add(deskTop);

    for (const lx of [-1.7, 1.7]) {
      for (const lz of [0.7, 2.0]) {
        const leg = new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.92, 0.085, 2, 0.015), oakMat);
        leg.position.set(lx, 0.46, lz);
        leg.castShadow = true;
        scene.add(leg);
      }
    }

    // Leather Reading Chair behind desk
    const chairSeat = new THREE.Mesh(new RoundedBoxGeometry(0.85, 0.14, 0.8, 3, 0.04), leatherMat);
    chairSeat.position.set(-0.2, 0.55, 2.35);
    chairSeat.castShadow = true;
    scene.add(chairSeat);

    const chairBack = new THREE.Mesh(new RoundedBoxGeometry(0.85, 0.78, 0.14, 3, 0.04), leatherMat);
    chairBack.position.set(-0.2, 0.98, 2.7);
    chairBack.rotation.x = 0.08;
    chairBack.castShadow = true;
    scene.add(chairBack);

    // Brass Banker's Lamp
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 24), brassMat);
    lampBase.position.set(1.35, 0.99, 1.45);
    lampBase.castShadow = true;
    scene.add(lampBase);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 16), brassMat);
    lampStem.position.set(1.35, 1.28, 1.45);
    scene.add(lampStem);

    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.22, 0.16, 24, 1, true, 0, Math.PI),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f5132,
        emissive: 0x15803d,
        emissiveIntensity: 0.28,
        roughness: 0.2,
        clearcoat: 0.85,
        side: THREE.DoubleSide,
      })
    );
    lampShade.position.set(1.35, 1.58, 1.45);
    lampShade.rotation.z = Math.PI / 2;
    lampShade.rotation.y = 0.4;
    scene.add(lampShade);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffdca8 })
    );
    bulb.position.set(1.35, 1.52, 1.45);
    scene.add(bulb);

    // Open Book + Stacked Volumes on Desk
    const openLeft = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.032, 0.56, 2, 0.006), pageMat);
    openLeft.position.set(-0.32, 0.99, 1.35);
    openLeft.rotation.z = 0.08;
    openLeft.castShadow = true;
    scene.add(openLeft);

    const openRight = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.032, 0.56, 2, 0.006), pageMat);
    openRight.position.set(0.1, 0.99, 1.35);
    openRight.rotation.z = -0.08;
    openRight.castShadow = true;
    scene.add(openRight);

    const stackBook = new THREE.Mesh(
      new RoundedBoxGeometry(0.44, 0.09, 0.6, 2, 0.012),
      new THREE.MeshPhysicalMaterial({ color: 0x7c2d12, roughness: 0.52, sheen: 0.3 })
    );
    stackBook.position.set(-1.15, 1.01, 1.3);
    stackBook.rotation.y = 0.22;
    stackBook.castShadow = true;
    scene.add(stackBook);

    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
      mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.25;
    };
    container.addEventListener('pointermove', onPointerMove);

    const currentLook = new THREE.Vector3(...PRESETS.atrium.look);
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const target = PRESETS[presetRef.current];

      camera.position.x += (target.pos[0] + mouseX - camera.position.x) * 0.05;
      camera.position.y += (target.pos[1] - mouseY - camera.position.y) * 0.05;
      camera.position.z += (target.pos[2] - camera.position.z) * 0.05;

      currentLook.x += (target.look[0] - currentLook.x) * 0.06;
      currentLook.y += (target.look[1] - currentLook.y) * 0.06;
      currentLook.z += (target.look[2] - currentLook.z) * 0.06;
      camera.lookAt(currentLook);

      composer.render();
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 680;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      composer.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 320 }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%', minHeight: 320 }} aria-label="Interactive 3D Library Reading Room" />
      <div style={{ position: 'absolute', bottom: 12, left: 12, display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
        {(['atrium', 'desk', 'shelves'] as CameraPreset[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPreset(p)}
            style={{
              padding: '0.32rem 0.7rem',
              borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.18)',
              background: preset === p ? 'rgba(255,255,255,0.92)' : 'rgba(18,16,14,0.72)',
              color: preset === p ? '#141210' : '#f5efe6',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              textTransform: 'capitalize',
            }}
          >
            {p} View
          </button>
        ))}
      </div>
    </div>
  );
}
