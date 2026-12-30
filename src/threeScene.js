import * as THREE from
  "https://esm.sh/three@0.180.0";

import { GLTFLoader } from
  "https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader?deps=three@0.180.0";

export function showGlasses(container) {

  const width = container.clientWidth;
  const height = container.clientHeight;

  const scene = new THREE.Scene();

  // Use screen-pixel coordinates
  const camera = new THREE.OrthographicCamera(
    -width / 2,
    width / 2,
    height / 2,
    -height / 2,
    0.1,
    1000
  );

  camera.position.z = 100;

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(width, height);

  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.pointerEvents = "none";
  renderer.domElement.style.zIndex = "5";

  // Match the mirrored front-camera video
  renderer.domElement.style.transform = "scaleX(-1)";

  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 2));

  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(0, 0, 100);
  scene.add(light);

  const glassesGroup = new THREE.Group();
  scene.add(glassesGroup);

  let glassesModel = null;
  let modelWidth = 1;

  const loader = new GLTFLoader();

  loader.load(
    new URL("../glasses.glb", import.meta.url).href,

    (gltf) => {
      glassesModel = gltf.scene;

      const box = new THREE.Box3().setFromObject(glassesModel);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      glassesModel.position.sub(center);

      modelWidth = Math.max(size.x, 0.001);

      glassesGroup.add(glassesModel);

      console.log("GLB model ready for face tracking");
    },

    undefined,

    (error) => {
      console.error("GLB loading error:", error);
    }
  );

  function animate() {
    requestAnimationFrame(animate);

    const result = window.latestFaceResult;

    if (
      glassesModel &&
      result &&
      result.faceLandmarks &&
      result.faceLandmarks.length > 0
    ) {
      const landmarks = result.faceLandmarks[0];

      // Outer eye corners
      const leftEye = landmarks[33];
      const rightEye = landmarks[263];

      const centerX = (leftEye.x + rightEye.x) / 2;
      const centerY = (leftEye.y + rightEye.y) / 2;

      const eyeDistance = Math.hypot(
        rightEye.x - leftEye.x,
        rightEye.y - leftEye.y
      );

      // Face position in screen pixels
      const x = (centerX - 0.5) * width;
      const y = (0.5 - centerY) * height;

      // Position and approximate frame width
      glassesGroup.position.set(x, y, 0);

      const desiredWidth = eyeDistance * width * 1.35;

      const scale = desiredWidth / modelWidth;
      glassesGroup.scale.setScalar(scale);

      // Follow head tilt
      const angle = Math.atan2(
        -(rightEye.y - leftEye.y),
        rightEye.x - leftEye.x
      );

      glassesGroup.rotation.z = angle;
    }

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener("resize", () => {
    const w = container.clientWidth;
    const h = container.clientHeight;

    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;

    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}
