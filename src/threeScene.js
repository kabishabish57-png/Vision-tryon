import * as THREE from
  "https://esm.sh/three@0.180.0";

import { GLTFLoader } from
  "https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader?deps=three@0.180.0";

export function showGlasses(container) {

  // 1. Create 3D scene
  const scene = new THREE.Scene();

  // 2. Create camera
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(0, 0, 4);

  // 3. Create renderer
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(
    container.clientWidth,
    container.clientHeight
  );

  renderer.setClearColor(0x000000, 0);

  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.top = "0";
  renderer.domElement.style.left = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.pointerEvents = "none";
  renderer.domElement.style.zIndex = "5";

  container.appendChild(renderer.domElement);

  // 4. Lighting
  const ambientLight = new THREE.AmbientLight(
    0xffffff,
    2
  );

  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
  );

  directionalLight.position.set(2, 3, 5);
  scene.add(directionalLight);

  // 5. Load real GLB glasses
  const loader = new GLTFLoader();

  loader.load(
    new URL("../glasses.glb", import.meta.url).href,

    function (gltf) {

      const model = gltf.scene;

      // Calculate model dimensions
      const box = new THREE.Box3().setFromObject(model);

      const size = box.getSize(new THREE.Vector3());

      const center = box.getCenter(new THREE.Vector3());

      // Center the model
      model.position.sub(center);

      // Normalize model size
      const maxDimension = Math.max(
        size.x,
        size.y,
        size.z
      );

      if (maxDimension > 0) {
        const scale = 1.7 / maxDimension;
        model.scale.setScalar(scale);
      }

      scene.add(model);

      console.log("REAL GLB MODEL LOADED!");

    },

    function (progress) {
      if (progress.total > 0) {
        console.log(
          "Loading:",
          Math.round(
            progress.loaded / progress.total * 100
          ) + "%"
        );
      }
    },

    function (error) {
      console.error("GLB ERROR:", error);
    }
  );

  // 6. Render loop
  function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }

  animate();

  // 7. Responsive resize
  window.addEventListener("resize", () => {

    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

  });

}
