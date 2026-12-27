import "./style.css";
import { startFaceTracking } from "./faceTracking.js";

const button = document.getElementById("startCamera");
const video = document.getElementById("camera");
const status = document.getElementById("status");

button.addEventListener("click", async () => {
  button.disabled = true;

  try {
    status.textContent = "Requesting camera permission...";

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

    status.textContent = "Camera started. Loading AI...";
    button.textContent = "Camera Started";

    await startFaceTracking(video, status);

  } catch (error) {
    console.error(error);
    status.textContent = "Error: " + error.message;
    button.disabled = false;
    button.textContent = "Try Again";
  }
});
