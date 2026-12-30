const button = document.getElementById("startCamera");
const video = document.getElementById("camera");
const status = document.getElementById("status");

button.addEventListener("click", async () => {
  button.disabled = true;

  try {
    status.textContent = "Starting camera...";

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });

    video.srcObject = stream;
    await video.play();

    status.textContent = "Loading face tracking...";

    const faceModule = await import("./faceTracking.js");

    await faceModule.startFaceTracking(video, status);

    status.textContent = "Loading 3D glasses...";

    const threeModule = await import("./threeScene.js");

    threeModule.showGlasses(video.parentElement);

    button.textContent = "Camera Started";

  } catch (error) {
    console.error(error);

    status.textContent = "Error: " + error.message;

    button.disabled = false;
    button.textContent = "Try Again";
  }
});
