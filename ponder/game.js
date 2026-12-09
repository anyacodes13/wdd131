const canvas = document.querySelector("canvas");

canvas.width = 500;
canvas.height = 500;

const context = canvas.getContext("2d");

const character = {
  x: 10,
  y: 450,
  width: 50,
  height: 50,
  velocityX: 0,
  velocityY: 0,
  image: new Image()
};

const gravity = 0.5;
const speed = 5;

canvas.style.border = "1px solid black";
character.image.src = "birp.webp";

function update() {
  requestAnimationFrame(update);

  character.velocityY += gravity;
  character.y += character.velocityY;
  character.x += character.velocityX;

  // Friction
  character.velocityX *= 0.9;

  // Keep character inside the canvas
  character.x = Math.max(
    0,
    Math.min(canvas.width - character.width, character.x)
  );

  character.y = Math.max(
    0,
    Math.min(canvas.height - character.height, character.y)
  );

  // Stop falling on the floor
  if (character.y === canvas.height - character.height) {
    character.velocityY = 0;
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(
    character.image,
    character.x,
    character.y,
    character.width,
    character.height
  );
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Space" && character.y === canvas.height - character.height) {
    character.velocityY = -10;
  }

  if (event.code === "ArrowRight") {
    character.velocityX = speed;
  }

  if (event.code === "ArrowLeft") {
    character.velocityX = -speed;
  }
});

update();