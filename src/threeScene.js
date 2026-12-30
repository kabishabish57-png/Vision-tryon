
import * as THREE from
  "https://esm.sh/three@0.180.0";

import { GLTFLoader } from
  "https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader?deps=three@0.180.0";

export function showGlasses(container) {

  const width = container.clientWidth;
  const height = container.clientHeight;

  const scene = new THREE.Scene();

  const camera = new THREE.OrthographicCamera(
    -width / 2,
    width / 2,
    height / 2,
    -height / 2,
    0.1,
    2000
  );

  camera.position.z = 1000;

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(width, height);
  renderer.setClearColor(0x000000, 0);

  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.pointerEvents = "none";
  renderer.domElement.style.zIndex = "5";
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

      const box = new THREE.Box3().setFromObject(
        glassesModel
      );

      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      // Center the actual GLB model
      glassesModel.position.sub(center);

      modelWidth = Math.max(size.x, 0.001);

      glassesGroup.add(glassesModel);

      console.log("3D GLB model loaded", {
        width: modelWidth,
        height: size.y,
        depth: size.z
      });
    },

    undefined,

    (error) => {
      console.error("GLB loading error:", error);
    }
  );

  const faceMatrix = new THREE.Matrix4();
  const facePosition = new THREE.Vector3();
  const faceQuaternion = new THREE.Quaternion();
  const faceScale = new THREE.Vector3();

  const targetQuaternion = new THREE.Quaternion();

  let initialized = false;

  function animate() {

    requestAnimationFrame(animate);

    const result = window.latestFaceResult;

    if (
      glassesModel &&
      result &&
      result.faceLandmarks?.length > 0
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

      // Screen position
      const x = (0.5 - centerX) * width;
      const y = (0.5 - centerY) * height;

      glassesGroup.position.x = THREE.MathUtils.lerp(
        glassesGroup.position.x,
        x,
        0.35
      );

      glassesGroup.position.y = THREE.MathUtils.lerp(
        glassesGroup.position.y,
        y,
        0.35
      );

      // Correct frame width based on eye distance.
      // Adjust FIT_FACTOR after testing.
      const FIT_FACTOR = 1.12;

      const desiredWidth = eyeDistance * width * FIT_FACTOR;

      const targetScale = desiredWidth / modelWidth;

      const smoothScale = THREE.MathUtils.lerp(
        glassesGroup.scale.x,
        targetScale,
        0.25
      );

      glassesGroup.scale.setScalar(smoothScale);

      // Read real 3D face transformation matrix
      const matrices = result.facialTransformationMatrixes;

      const roll = Math.atan2(
  rightEye.y - leftEye.y,
  rightEye.x - leftEye.x
);

glassesGroup.rotation.set(0, 0, -roll);{

        const matrixData = matrices[0].data;

        if (matrixData && matrixData.length === 16) {

          faceMatrix.fromArray(matrixData);

          faceMatrix.decompose(
            facePosition,
            faceQuaternion,
            faceScale
          );

          targetQuaternion.copy(faceQuaternion);

          if (!initialized) {
            glassesGroup.quaternion.copy(targetQuaternion);
            initialized = true;
          } else {
            glassesGroup.quaternion.slerp(
              targetQuaternion,
              0.25
            );
          }
        }
      }

      glassesGroup.visible = true;

    } else {

      glassesGroup.visible = false;
      initialized = false;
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
