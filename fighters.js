
export function createFighter(THREE, color, name) {
  const group = new THREE.Group();

  const skin = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.65
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x29232e,
    roughness: 0.8
  });

  function sphere(x, y, z, sx, sy, sz, material = skin) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 16),
      material
    );

    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    group.add(mesh);
    return mesh;
  }

  function limb(a, b, radius, material = skin) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);

    const direction = new THREE.Vector3()
      .subVectors(end, start);

    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 1, 16),
      material
    );

    mesh.position.copy(start).add(end).multiplyScalar(0.5);

    mesh.scale.y = direction.length();

    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    );

    mesh.castShadow = true;
    group.add(mesh);

    return mesh;
  }

  // Torso and chest
  sphere(0, 1.65, 0, 0.52, 0.65, 0.34);

  sphere(-0.22, 1.92, 0.20, 0.29, 0.23, 0.18);
  sphere(0.22, 1.92, 0.20, 0.29, 0.23, 0.18);

  // Abs
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col <= 1; col += 2) {
      sphere(
        col * 0.14,
        1.63 - row * 0.17,
        0.29,
        0.12,
        0.07,
        0.06
      );
    }
  }

  // Head and neck
  sphere(0, 2.26, 0, 0.18, 0.2, 0.18);
  sphere(0, 2.58, 0, 0.32, 0.36, 0.29);

  // Eyes
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff
  });

  const pupilMaterial = new THREE.MeshStandardMaterial({
    color: 0x111111
  });

  for (const side of [-1, 1]) {
    sphere(side * 0.14, 2.64, 0.27,
      0.055, 0.045, 0.035, eyeMaterial);

    sphere(side * 0.14, 2.64, 0.30,
      0.023, 0.025, 0.015, pupilMaterial);
  }

  // Arms
  for (const side of [-1, 1]) {
    const shoulder = [side * 0.48, 1.97, 0];
    const elbow = [side * 0.68, 1.53, 0.12];
    const wrist = [side * 0.62, 1.15, 0.16];

    sphere(...shoulder, 0.26, 0.27, 0.25);

    limb(shoulder, elbow, 0.19);
    sphere(...elbow, 0.17, 0.17, 0.17);

    limb(elbow, wrist, 0.14);
    sphere(...wrist, 0.17, 0.17, 0.17, dark);
  }

  // Waist
  sphere(0, 0.95, 0, 0.39, 0.25, 0.3, dark);

  // Legs
  for (const side of [-1, 1]) {
    const hip = [side * 0.21, 0.83, 0];
    const knee = [side * 0.23, 0.43, 0];
    const ankle = [side * 0.24, 0.12, 0];

    sphere(...hip, 0.22, 0.28, 0.22);

    limb(hip, knee, 0.18);
    sphere(...knee, 0.15, 0.15, 0.15);

    limb(knee, ankle, 0.13);

    sphere(
      side * 0.35, 0.09, 0.04,
      0.28, 0.12, 0.19, dark
    );
  }

  group.userData.name = name;
  group.userData.health = 100;

  return group;
}

export function createPizo(THREE) {
  return createFighter(THREE, 0x8525df, "PIZO");
}

export function createFanzo(THREE) {
  return createFighter(THREE, 0xff851b, "FANZO");
}
