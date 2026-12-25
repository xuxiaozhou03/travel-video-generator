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

loadTrip();
