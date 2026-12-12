/**
 * Browser-side product photo normaliser.
 * Every upload becomes a square 1200x1200 JPEG with the product centred on white.
 * It only trims empty margins and resizes. It never removes or repaints the background,
 * because that erased white and clear parts of bottles. Upload photos shot on white.
 */
const OUT = 1200;
const FILL = 0.92; // cropped photo (incl. its margin) fills 92% of the canvas
const TRIM_TOLERANCE = 8; // how far from the border colour a pixel must be to count as content

function dist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number) {
  const dr = r1 - r2, dg = g1 - g2, db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

async function loadBitmap(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      /* fall through to <img> */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not read that image.'));
      img.src = url;
    });
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}

export async function processProductImage(file: Blob): Promise<Blob> {
  const bmp = await loadBitmap(file);
  const srcW = 'naturalWidth' in bmp ? bmp.naturalWidth : bmp.width;
  const srcH = 'naturalHeight' in bmp ? bmp.naturalHeight : bmp.height;

  // Work at a capped size so big phone photos stay fast
  const scale = Math.min(1, 1400 / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d', { willReadFrequently: true })!;
  wctx.fillStyle = '#fff'; // transparent PNGs land on white
  wctx.fillRect(0, 0, w, h);
  wctx.drawImage(bmp as CanvasImageSource, 0, 0, w, h);

  const img = wctx.getImageData(0, 0, w, h);
  const d = img.data;

  // 1. background colour = average of the photo's border
  let br = 0, bg = 0, bb = 0, n = 0;
  const sample = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    br += d[i]; bg += d[i + 1]; bb += d[i + 2]; n += 1;
  };
  for (let x = 0; x < w; x += 2) { sample(x, 0); sample(x, h - 1); }
  for (let y = 0; y < h; y += 2) { sample(0, y); sample(w - 1, y); }
  br /= n; bg /= n; bb /= n;

  // 2. bounding box of everything that differs from the background (pixels are never repainted)
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let p = 0; p < w * h; p += 1) {
    const i = p * 4;
    if (dist(d[i], d[i + 1], d[i + 2], br, bg, bb) < TRIM_TOLERANCE) continue;
    const x = p % w, y = (p - x) / w;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  if (maxX < 0) { minX = 0; minY = 0; maxX = w - 1; maxY = h - 1; }

  // keep a safety margin so faint white edges of a bottle are not trimmed off
  const pad = Math.round(Math.max(w, h) * 0.04);
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);

  // 3. crop, scale to a fixed visual size, centre on a white square
  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const s = Math.min((OUT * FILL) / cropW, (OUT * FILL) / cropH);
  const dw = Math.round(cropW * s);
  const dh = Math.round(cropH * s);

  const out = document.createElement('canvas');
  out.width = OUT;
  out.height = OUT;
  const octx = out.getContext('2d')!;
  octx.fillStyle = '#fff';
  octx.fillRect(0, 0, OUT, OUT);
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(work, minX, minY, cropW, cropH, Math.round((OUT - dw) / 2), Math.round((OUT - dh) / 2), dw, dh);

  return await new Promise<Blob>((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process image.'))), 'image/jpeg', 0.9),
  );
}
