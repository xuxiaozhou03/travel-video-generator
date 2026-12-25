const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

function renderPostcard(day, index) {
  const stops = (day.stops || []).map(stop => `<span class="postcard-stop">${escapeHTML(stop)}</span>`).join("");
  return `<article class="postcard">
    <div class="postcard-photo">
      <img src="${escapeHTML(day.image)}" alt="${escapeHTML(day.imageAlt || day.title)}" loading="lazy"
        onerror="this.closest('.postcard-photo').classList.add('image-missing');this.remove()">
      <span class="postcard-day-stamp">DAY 0${index+1}</span>
      <span class="postcard-photo-caption">A LITTLE JOURNEY IN HANGZHOU</span>
    </div>
    <div class="postcard-paper">
      <div class="postcard-topline"><span>WEST LAKE · HANGZHOU</span><span>POSTCARD / 00${index+1}</span></div>
      <p class="postcard-kicker">ONE DAY, ONE STORY</p>
      <h3>${escapeHTML(day.title)}</h3>
      <p class="postcard-description">${escapeHTML(day.description)}</p>
      <div class="postcard-stops">${stops}</div>
      <div class="postcard-bottomline"><span>寄自杭州的一张明信片</span><span class="postcard-postmark">慢 · 游</span></div>
    </div>
  </article>`;
}

async function loadTrip() {
  const container = $("#day-list");
  if (!container) return;
  try {
    const response = await fetch("./data/trip.json");
    if (!response.ok) throw new Error("trip data unavailable");
    const trip = await response.json();
    container.innerHTML = trip.days.map(renderPostcard).join("");
    if (window.gsap && window.ScrollTrigger) animatePostcards();
  } catch (error) {
    container.innerHTML = '<p class="load-error">行程明信片暂时无法载入，请稍后再试。</p>';
    console.error(error);
  }
}

function initMapInteractions() {
  $$(".map-marker").forEach((marker) => {
    marker.addEventListener("click", () => {
      const index = Number(marker.dataset.mapStop);
      const target = $(".chapter[data-chapter=\"" + index + "\"]");
      if (target) target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "center"
      });
    });
  });
}

function initMotion() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.MotionPathPlugin) gsap.registerPlugin(MotionPathPlugin);
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const mobile = window.matchMedia("(max-width: 800px)").matches;
    const hero = $(".hero");
    if (hero) {
      const intro = $$(".hero-copy > *", hero);
      gsap.from(intro, {y:34,autoAlpha:0,duration:1.05,stagger:.12,ease:"power3.out",delay:.15});
      gsap.from(".hero-art", {y:45,rotate:4,scale:.92,autoAlpha:0,duration:1.5,ease:"power3.out",delay:.35});
      gsap.to(".hero-sun", {scale:1.13,rotate:12,duration:7,repeat:-1,yoyo:true,ease:"sine.inOut"});
      gsap.to(".hero-map", {y:-10,rotate:-.7,duration:5,repeat:-1,yoyo:true,ease:"sine.inOut"});
      gsap.to(".hero-stamp", {rotate:18,duration:4,repeat:-1,yoyo:true,ease:"sine.inOut"});
    }

    gsap.from(".intro-quote", {scrollTrigger:{trigger:".intro-band",start:"top 75%"},y:35,autoAlpha:0,duration:1.1,ease:"power3.out"});
    gsap.from(".map-heading > *", {scrollTrigger:{trigger:".map-heading",start:"top 78%"},y:25,autoAlpha:0,duration:.8,stagger:.13,ease:"power2.out"});

    const route = $(".map-route");
    const glow = $(".map-route-glow");
    const traveler = $(".route-traveler");
    if (route && traveler) {
      const length = route.getTotalLength();
      gsap.set(route,{strokeDasharray:length,strokeDashoffset:length});
      gsap.set(glow,{strokeDasharray:"1 28"});
      const mapTl = gsap.timeline({scrollTrigger:{trigger:".map-canvas",start:"top 72%",end:"bottom 42%",scrub:1}});
      mapTl.to(route,{strokeDashoffset:0,ease:"none",duration:1},0);
      if (window.MotionPathPlugin) {
        mapTl.to(traveler,{motionPath:{path:route,align:route,alignOrigin:[.5,.5],autoRotate:false},ease:"none",duration:1},0);
      } else {
        mapTl.to(traveler,{attr:{cx:815,cy:555},ease:"none",duration:1},0);
      }
      mapTl.to(glow,{opacity:1,duration:.3},.15);
    }

    $$(".map-marker").forEach((marker,index) => {
      gsap.from(marker,{scrollTrigger:{trigger:".map-canvas",start:"top 72%"},scale:.4,autoAlpha:0,duration:.65,delay:index*.18,ease:"back.out(2)"});
      marker.addEventListener("pointerenter",() => gsap.to(marker,{y:-5,scale:1.07,duration:.25,ease:"power2.out"}));
      marker.addEventListener("pointerleave",() => gsap.to(marker,{y:0,scale:1,duration:.3,ease:"power2.out"}));
    });

    $$(".chapter").forEach((chapter) => {
      const image = $("img",chapter);
      const copy = $(".chapter-copy",chapter);
      const fromX = chapter.classList.contains("chapter-reverse") ? 55 : -55;
      gsap.from(copy,{scrollTrigger:{trigger:chapter,start:"top 72%",toggleActions:"play none none reverse"},x:fromX,y:20,autoAlpha:0,duration:1,ease:"power3.out"});
      if (image) {
        gsap.from(image,{scrollTrigger:{trigger:chapter,start:"top bottom",end:"bottom top",scrub:1},scale:1.18,yPercent:mobile?0:8,ease:"none"});
      }
      gsap.from($(".chapter-number",chapter),{scrollTrigger:{trigger:chapter,start:"top 75%"},letterSpacing:".5em",autoAlpha:0,duration:.8,delay:.12,ease:"power2.out"});
    });

    gsap.from(".postcard-heading > *",{scrollTrigger:{trigger:".postcard-section",start:"top 70%"},y:25,autoAlpha:0,stagger:.12,duration:.8,ease:"power2.out"});
    gsap.from(".itinerary-title > *",{scrollTrigger:{trigger:".itinerary-section",start:"top 72%"},y:25,autoAlpha:0,stagger:.12,duration:.8,ease:"power2.out"});
    gsap.from(".itinerary-grid article",{scrollTrigger:{trigger:".itinerary-grid",start:"top 78%"},y:45,autoAlpha:0,stagger:.18,duration:.9,ease:"power3.out"});
    gsap.from(".closing h2",{scrollTrigger:{trigger:".closing",start:"top 72%"},y:40,autoAlpha:0,duration:1.1,ease:"power3.out"});
  });
}

function animatePostcards() {
  if (!window.gsap || !window.ScrollTrigger) return;
  const motion = gsap.matchMedia();
  motion.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.from(".postcard",{
      scrollTrigger:{trigger:".postcard-list",start:"top 78%"},
      y:65,rotate:0,autoAlpha:0,stagger:.22,duration:1,ease:"power3.out"
    });
    gsap.from(".postcard-paper > *",{
      scrollTrigger:{trigger:".postcard-list",start:"top 72%"},
      y:18,autoAlpha:0,stagger:.08,duration:.7,delay:.2,ease:"power2.out"
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initMapInteractions();
    initMotion();
  }, { once: true });
} else {
  initMapInteractions();
  initMotion();
}
loadTrip();
