const url = new URL(location.href);
const locale = url.searchParams.get("lang");
const english = locale === "en" || (locale !== "ko" && !navigator.language.startsWith("ko"));
const language = english ? "en" : "ko";
document.documentElement.lang = language;
const selector = document.querySelector(".lang select");
selector.value = language;
selector.parentElement.hidden = false;
selector.addEventListener("change", () => {
  url.searchParams.set("lang", selector.value);
  location.assign(url);
});
for (const link of document.querySelectorAll('a[href$="index.html"]')) {
  if (url.protocol !== "file:") link.pathname = link.pathname.replace(/index\.html$/, "");
  link.search = "?lang=" + language;
}
const track = document.querySelector(".track");
if (english) {
  document.title = (track ? "" : "Privacy Policy | ") + "Pew Pew Express | 8Miho";
}
if (track) setupGallery();

function setupGallery() {
  const shots = [...track.children];
  const viewer = document.querySelector("dialog");
  const nav = document.querySelector(".toolbar .controls");
  let active = 0;
  let startX = null;
  const move = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";

  function show(index) {
    active = (index + shots.length) % shots.length;
    const source = shots[active].querySelector("img");
    const image = viewer.querySelector("img");
    image.src = source.src;
    image.alt = source.alt;
    viewer.querySelector("figcaption").textContent = active + 1 + " / " + shots.length + "  ·  " + source.alt;
    if (!viewer.open) viewer.showModal();
  }
  shots.forEach((link, i) => {
    if (english) {
      const image = link.querySelector("img");
      image.src = image.src.replace("/ko-", "/en-");
      image.alt = image.dataset.altEn;
      link.href = image.src;
    }
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(i);
    });
  });
  for (const button of nav.children) {
    const step = Number(button.dataset.step);
    if (english) button.ariaLabel = step > 0 ? "Next screenshot" : "Previous screenshot";
    const clone = button.cloneNode(true);
    viewer.querySelector(".controls").append(clone);
    clone.onclick = () => show(active + step);
    button.onclick = () => {
      const width = shots[1].offsetLeft - shots[0].offsetLeft;
      const last = track.scrollWidth - track.clientWidth;
      let left = (Math.round(track.scrollLeft / width) + step) * width;
      if (step > 0 && track.scrollLeft >= last - 2) left = 0;
      if (step < 0 && track.scrollLeft < 2) left = last;
      track.scrollTo({ left, behavior: move });
    };
  }
  nav.hidden = false;
  const close = viewer.querySelector(".close");
  if (english) {
    viewer.ariaLabel = "Screenshots";
    close.ariaLabel = "Close";
  }
  close.onclick = () => viewer.close();
  viewer.onclick = (event) => {
    if (event.target === viewer) viewer.close();
  };
  viewer.onkeydown = (event) => {
    if (event.key === "ArrowLeft") show(active - 1);
    if (event.key === "ArrowRight") show(active + 1);
  };
  viewer.ontouchstart = (event) => {
    startX = event.touches.length === 1 ? event.touches[0].clientX : null;
  };
  viewer.ontouchend = (event) => {
    if (startX === null) return;
    const dx = event.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(active - Math.sign(dx));
    startX = null;
  };
}
