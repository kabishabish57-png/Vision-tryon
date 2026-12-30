
const button = document.getElementById("startCamera");
const video = document.getElementById("camera");
const status = document.getElementById("status");

if (!button || !video || !status) {
  alert("HTML elements not found. Check index.html");
} else {
  button.addEventListener("click", async () => {
    status.textContent = "Button clicked successfully!";
    button.disabled = true;

    let stream;

    try {
      status.textContent = "Checking camera...";

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera API unavailable. Open HTTPS in Chrome.");
      }

      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });

      video.srcObject = stream;
      await video.play();

      status.textContent = "Camera working! Loading MediaPipe...";

      // Load AI only after camera starts
      const module = await import("./faceTracking.js");

      await module.startFaceTracking(video, status);
 const threeModule = await import("./threeScene.js");

threeModule.showGlasses(video.parentElement);
      button.textContent = "Camera Started";

    } catch (error) {
      console.error("ERROR:", error);

      status.textContent = "ERROR: " + error.message;

      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        video.srcObject = null;
      }

      button.disabled = false;
      button.textContent = "Try Again";
    }
  });
}
