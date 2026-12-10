import * as THREE from 'three';

function roundedRectangle(path: THREE.Path, width: number, height: number, r: number) {
  const x = width / 2, y = height / 2;
  path.moveTo(-x + r, -y); path.lineTo(x - r, -y);
  path.quadraticCurveTo(x, -y, x, -y + r); path.lineTo(x, y - r);
  path.quadraticCurveTo(x, y, x - r, y); path.lineTo(-x + r, y);
  path.quadraticCurveTo(-x, y, -x, y - r); path.lineTo(-x, -y + r);
  path.quadraticCurveTo(-x, -y, -x + r, -y); path.closePath();
}

function foldedEdge(shape: THREE.Shape, depth: number, radius: number, material: THREE.Material) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: radius, bevelSize: radius,
    bevelSegments: 3, curveSegments: 5, steps: 1,
  });
  return new THREE.Mesh(geometry, material);
}

export function panelRim(width: number, height: number, border: number, depth: number,
  bevel: number, material: THREE.Material) {
  const outline = new THREE.Shape(), aperture = new THREE.Path();
  roundedRectangle(outline, width, height, border * .85);
  roundedRectangle(aperture, width - border * 2, height - border * 2, border * .42);
  outline.holes.push(aperture);
  return foldedEdge(outline, depth, bevel, material);
}

// The cover and the two switch sockets follow the measured planes of native part 2.
export function createFasciaEdges() {
  const group = new THREE.Group();
  const painted = new THREE.MeshStandardMaterial({ color: 0x414140, roughness: .52, metalness: .34 });
  const gasket = new THREE.MeshStandardMaterial({ color: 0x191a19, roughness: .88 });
  const cover = new THREE.Group();
  cover.matrixAutoUpdate = false;
  cover.matrix.makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -.348, -1),
    new THREE.Vector3(0, .945, -.329)).scale(new THREE.Vector3(.022, .022, .022))
    .setPosition(-71.36 * .022, (49.74 + 1.49) * .022, .439 + 11.03 * .022);
  // Stop below the vent slots. The two original screw heads project through the sheet.
  const sheet = new THREE.Shape();
  sheet.moveTo(56.9, 17.85); sheet.lineTo(81.95, 17.85); sheet.lineTo(81.95, 27.65);
  sheet.quadraticCurveTo(81.95, 27.95, 81.65, 27.95); sheet.lineTo(61.18, 27.95);
  sheet.lineTo(56.9, 20.2); sheet.closePath();
  const seal = foldedEdge(sheet, .075, .085, gasket);
  const lid = foldedEdge(sheet, .075, .045, painted);
  lid.position.z = .13;
  cover.add(seal, lid);
  const seat = new THREE.RingGeometry(.50, .78, 32);
  const seatFinish = new THREE.MeshStandardMaterial({ color: 0x232320, metalness: .46, roughness: .65 });
  for (const [x, y] of [[62.50, 26.67], [81.27, 26.70]]) {
    const washer = new THREE.Mesh(seat, seatFinish);
    washer.position.set(x, y, .258); cover.add(washer);
  }
  group.add(cover);

  const steel = new THREE.MeshStandardMaterial({ color: 0x4d4e4d, metalness: .72, roughness: .43 });
  for (const x of [54.98, 58.26]) {
    const socket = new THREE.Group();
    const normal = new THREE.Vector3(.203, .012, -1).normalize();
    const across = new THREE.Vector3(-1, 0, -.203).normalize();
    socket.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, normal.clone().cross(across), normal));
    const y = 29.20 - .203 * (x - 55);
    socket.position.set((x - 71.36) * .022, (33.64 + 1.49) * .022, .439 - (y - 11.03) * .022);
    socket.scale.setScalar(.022);
    socket.add(panelRim(2.87, 4.65, .23, .13, .035, gasket));
    const lip = panelRim(2.71, 4.49, .13, .12, .035, steel);
    lip.position.z = .17; socket.add(lip); group.add(socket);
  }
  return group;
}
