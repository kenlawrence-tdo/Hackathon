// ---------- Title: letters drop in one by one, then shimmer ----------
const title = document.getElementById("title");
const text = "Hello, World!";

[...text].forEach((char, i) => {
  const span = document.createElement("span");
  span.textContent = char === " " ? " " : char;
  span.setAttribute("aria-hidden", "true");
  span.style.animationDelay = `${i * 0.07}s`;
  span.addEventListener("animationend", () => span.classList.add("shimmer"), { once: true });
  title.appendChild(span);
});

// ---------- "Hello" typed out in different languages ----------
const hellos = [
  ["Hello", "English"],
  ["Hola", "Spanish"],
  ["Bonjour", "French"],
  ["Hallo", "German"],
  ["Ciao", "Italian"],
  ["Olá", "Portuguese"],
  ["Привет", "Russian"],
  ["こんにちは", "Japanese"],
  ["你好", "Chinese"],
  ["안녕하세요", "Korean"],
  ["नमस्ते", "Hindi"],
  ["مرحبا", "Arabic"],
  ["Jambo", "Swahili"],
  ["Kia ora", "Māori"],
];

const helloWord = document.getElementById("hello-word");
const languageLabel = document.getElementById("language");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function cycleHellos() {
  for (let i = 0; ; i = (i + 1) % hellos.length) {
    const [word, language] = hellos[i];
    languageLabel.textContent = language;
    for (let n = 1; n <= word.length; n++) {
      helloWord.textContent = word.slice(0, n);
      await wait(110);
    }
    await wait(1600);
    for (let n = word.length - 1; n >= 0; n--) {
      helloWord.textContent = word.slice(0, n);
      await wait(50);
    }
    await wait(300);
  }
}
cycleHellos();

// ---------- Starfield background that drifts toward the mouse ----------
const stars = document.getElementById("stars");
const sctx = stars.getContext("2d");
let starList = [];
const mouse = { x: 0.5, y: 0.5 };

function resizeCanvases() {
  for (const canvas of [stars, confettiCanvas]) {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
  }
  starList = Array.from({ length: 220 }, () => ({
    x: Math.random() * stars.width,
    y: Math.random() * stars.height,
    depth: Math.random() * 0.9 + 0.1,
    twinkle: Math.random() * Math.PI * 2,
  }));
}

window.addEventListener("mousemove", (e) => {
  mouse.x = e.clientX / window.innerWidth;
  mouse.y = e.clientY / window.innerHeight;
});

function drawStars(time) {
  sctx.clearRect(0, 0, stars.width, stars.height);
  const offsetX = (mouse.x - 0.5) * 60 * devicePixelRatio;
  const offsetY = (mouse.y - 0.5) * 60 * devicePixelRatio;

  for (const star of starList) {
    star.y += star.depth * 0.3 * devicePixelRatio;
    if (star.y > stars.height) star.y = 0;

    const x = star.x - offsetX * star.depth;
    const y = star.y - offsetY * star.depth;
    const alpha = 0.4 + 0.6 * Math.abs(Math.sin(time / 900 + star.twinkle));

    sctx.beginPath();
    sctx.arc(x, y, star.depth * 1.8 * devicePixelRatio, 0, Math.PI * 2);
    sctx.fillStyle = `rgba(220, 225, 255, ${alpha * star.depth})`;
    sctx.fill();
  }
}

// ---------- Confetti burst ----------
const confettiCanvas = document.getElementById("confetti");
const cctx = confettiCanvas.getContext("2d");
let pieces = [];
const colors = ["#7dd3fc", "#c084fc", "#f472b6", "#fbbf24", "#34d399"];

function burstConfetti() {
  const cx = confettiCanvas.width / 2;
  const cy = confettiCanvas.height / 2;
  for (let i = 0; i < 180; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 12 + 4) * devicePixelRatio;
    pieces.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 6 * devicePixelRatio,
      size: (Math.random() * 8 + 4) * devicePixelRatio,
      color: colors[Math.floor(Math.random() * colors.length)],
      spin: Math.random() * 0.3 - 0.15,
      rotation: Math.random() * Math.PI,
      life: 1,
    });
  }
}

function drawConfetti() {
  cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  for (const p of pieces) {
    p.vy += 0.35 * devicePixelRatio; // gravity
    p.vx *= 0.98;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.spin;
    p.life -= 0.008;

    cctx.save();
    cctx.translate(p.x, p.y);
    cctx.rotate(p.rotation);
    cctx.globalAlpha = Math.max(p.life, 0);
    cctx.fillStyle = p.color;
    cctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    cctx.restore();
  }
  pieces = pieces.filter((p) => p.life > 0 && p.y < confettiCanvas.height + 50);
}

// ---------- Name form ----------
const form = document.getElementById("name-form");
const nameInput = document.getElementById("name");
const greeting = document.getElementById("greeting");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  greeting.textContent = name ? `Hello, ${name}! 🎉` : "Hello, mysterious stranger! 🎉";
  greeting.classList.remove("pop");
  void greeting.offsetWidth; // restart the animation
  greeting.classList.add("pop");
  burstConfetti();
});

// ---------- Start ----------
window.addEventListener("resize", resizeCanvases);
resizeCanvases();

function loop(time) {
  drawStars(time);
  drawConfetti();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
