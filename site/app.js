function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function renderPostcard(day, index) {
  const stops = day.stops.map((stop) => `<span class="postcard-stop">${escapeHTML(stop)}</span>`).join("");
  return `
    <article class="postcard postcard--day-${index + 1}">
      <div class="postcard-photo">
        <img src="${escapeHTML(day.image)}" alt="${escapeHTML(day.imageAlt)}" loading="lazy"
             onerror="this.closest('.postcard-photo').classList.add('image-missing'); this.remove()">
        <span class="postcard-day-stamp">${escapeHTML(day.day)}</span>
        <span class="postcard-photo-caption">A LITTLE JOURNEY IN HANGZHOU</span>
      </div>
      <div class="postcard-paper">
        <div class="postcard-topline"><span>WEST LAKE · HANGZHOU</span><span>TRAVEL NOTES / 00${index + 1}</span></div>
        <p class="postcard-kicker">ONE DAY, ONE STORY</p>
        <h3>${escapeHTML(day.title)}</h3>
        <p class="postcard-description">${escapeHTML(day.description)}</p>
        <div class="postcard-stops" aria-label="今日途经景点">${stops}</div>
        <div class="postcard-bottomline"><span>寄自杭州的一张明信片</span><span class="postcard-postmark">慢 · 游</span></div>
      </div>
    </article>`;
}

async function loadTrip() {
  const container = document.querySelector("#day-list");
  if (!container) return;
  try {
    const response = await fetch("./data/trip.json");
    if (!response.ok) throw new Error("trip data unavailable");
    const trip = await response.json();
    container.innerHTML = trip.days.map(renderPostcard).join("");
  } catch (error) {
    container.innerHTML = '<p class="load-error">行程内容暂时无法载入，请检查 data/trip.json。</p>';
    console.error(error);
  }
}

function initMapJourney() {
  const section = document.querySelector(".map-journey");
  const stage = section?.querySelector(".map-stage");
  const world = section?.querySelector(".map-world");
  const scenes = gsap.utils.toArray(".map-scene");
  const pins = gsap.utils.toArray(".journey-pin");
  const progressPath = section?.querySelector(".journey-route-progress");
  const dots = gsap.utils.toArray(".progress-dots i");
  if (!section || !stage || !world || !progressPath || !window.gsap || !window.ScrollTrigger) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    scenes.forEach((scene) => { scene.style.position = "relative"; scene.style.opacity = "1"; scene.style.visibility = "visible"; });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const pathLength = progressPath.getTotalLength();
  gsap.set(progressPath, { strokeDasharray: pathLength, strokeDashoffset: pathLength });
  gsap.set(scenes, { autoAlpha: 0, y: 18 });
  gsap.set(scenes[0], { autoAlpha: 1, y: 0 });
  gsap.set(pins, { scale: 0.78, autoAlpha: 0.22, transformOrigin: "50% 50%" });
  gsap.set(pins[0], { scale: 1.12, autoAlpha: 1 });

  const focalPoints = [
    { x: 0.217, y: 0.213, scale: 2.55 },
    { x: 0.45, y: 0.362, scale: 2.6 },
    { x: 0.717, y: 0.777, scale: 2.5 }
  ];
  const cameraPosition = (point) => {
    const width = world.clientWidth;
    const height = world.clientHeight;
    return {
      x: (0.5 - point.x) * width * point.scale,
      y: (0.5 - point.y) * height * point.scale,
      scale: point.scale
    };
  };
  const firstCamera = cameraPosition(focalPoints[0]);
  gsap.set(world, firstCamera);
  const cameraStates = focalPoints.map(cameraPosition);
  const timeline = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "+=4200",
      scrub: 1.1,
      pin: stage,
      anticipatePin: 1,
      invalidateOnRefresh: true
    }
  });

  // Start already inside stop one; then travel to stop two and three.
  timeline.to(progressPath, { strokeDashoffset: pathLength / 3, duration: 0.8 }, 0.1);
  timeline.to(dots[0], { backgroundColor: "#bd826d", scale: 1.25, duration: 0.3 }, 0.1);
  for (let index = 1; index < focalPoints.length; index++) {
    const at = index * 1.15;
    timeline.to(world, { ...cameraStates[index], duration: 0.9 }, at);
    timeline.to(progressPath, { strokeDashoffset: pathLength * (3 - index) / 3, duration: 0.8 }, at + 0.1);
    timeline.to(pins[index - 1], { scale: 0.82, autoAlpha: 0.55, duration: 0.3 }, at + 0.15);
    timeline.to(pins[index], { scale: 1.12, autoAlpha: 1, duration: 0.35 }, at + 0.15);
    timeline.to(scenes[index - 1], { autoAlpha: 0, y: -14, duration: 0.22 }, at + 0.48);
    timeline.fromTo(scenes[index], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.32 }, at + 0.62);
    timeline.to(dots[index], { backgroundColor: "#bd826d", scale: 1.25, duration: 0.25 }, at + 0.15);
  }

  // Only after all three stops does the camera reveal the complete map.
  timeline.to(world, { x: 0, y: 0, scale: 1, duration: 1.25 }, 3.65);
  timeline.to(progressPath, { strokeDashoffset: 0, duration: 0.9 }, 3.7);
  timeline.to(pins, { scale: 1, autoAlpha: 1, duration: 0.55 }, 3.75);
  timeline.to(scenes[2], { autoAlpha: 0, y: -14, duration: 0.2 }, 3.75);
  timeline.fromTo(scenes[3], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 3.9);
  timeline.to(dots[3], { backgroundColor: "#bd826d", scale: 1.25, duration: 0.25 }, 3.9);

  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  window.addEventListener("resize", () => ScrollTrigger.refresh());
}

loadTrip();
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMapJourney, { once: true });
} else {
  initMapJourney();
}
