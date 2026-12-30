
import "./style.css";
import { startFaceTracking } from "./faceTracking.js";
import { showGlasses } from "./threeScene.js";

const button = document.getElementById("startCamera");
const video = document.getElementById("camera");
const status = document.getElementById("status");

let glassesStarted = false;

button.addEventListener("click", async () => {
  button.disabled = true;

  try {
    status.textContent = "Starting camera...";

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    });

    video.srcObject = stream;
    await video.play();

    await startFaceTracking(video, status);

    if (!glassesStarted) {
      showGlasses(video.parentElement);
      glassesStarted = true;
    }

    button.textContent = "Camera Started";
    status.textContent = "Camera and 3D glasses started.";

  } catch (error) {
    console.error(error);
    status.textContent = "Error: " + error.message;
    button.disabled = false;
    button.textContent = "Try Again";
  }
});
