import * as THREE from 'three';

// The dark cabin and its windows form the reflections seen on metal and glass.
export function cabinEnvironment(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(.065, .068, .07);
  function window(width: number, height: number, position: [number, number, number], daylight: number) {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(daylight, daylight * .98, daylight * .95) }));
    card.position.set(...position); card.lookAt(0, 0, 0); room.add(card);
  }
  window(5.4, 1.7, [0, 1.5, 3.1], 3.6);
  window(3.6, 1.4, [-2.2, .8, -.2], 2.6);
  window(3.4, 1.2, [2.5, .9, -.4], 1.65);
  const generator = new THREE.PMREMGenerator(renderer);
  const reflection = generator.fromScene(room, .035);
  room.traverse(child => {
    if (child instanceof THREE.Mesh) { child.geometry.dispose(); child.material.dispose(); }
  });
  generator.dispose();
  return reflection;
}

type Grain = 'brushed' | 'grain' | 'upholstery';
function grainTexture(kind: Grain) {
  const size = 128, data = new Uint8Array(size * size * 4);
  let seed = 8179;
  const noise = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const cellSize = 4, cells = size / cellSize;
  const pores = kind === 'upholstery' ? Float32Array.from({ length: cells * cells * 2 }, noise) : null;
  for (let y = 0; y < size; y++) {
    const line = noise();
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4, speck = noise();
      let height = kind === 'brushed' ? .78 * line + .22 * speck : speck;
      if (pores) {
        // Smooth, irregular pebbles rather than a regular woven pattern.
        const u = x / cellSize, v = y / cellSize;
        let nearest = 4, second = 4;
        for (let j = Math.floor(v)-1; j <= Math.floor(v)+1; j++) {
          for (let k = Math.floor(u)-1; k <= Math.floor(u)+1; k++) {
            const index = 2 * (((j + cells) % cells) * cells + (k + cells) % cells);
            const d = (u-k-pores[index])**2 + (v-j-pores[index+1])**2;
            if (d < nearest) { second = nearest; nearest = d; }
            else if (d < second) second = d;
          }
        }
        height = .24 + .54 * THREE.MathUtils.smoothstep(second-nearest, 0, .38) + .12 * speck;
      }
      data[i] = Math.round(255 * height);
      data[i+1] = Math.round(170 + 85 * height);
      data[i+2] = data[i+3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true; texture.needsUpdate = true;
  return texture;
}

const surfaces: Record<string, [Grain, number, number, number]> = {
  // Grain, metalness, maximum roughness and relief in scene units.
  'Brushed cylinder alloy': ['brushed', .96, .44, .000018],
  'Machined coupling': ['brushed', .94, .43, .00006],
  'Brushed shifter steel': ['brushed', .95, .33, .00006],
  'Pedal alloy': ['brushed', .88, .53, .00008],
  'Black rubber wheel': ['grain', 0, .82, .00036],
  'Hose rubber': ['grain', 0, .91, .00022],
  'Worn charcoal upholstery': ['upholstery', 0, .72, .00020],
  'Graphite equipment plinth': ['grain', .10, .64, .00016],
  'Charcoal equipment case': ['grain', .12, .65, .00016],
};

// Ambient occlusion alongside the two raised collars on each upper bottle.
// Use a separate UV channel: the collar shadow stays fixed in the original
// part coordinates regardless of texture repetition and mesh simplification.
function collarOcclusion(mesh: THREE.Mesh) {
  const width = 256, height = 32, data = new Uint8Array(width * height * 4);
  for (let row = 0; row < height; row++) {
    const upperBottle = THREE.MathUtils.smoothstep((row + .5) / height * 30, 21.8, 22.65);
    for (let col = 0; col < width; col++) {
      const axial = (col + .5) / width * 32;
      const distance = Math.max(0, Math.min(Math.abs(axial - 8.7), Math.abs(axial - 18.9)) - .6);
      const visibility = 1 - .49 * upperBottle * Math.exp(-3.6 * distance);
      data.fill(Math.round(255 * visibility), (row * width + col) * 4, (row * width + col) * 4 + 4);
    }
  }
  const texture = new THREE.DataTexture(data, width, height);
  texture.channel = 1; texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.needsUpdate = true;
  const points = mesh.geometry.getAttribute('position'), uv = new Float32Array(points.count * 2);
  const p = new THREE.Vector3();
  for (let i = 0; i < points.count; i++) {
    p.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld);
    // Convert assembled metres back to the lower corner of centred native part 66.
    uv[2*i] = ((.439 - p.z) / .022 - 18.7782) / 32;
    uv[2*i+1] = (p.y / .022 - 4.72345) / 30;
  }
  mesh.geometry.setAttribute('uv1', new THREE.BufferAttribute(uv, 2));
  return texture;
}

export function prepareCabinFinishes(root: THREE.Object3D) {
  const textures = new Map<Grain, THREE.DataTexture>();
  const point = new THREE.Vector3();
  root.updateMatrixWorld(true);
  root.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const material = mesh.material;
    if (!(material instanceof THREE.MeshStandardMaterial)) return;
    mesh.receiveShadow = !material.transparent;
    const part = mesh.userData.source_part ?? mesh.parent?.userData.source_part;
    mesh.castShadow = part >= 60 && part <= 69;
    const spec = surfaces[material.name];
    if (!spec) return;
    const [kind, metalness, roughness, bump] = spec;
    let texture = textures.get(kind);
    if (!texture) { texture = grainTexture(kind); textures.set(kind, texture); }
    // Native STLs have no UVs. Project in assembled coordinates so grain scale
    // and brush direction survive both mesh quantization and the LOD swap.
    const geometry = mesh.geometry, positions = geometry.getAttribute('position');
    if (!geometry.hasAttribute('uv')) {
      const uv = new Float32Array(positions.count * 2);
      for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
        uv[2*i] = (point.x + .37 * point.y) * 7;
        uv[2*i+1] = (point.z + .21 * point.y) * 7;
      }
      geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    if (material.name === 'Brushed cylinder alloy') {
      material.aoMap = collarOcclusion(mesh);
      // Calmer variation across a brushed sheet, with its long window reflection intact.
      material.roughnessMap = null;
    } else {
      material.roughnessMap = texture;
    }
    material.metalness = metalness; material.roughness = roughness;
    material.bumpMap = texture; material.bumpScale = bump;
  });
}
