// Personalize this gift here: replace the sample names, message, cards, or song.
const giftContent = {
  recipient: "orang favoritku",
  sender: "aku",
  letter: "Terima kasih sudah hadir dan membuat hari-hari biasa terasa lebih hangat. Semoga setiap kali kamu membuka surat kecil ini, kamu ingat bahwa ada seseorang yang selalu mendukungmu dan ikut bahagia melihatmu tersenyum.",
  secret: "Kalau aku bisa memilih lagi, aku tetap akan memilih untuk mengenalmu. Hari ini, besok, dan seterusnya.",
  songTitle: "Perfect",
  artist: "Ed Sheeran",
  youtubeId: "2Vv-BfVoq4g",
  cards: [
    {
      image: "./1.jpg",
      alt: "Ilustrasi taman bunga dengan kotak surat hijau",
      caption: "Semoga selalu ada tempat kecil untuk pulang dan bercerita.",
      kind: "photo",
    },
    {
      image: "https://images.unsplash.com/photo-1744230350362-e4a6d9f21a70?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=75&w=900",
      alt: "Kelopak bunga merah muda yang jatuh di taman",
      caption: "Untuk semua hal kecil yang diam-diam membuatku bahagia.",
      kind: "photo",
    },
    {
      image: "./Stiker%20transparan/kucing/Gemini_Generated_Image_b7e93cb7e93cb7e9_stiker_09.png",
      alt: "Stiker kucing putih memakai kostum beruang",
      caption: "Satu teman kecil untuk mengingatkanmu agar tersenyum.",
      kind: "sticker",
    },
  ],
};

const cover = document.querySelector("#cover");
const giftPage = document.querySelector("#gift-page");
const openButton = document.querySelector("#open-gift");
const openPrompt = document.querySelector("#open-prompt");
const replayButton = document.querySelector("#replay-gift");
const letterTitle = document.querySelector("#letter-title");
const memoryGrid = document.querySelector("#memory-grid");
const musicPlayer = document.querySelector("#music-player");
const playSongButton = document.querySelector("#play-song");
const scratchCard = document.querySelector("#scratch-card");
const scratchCanvas = document.querySelector("#scratch-canvas");
const revealButton = document.querySelector("#reveal-message");
const secretMessage = document.querySelector("#secret-message");
const scratchInstruction = document.querySelector("#scratch-instruction");
const scratchUnderlay = document.querySelector(".scratch-underlay");

document.querySelector("#cover-recipient").textContent = giftContent.recipient;
document.querySelector("#page-recipient").textContent = giftContent.recipient;
document.querySelector("#sender-name").textContent = giftContent.sender;
document.querySelector("#letter-message").textContent = giftContent.letter;
secretMessage.textContent = giftContent.secret;
document.querySelector("#song-title").textContent = `${giftContent.songTitle} — ${giftContent.artist}`;

function renderMemoryCards() {
  giftContent.cards.forEach((card) => {
    const figure = document.createElement("figure");
    figure.className = "memory-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "memory-image-wrap";

    const image = document.createElement("img");
    image.src = card.image;
    image.alt = card.alt;
    image.loading = "lazy";
    if (card.kind === "sticker") image.classList.add("sticker-image");
    image.addEventListener("error", () => {
      if (image.dataset.fallbackUsed) return;
      image.dataset.fallbackUsed = "true";
      image.src = "./1.jpg";
      image.classList.remove("sticker-image");
      image.alt = "Ilustrasi taman bunga dengan kotak surat hijau";
    });

    imageWrap.append(image);
    const caption = document.createElement("figcaption");
    caption.className = "memory-caption";
    const text = document.createElement("p");
    text.textContent = card.caption;
    caption.append(text);
    figure.append(imageWrap, caption);
    memoryGrid.append(figure);
  });
}

renderMemoryCards();

let opening = false;
function openGift() {
  if (opening || !cover || !giftPage) return;
  opening = true;
  openButton.classList.add("is-opening");
  cover.classList.add("is-leaving");

  const openingDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 620;
  window.setTimeout(() => {
    cover.hidden = true;
    giftPage.hidden = false;
    giftPage.inert = false;
    giftPage.classList.add("is-entering");
    window.scrollTo({ top: 0, behavior: "auto" });
    letterTitle.focus({ preventScroll: true });
    opening = false;
  }, openingDelay);
}

function replayGift() {
  giftPage.hidden = true;
  giftPage.inert = true;
  giftPage.classList.remove("is-entering");
  cover.hidden = false;
  cover.classList.remove("is-leaving");
  openButton.classList.remove("is-opening");
  musicPlayer.replaceChildren();
  musicPlayer.hidden = true;
  playSongButton.hidden = false;
  resetScratch();
  window.scrollTo({ top: 0, behavior: "auto" });
  window.setTimeout(() => openButton.focus({ preventScroll: true }), 30);
}

openButton.addEventListener("click", openGift);
openPrompt.addEventListener("click", openGift);
replayButton.addEventListener("click", replayGift);

