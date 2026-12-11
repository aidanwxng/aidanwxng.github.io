// Navigation

const menuBtn = document.getElementById("menuBtn");
const menuPanel = document.getElementById("menuPanel");
const routes = [...document.querySelectorAll(".route")];
const navLinks = [...document.querySelectorAll("a[data-link]")];

let hasInteracted = false;

function setMenu(open) {
  menuPanel.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuBtn.addEventListener("click", () => {
  setMenu(menuPanel.hidden);
});

menuPanel.addEventListener("click", event => {
  if (event.target.closest("a")) {
    setMenu(false);
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !menuPanel.hidden) {
    setMenu(false);
    menuBtn.focus();
  }
});

function showRoute() {
  const requested = location.hash.slice(1);
  const route = routes.some(section => section.dataset.route === requested)
    ? requested
    : "about";

  routes.forEach(section => {
    section.hidden = section.dataset.route !== route;
  });

  navLinks.forEach(link => {
    const active = hasInteracted && link.hash === `#${route}`;

    if (active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  setMenu(false);
}

navLinks.forEach(link => {
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    hasInteracted = true;

    if ((location.hash || "#about") === link.hash) {
      showRoute();
    } else {
      location.hash = link.hash;
    }
  });
});

window.addEventListener("hashchange", showRoute);
showRoute();

// Footer

document.getElementById("year").textContent = new Date().getFullYear();

// Carousel

const scroller = document.querySelector(".scroller");
const track = document.querySelector(".scroller-track");

const originalItems = [...track.children];

originalItems.forEach(item => {
  const clone = item.cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  track.appendChild(clone);
});

const normalSpeed = 50;
const fastSpeed = 140;

let speed = normalSpeed;
let position = 0;
let lastTime = null;
let startY = null;

function animate(timestamp) {
  if (scroller.clientWidth > 0) {
    const dt = lastTime === null
      ? 0
      : Math.min((timestamp - lastTime) / 1000, 0.1);

    const loopWidth = track.scrollWidth / 2;

    if (loopWidth > 0) {
      position = (position + speed * dt) % loopWidth;
      track.style.transform = `translateX(${-position}px)`;
    }

    lastTime = timestamp;
  } else {
    lastTime = null;
  }

  requestAnimationFrame(animate);
}

scroller.addEventListener("mouseenter", () => {
  speed = fastSpeed;
});

scroller.addEventListener("mouseleave", () => {
  speed = normalSpeed;
});

scroller.addEventListener("touchstart", event => {
  startY = event.touches[0].clientY;
  speed = fastSpeed;
}, { passive: true });

scroller.addEventListener("touchmove", event => {
  if (startY !== null && Math.abs(event.touches[0].clientY - startY) > 20) {
    speed = normalSpeed;
  }
}, { passive: true });

function resetTouch() {
  startY = null;
  speed = normalSpeed;
}

scroller.addEventListener("touchend", resetTouch);
scroller.addEventListener("touchcancel", resetTouch);

requestAnimationFrame(animate);