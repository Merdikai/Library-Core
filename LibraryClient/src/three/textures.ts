import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createWoodGrainTexture(baseColor = '#4a3222', grainColor = '#2c1c11'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    const y = (i / 240) * 512;
    ctx.strokeStyle = grainColor;
    ctx.globalAlpha = 0.08 + Math.random() * 0.16;
    ctx.lineWidth = 0.6 + Math.random() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + i * 0.3) * 3.5);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createClothBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const v = 110 + ((x + y) % 4 === 0 ? 30 : -20) + Math.floor(Math.random() * 14);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function createPageBlockTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = '#efe5d2';
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x += 2) {
    ctx.fillStyle = x % 4 === 0 ? 'rgba(120, 95, 65, 0.14)' : 'rgba(255, 252, 245, 0.25)';
    ctx.fillRect(x, 0, 1, 512);
  }

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0.16)');
  grad.addColorStop(0.12, 'rgba(0,0,0,0)');
  grad.addColorStop(0.88, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBookCoverTexture(
  title: string,
  author: string,
  isbn: string,
  coverHex = '#1a2736',
  category = 'Archive'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 720);

  // Deep matte bookcloth background
  ctx.fillStyle = coverHex;
  ctx.fillRect(0, 0, 512, 720);

  // Subtle vignette lighting
  const grad = ctx.createRadialGradient(256, 260, 40, 256, 360, 440);
  grad.addColorStop(0, 'rgba(255,255,255,0.09)');
  grad.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 720);

  // Embossed gold foil architectural frame
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(32, 32, 448, 656);
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.55;
  ctx.strokeRect(42, 42, 428, 636);
  ctx.globalAlpha = 1;

  // Category eyebrow
  ctx.fillStyle = '#d4af37';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillText(category.toUpperCase(), 64, 96);

  // Title word-wrap
  ctx.fillStyle = '#f8f5ee';
  ctx.font = '700 40px Georgia, serif';
  const words = title.split(' ');
  let line = '';
  let y = 210;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 380) {
      ctx.fillText(line, 64, y);
      line = word;
      y += 50;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 64, y);

  // Divider rule
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(64, y + 32, 96, 3);

  // Author
  ctx.fillStyle = '#e2dcd0';
  ctx.font = '500 24px Inter, system-ui, sans-serif';
  ctx.fillText(author, 64, y + 82);

  // Footer ISBN & LibraryCore imprint
  ctx.fillStyle = 'rgba(248, 245, 238, 0.55)';
  ctx.font = '500 15px monospace';
  ctx.fillText(`ISBN ${isbn}`, 64, 634);
  ctx.fillStyle = '#d4af37';
  ctx.font = '600 14px Inter, system-ui, sans-serif';
  ctx.fillText('LIBRARYCORE EDITION', 64, 660);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createBookSpineTexture(title: string, author: string, coverHex = '#1a2736'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 720);
  ctx.fillStyle = coverHex;
  ctx.fillRect(0, 0, 128, 720);

  // Gold spine bands
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(10, 48, 108, 4);
  ctx.fillRect(10, 66, 108, 2);
  ctx.fillRect(10, 650, 108, 2);
  ctx.fillRect(10, 664, 108, 4);

  ctx.save();
  ctx.translate(64, 360);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8f5ee';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText(title.slice(0, 26), 0, -8);
  ctx.fillStyle = '#d4af37';
  ctx.font = '500 14px Inter, sans-serif';
  ctx.fillText(author.slice(0, 24), 0, 16);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloorSlateTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#14161b';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 2.5;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