playSongButton.addEventListener("click", () => {
  const frame = document.createElement("iframe");
  frame.title = `Putar ${giftContent.songTitle} oleh ${giftContent.artist} di YouTube`;
  frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(giftContent.youtubeId)}?autoplay=1&rel=0`;
  frame.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allowFullscreen = true;
  musicPlayer.append(frame);
  musicPlayer.hidden = false;
  playSongButton.hidden = true;
});

let scratchContext = null;
let isScratching = false;
let lastScratchCheck = 0;

function drawScratchCover() {
  if (!scratchCanvas || scratchCard.classList.contains("is-revealed")) return;
  const bounds = scratchCard.getBoundingClientRect();
  if (bounds.width < 1 || bounds.height < 1) return;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  scratchCanvas.width = Math.round(bounds.width * pixelRatio);
  scratchCanvas.height = Math.round(bounds.height * pixelRatio);
  scratchContext = scratchCanvas.getContext("2d", { willReadFrequently: true });
  if (!scratchContext) {
    scratchCanvas.hidden = true;
    return;
  }
  scratchContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const width = bounds.width;
  const height = bounds.height;
  const foil = scratchContext.createLinearGradient(0, 0, width, height);
  foil.addColorStop(0, "#c18a68");
  foil.addColorStop(.48, "#9d6670");
  foil.addColorStop(1, "#d0a27c");
  scratchContext.globalCompositeOperation = "source-over";
  scratchContext.fillStyle = foil;
  scratchContext.fillRect(0, 0, width, height);
  scratchContext.globalAlpha = .2;
  scratchContext.strokeStyle = "#fff3df";
  scratchContext.lineWidth = 1;
  for (let x = -height; x < width + height; x += 14) {
    scratchContext.beginPath();
    scratchContext.moveTo(x, 0);
    scratchContext.lineTo(x + height, height);
    scratchContext.stroke();
  }
  scratchContext.globalAlpha = 1;
  scratchContext.fillStyle = "#fff5e7";
  scratchContext.textAlign = "center";
  scratchContext.textBaseline = "middle";
  scratchContext.font = "italic 19px Georgia, serif";
  scratchContext.fillText("GOSOK UNTUK MEMBUKA", width / 2, height / 2 - 5);
  scratchContext.font = "16px Georgia, serif";
  scratchContext.fillText("✧     ♥     ✧", width / 2, height / 2 + 25);
}

function scratchAt(event) {
  if (!scratchContext) return;
  const bounds = scratchCanvas.getBoundingClientRect();
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  scratchContext.globalCompositeOperation = "destination-out";
  scratchContext.beginPath();
  scratchContext.arc(x, y, 23, 0, Math.PI * 2);
  scratchContext.fill();
  const now = Date.now();
  if (now - lastScratchCheck > 350) {
    lastScratchCheck = now;
    checkScratchCoverage();
  }
}

function checkScratchCoverage() {
  if (!scratchContext || scratchCard.classList.contains("is-revealed")) return;
  const width = scratchCanvas.width;
  const height = scratchCanvas.height;
  const pixels = scratchContext.getImageData(0, 0, width, height).data;
  const stride = 24;
  let cleared = 0;
  let total = 0;
  for (let y = 3; y < height; y += stride) {
    for (let x = 3; x < width; x += stride) {
      total += 1;
      if (pixels[(y * width + x) * 4 + 3] < 40) cleared += 1;
    }
  }
  if (total > 0 && cleared / total > .42) revealSecret(false);
}

function revealSecret(moveFocus = true) {
  scratchCard.classList.add("is-revealed");
  scratchUnderlay.removeAttribute("aria-hidden");
  revealButton.hidden = true;
  scratchInstruction.hidden = true;
  if (moveFocus) secretMessage.focus({ preventScroll: true });
}

function resetScratch() {
  scratchCard.classList.remove("is-revealed");
  scratchUnderlay.setAttribute("aria-hidden", "true");
  revealButton.hidden = false;
  scratchInstruction.hidden = false;
  scratchCanvas.hidden = false;
  drawScratchCover();
}

scratchCanvas.addEventListener("pointerdown", (event) => {
  if (scratchCard.classList.contains("is-revealed")) return;
  isScratching = true;
  scratchCanvas.setPointerCapture(event.pointerId);
  scratchAt(event);
});
scratchCanvas.addEventListener("pointermove", (event) => {
  if (isScratching) scratchAt(event);
});
scratchCanvas.addEventListener("pointerup", () => { isScratching = false; });
scratchCanvas.addEventListener("pointercancel", () => { isScratching = false; });
revealButton.addEventListener("click", () => revealSecret());

const resizeObserver = new ResizeObserver(() => {
  if (!giftPage.hidden && !scratchCard.classList.contains("is-revealed")) drawScratchCover();
});
resizeObserver.observe(scratchCard);

// Give the canvas its foil surface before it becomes visible.
drawScratchCover();
