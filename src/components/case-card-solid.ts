// Card pages with body (10-22): a page's die-cut outline extruded to card thickness, with its two printed faces as
// caps and plain card stock on the cut edge. Pure geometry helpers for case-card-model.tsx.
import * as THREE from "three";

export type PagePoint = [number, number];

/**
 * One page as a slab between z = z0 (its front face, facing +z) and z = z0 - thickness (its back face). `points` is
 * the outline in page coordinates (scene units, y up), `holes` any cut-outs through it; `frontUV` / `backUV` map a
 * point to each face's texture coordinates. Groups: 0 front face, 1 back face, 2 cut edge (outline and holes).
 */
export function pageSlab(points: PagePoint[], thickness: number, frontUV: (p: PagePoint) => PagePoint, backUV: (p: PagePoint) => PagePoint, holes: PagePoint[][] = [], z0 = 0) {
  const contour = points.map(([x, y]) => new THREE.Vector2(x, y));
  if (THREE.ShapeUtils.isClockWise(contour)) contour.reverse(); // counter-clockwise: outward edge normals are (dy, -dx)
  // Holes run clockwise, so the same (dy, -dx) points into the hole: away from the paper.
  const cuts = holes.map((hole) => { const h = hole.map(([x, y]) => new THREE.Vector2(x, y)); if (!THREE.ShapeUtils.isClockWise(h)) h.reverse(); return h; });
  const all = [contour, ...cuts].flat();
  const triangles = THREE.ShapeUtils.triangulateShape(contour, cuts).map(([a, b, c]) => {
    const [p, q, r] = [all[a], all[b], all[c]];
    return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x) >= 0 ? [a, b, c] : [a, c, b]; // each one counter-clockwise
  });
  const position: number[] = [], normal: number[] = [], uv: number[] = [], index: number[] = [];
  const geometry = new THREE.BufferGeometry();
  let base = 0;
  const cap = (z: number, facing: 1 | -1, map: (p: PagePoint) => PagePoint, group: number) => {
    for (const v of all) { position.push(v.x, v.y, z); normal.push(0, 0, facing); uv.push(...map([v.x, v.y])); }
    const start = index.length;
    for (const [a, b, c] of triangles) {
      if (facing > 0) index.push(base + a, base + b, base + c);
      else index.push(base + a, base + c, base + b);
    }
    geometry.addGroup(start, index.length - start, group);
    base += all.length;
  };
  cap(z0, 1, frontUV, 0);
  cap(z0 - thickness, -1, backUV, 1);
  // Cut edges: one flat quad per outline (and hole) segment.
  const start = index.length;
  for (const loop of [contour, ...cuts]) for (let i = 0; i < loop.length; i++) {
    const p = loop[i], q = loop[(i + 1) % loop.length];
    const nx = q.y - p.y, ny = -(q.x - p.x), len = Math.hypot(nx, ny) || 1;
    for (const [x, y, z] of [[p.x, p.y, z0], [q.x, q.y, z0], [q.x, q.y, z0 - thickness], [p.x, p.y, z0 - thickness]]) {
      position.push(x, y, z); normal.push(nx / len, ny / len, 0); uv.push(0, 0);
    }
    index.push(base, base + 3, base + 1, base + 1, base + 3, base + 2);
    base += 4;
  }
  geometry.addGroup(start, index.length - start, 2);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

/** A tiling normal map of fine paper grain, made on a canvas (no download). */
export function paperGrain(size = 256, seed = 23) {
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const h = new Float32Array(size * size);
  for (let i = 0; i < h.length; i++) h[i] = rand();
  // Two passes of a small wrap-around blur: fibres rather than pixel noise.
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(h.length);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let s = 0;
      for (let d = -1; d <= 1; d++) s += h[y * size + ((x + d + size) % size)] + h[((y + d + size) % size) * size + x];
      next[y * size + x] = s / 6;
    }
    h.set(next);
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d")!, image = g.createImageData(size, size), k = 2.2;
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = -(at(x + 1, y) - at(x - 1, y)) * k, ny = (at(x, y + 1) - at(x, y - 1)) * k, len = Math.hypot(nx, ny, 1), i = (y * size + x) * 4;
    image.data[i] = (nx / len * 0.5 + 0.5) * 255; image.data[i + 1] = (ny / len * 0.5 + 0.5) * 255; image.data[i + 2] = (1 / len * 0.5 + 0.5) * 255; image.data[i + 3] = 255;
  }
  g.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
