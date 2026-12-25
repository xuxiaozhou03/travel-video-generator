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
  if (!section || !stage || !world || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const pathLength = progressPath.getTotalLength();
  gsap.set(progressPath, { strokeDasharray: pathLength, strokeDashoffset: pathLength });
  gsap.set(scenes, { autoAlpha: 0, y: 24 });
  gsap.set(scenes[0], { autoAlpha: 1, y: 0 });
  gsap.set(pins, { scale: 0.82, autoAlpha: 0.45, transformOrigin: "50% 50%" });
  gsap.set(pins[0], { scale: 1.08, autoAlpha: 1 });

  const focalPoints = [
    { x: 0.217, y: 0.213, scale: 2.35 },
    { x: 0.45, y: 0.362, scale: 2.5 },
    { x: 0.717, y: 0.777, scale: 2.35 }
  ];
  const cameraPosition = (point) => {
    const width = world.clientWidth;
    const height = world.clientHeight;
    return { x: (0.5 - point.x) * width * point.scale, y: (0.5 - point.y) * height * point.scale, scale: point.scale };
  };
  const timeline = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "+=4200",
      scrub: 1.15,
      pin: stage,
      anticipatePin: 1,
      invalidateOnRefresh: true
    }
  });

  focalPoints.forEach((point, index) => {
    const position = cameraPosition(point);
    timeline.to(world, { ...position, duration: 1 }, index === 0 ? 0.25 : index + 0.25);
    timeline.to(progressPath, { strokeDashoffset: pathLength * (index + 1) / 3, duration: 0.7 }, index + 0.1);
    timeline.to(pins[index], { scale: 1.16, autoAlpha: 1, duration: 0.35 }, index + 0.1);
    if (index > 0) timeline.to(pins[index - 1], { scale: 0.82, autoAlpha: 0.58, duration: 0.35 }, index + 0.1);
    timeline.to(scenes[index], { autoAlpha: 0, y: -18, duration: 0.22 }, index + 0.72);
    timeline.fromTo(scenes[index + 1], { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.35 }, index + 0.86);
  });

  timeline.to(world, { x: 0, y: 0, scale: 1, duration: 1.15 }, 3.55);
  timeline.to(pins, { scale: 1, autoAlpha: 1, duration: 0.6 }, 3.75);
  timeline.to(scenes[3], { autoAlpha: 1, y: 0, duration: 0.45 }, 3.75);
  timeline.to(scenes[2], { autoAlpha: 0, y: -18, duration: 0.2 }, 3.72);
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  window.addEventListener("resize", () => ScrollTrigger.refresh());
}

loadTrip();
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMapJourney, { once: true });
} else {
  initMapJourney();
}
