
import * as THREE from "three";

export function createWorld() {
  const scene = new THREE.Scene();

  scene.background = new THREE.Color(0x11121b);

  scene.fog = new THREE.Fog(0x11121b, 12, 30);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );

  camera.position.set(0, 3.5, 13);
  camera.lookAt(0, 1.3, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true
  });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.shadowMap.enabled = true;

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  document.getElementById("game").appendChild(
    renderer.domElement
  );

  const ambient = new THREE.HemisphereLight(
    0xffffff,
    0x252033,
    2
  );

  scene.add(ambient);

  const mainLight = new THREE.DirectionalLight(
    0xffffff,
    3
  );

  mainLight.position.set(-4, 9, 6);
  mainLight.castShadow = true;

  scene.add(mainLight);

  // Arena floor
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.4, 8),
    new THREE.MeshStandardMaterial({
      color: 0x292a35,
      roughness: 0.8
    })
  );

  floor.position.y = -0.2;
  floor.receiveShadow = true;

  scene.add(floor);

  // Arena walls
  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x242633,
    roughness: 0.9
  });

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(18, 7, 0.4),
    wallMaterial
  );

  backWall.position.set(0, 3.3, -3);
  scene.add(backWall);

  // Decorative lights
  for (let x = -7; x <= 7; x += 2) {
    const light = new THREE.PointLight(
      0x7542ff,
      2,
      5
    );

    light.position.set(x, 3, -1);
    scene.add(light);
  }

  const clock = new THREE.Clock();

  return {
    scene,
    camera,
    renderer,
    clock
  };
}
