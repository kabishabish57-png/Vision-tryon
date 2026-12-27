import {
  FaceLandmarker,
  FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/vision_bundle.mjs";

let faceLandmarker;
let animationId;
let lastVideoTime = -1;

export async function startFaceTracking(video, status) {
  status.textContent = "Loading face tracking model...";

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
  );

  const options = {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
      delegate: "GPU"
    },
    runningMode: "VIDEO",
    numFaces: 1,
    outputFaceBlendshapes: true,
    outputFacialTransformationMatrixes: true
  };

  try {
    faceLandmarker = await FaceLandmarker.createFromOptions(
      vision,
      options
    );
  } catch (gpuError) {
    console.warn("GPU unavailable. Trying CPU.", gpuError);

    options.baseOptions.delegate = "CPU";

    faceLandmarker = await FaceLandmarker.createFromOptions(
      vision,
      options
    );
  }

  status.textContent = "Model loaded. Looking for your face...";

  function detectFrame() {
    if (!faceLandmarker) return;

    if (
      video.readyState >= 2 &&
      video.currentTime !== lastVideoTime
    ) {
      lastVideoTime = video.currentTime;

      const result = faceLandmarker.detectForVideo(
        video,
        performance.now()
      );

      if (result.faceLandmarks.length > 0) {
        status.textContent =
          "Face detected! Landmarks: " +
          result.faceLandmarks[0].length;

        // 3D face transformation data is available here.
        window.latestFaceResult = result;
      } else {
        status.textContent = "Face not detected. Look at the camera.";
      }
    }

    animationId = requestAnimationFrame(detectFrame);
  }

  detectFrame();
}

export function stopFaceTracking() {
  cancelAnimationFrame(animationId);

  if (faceLandmarker) {
    faceLandmarker.close();
    faceLandmarker = undefined;
  }
}
