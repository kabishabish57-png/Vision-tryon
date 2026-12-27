const button = document.getElementById("startCamera");
const video = document.getElementById("camera");
const status = document.getElementById("status");

button.addEventListener("click", async () => {
  try {
    status.textContent = "Requesting camera permission...";

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user"
      },
      audio: false
    });

    video.srcObject = stream;

    await video.play();

    status.textContent = "Camera started successfully!";

  } catch (error) {
    status.textContent = "Camera error: " + error.message;
  }
});
