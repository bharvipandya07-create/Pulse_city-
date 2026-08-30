const WEATHER_API = "https://api.open-meteo.com/v1/forecast";
const BOOKMARKS_KEY = "pulsecity-bookmarks";
const CUSTOM_EVENTS_KEY = "pulsecity-custom-events";

const cityCoordinates = {
  Ahmedabad: { latitude: 23.0225, longitude: 72.5714 },
  Mumbai: { latitude: 19.076, longitude: 72.8777 },
  Bangalore: { latitude: 12.9716, longitude: 77.5946 },
  Delhi: { latitude: 28.6139, longitude: 77.209 },
};

const events = [
  { id: "ahm-1", city: "Ahmedabad", title: "Midnight Mario Kart Clash", category: "Gaming & Arcades", badge: "Under ₹500", date: "Fri, 7:30 PM", venue: "Respawn Gaming Cafe, SG Highway", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=80" },
  { id: "ahm-2", city: "Ahmedabad", title: "Sindhu Bhavan Street Food Crawl", category: "Food & Cafes", badge: "Teen Friendly", date: "Sat, 6:00 PM", venue: "Sindhu Bhavan Road", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80" },
  { id: "ahm-3", city: "Ahmedabad", title: "Rooftop Open Mic & Comedy", category: "Live Music", badge: "Free", date: "Sat, 8:00 PM", venue: "The Project Cafe, Ambawadi", image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=900&q=80" },
  { id: "ahm-4", city: "Ahmedabad", title: "Make Your Own Tote Bag", category: "Art & Workshops", badge: "Under ₹500", date: "Sun, 11:00 AM", venue: "Creative Corner, Navrangpura", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80" },
  { id: "ahm-5", city: "Ahmedabad", title: "Kankaria Sunset Skate Jam", category: "Free Entry", badge: "Free", date: "Sun, 5:30 PM", venue: "Kankaria Lake Front", image: "https://images.unsplash.com/photo-1520045892732-304bc3ac5d8e?auto=format&fit=crop&w=900&q=80" },
  { id: "ahm-6", city: "Ahmedabad", title: "Thrift & Vinyl Flea", category: "Art & Workshops", badge: "Teen Friendly", date: "Sun, 3:00 PM", venue: "Riverfront Event Ground, Paldi", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80" },
  { id: "mum-1", city: "Mumbai", title: "Bandra Beatbox Circle", category: "Live Music", badge: "Free", date: "Sat, 6:30 PM", venue: "Carter Road Amphitheatre, Bandra", image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80" },
  { id: "mum-2", city: "Mumbai", title: "Board Game Social", category: "Gaming & Arcades", badge: "Teen Friendly", date: "Sun, 4:00 PM", venue: "BKC Social, Bandra Kurla Complex", image: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=900&q=80" },
  { id: "blr-1", city: "Bangalore", title: "Indiranagar Indie Gig", category: "Live Music", badge: "Under ₹500", date: "Fri, 8:00 PM", venue: "The Humming Tree, Indiranagar", image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80" },
  { id: "del-1", city: "Delhi", title: "DIY Zine Making Day", category: "Art & Workshops", badge: "Teen Friendly", date: "Sun, 1:00 PM", venue: "Hauz Khas Village", image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=80" },
];

const state = { city: "Ahmedabad", category: "All", search: "", bookmarks: new Set(loadJson(BOOKMARKS_KEY, [])) };
const el = {
  citySelect: document.querySelector("#city-select"), formCity: document.querySelector("#form-city"), search: document.querySelector("#search-input"), filters: document.querySelector("#filter-row"), grid: document.querySelector("#events-grid"), empty: document.querySelector("#empty-state"), count: document.querySelector("#event-count"), cityTitle: document.querySelector("#current-city"), saved: document.querySelector("#saved-count"), modal: document.querySelector("#modal-backdrop"), form: document.querySelector("#event-form"), weatherTitle: document.querySelector("#weather-title"), weatherDetail: document.querySelector("#weather-detail"), weatherIcon: document.querySelector("#weather-icon"),
};

function loadJson(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } }
function escapeHtml(text) { const node = document.createElement("span"); node.textContent = text; return node.innerHTML; }
function allEvents() { return [...events, ...loadJson(CUSTOM_EVENTS_KEY, [])]; }

// Filters event data with the active city, category button, and live search phrase.
function filteredEvents() {
  const search = state.search.toLowerCase();
  return allEvents().filter((event) => {
    const haystack = `${event.title} ${event.venue} ${event.category}`.toLowerCase();
    return event.city === state.city && (state.category === "All" || event.category === state.category || (state.category === "Free Entry" && event.badge === "Free")) && haystack.includes(search);
  });
}

function eventCard(event, index) {
  const saved = state.bookmarks.has(event.id);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, ${event.city}`)}`;
  return `<article class="event-card" style="animation-delay:${index * 45}ms"><div class="card-image"><img src="${escapeHtml(event.image)}" alt="${escapeHtml(event.title)}" loading="lazy"><span class="badge">${escapeHtml(event.badge)}</span><button class="heart ${saved ? "saved" : ""}" type="button" data-bookmark="${escapeHtml(event.id)}" aria-label="${saved ? "Remove" : "Save"} ${escapeHtml(event.title)}" aria-pressed="${saved}">${saved ? "♥" : "♡"}</button></div><div class="card-content"><p class="category">${escapeHtml(event.category)}</p><h3>${escapeHtml(event.title)}</h3><div class="event-meta"><span>◷ ${escapeHtml(event.date)}</span><span>⌖ ${escapeHtml(event.venue)}</span></div><a class="directions" href="${mapsUrl}" target="_blank" rel="noopener noreferrer">Get directions <span>→</span></a></div></article>`;
}

function renderEvents() {
  const matches = filteredEvents();
  el.grid.innerHTML = matches.map(eventCard).join("");
  el.grid.classList.toggle("hidden", !matches.length);
  el.empty.classList.toggle("hidden", Boolean(matches.length));
  el.count.textContent = `${matches.length} ${matches.length === 1 ? "event" : "events"}`;
  el.cityTitle.textContent = state.city;
  el.saved.textContent = state.bookmarks.size;
}

function toggleBookmark(id) {
  state.bookmarks.has(id) ? state.bookmarks.delete(id) : state.bookmarks.add(id);
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify([...state.bookmarks]));
  renderEvents();
}

function weatherText(code) {
  if ([0, 1].includes(code)) return ["☀", "Clear skies"];
  if ([2, 3].includes(code)) return ["☁", "Partly cloudy"];
  if ([45, 48].includes(code)) return ["〰", "Misty"];
  if (code >= 51 && code <= 67) return ["☂", "Rainy"];
  if (code >= 80) return ["⛈", "Showers possible"];
  return ["☁", "Cloudy"];
}

// Gets a no-key live forecast. A friendly static update remains visible if offline.
async function loadWeather() {
  const { latitude, longitude } = cityCoordinates[state.city];
  el.weatherTitle.textContent = "Checking the forecast…";
  el.weatherDetail.textContent = `Getting a live update for ${state.city}.`;
  try {
    const url = `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,precipitation_probability_max&timezone=auto&forecast_days=7`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Weather request failed");
    const data = await response.json();
    const [icon, label] = weatherText(data.current.weather_code);
    const weekendIndex = data.daily.time.findIndex((day) => [0, 6].includes(new Date(`${day}T12:00:00`).getDay()));
    const day = weekendIndex >= 0 ? weekendIndex : 0;
    el.weatherIcon.textContent = icon;
    el.weatherTitle.textContent = `${label} in ${state.city} · ${Math.round(data.current.temperature_2m)}°C now`;
    el.weatherDetail.textContent = `Weekend high ${Math.round(data.daily.temperature_2m_max[day])}°C · ${data.daily.precipitation_probability_max[day]}% chance of rain. Great time to make a plan.`;
  } catch {
    el.weatherIcon.textContent = "✦";
    el.weatherTitle.textContent = `Weekend plans in ${state.city}`;
    el.weatherDetail.textContent = "Live weather is unavailable right now — check the forecast before heading out.";
  }
}

function openModal() { el.formCity.value = state.city; el.modal.classList.remove("hidden"); document.body.classList.add("modal-open"); el.form.querySelector("input").focus(); }
function closeModal() { el.modal.classList.add("hidden"); document.body.classList.remove("modal-open"); }

el.citySelect.addEventListener("change", () => { state.city = el.citySelect.value; state.category = "All"; document.querySelectorAll(".filter").forEach((button) => button.classList.toggle("active", button.dataset.category === "All")); renderEvents(); loadWeather(); });
el.search.addEventListener("input", () => { state.search = el.search.value.trim(); renderEvents(); });
el.filters.addEventListener("click", (event) => { const button = event.target.closest(".filter"); if (!button) return; state.category = button.dataset.category; document.querySelectorAll(".filter").forEach((item) => item.classList.toggle("active", item === button)); renderEvents(); });
el.grid.addEventListener("click", (event) => { const button = event.target.closest("[data-bookmark]"); if (button) toggleBookmark(button.dataset.bookmark); });
document.addEventListener("click", (event) => { if (event.target.closest("#open-modal, [data-open-modal]")) openModal(); if (event.target.closest("#close-modal") || event.target === el.modal) closeModal(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !el.modal.classList.contains("hidden")) closeModal(); });

// Submitted events are saved locally, then shown immediately in the selected city.
el.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(el.form);
  const city = form.get("city");
  const customEvent = { id: `custom-${Date.now()}`, title: form.get("title").trim(), city, category: form.get("category"), badge: form.get("badge"), date: form.get("date").trim(), venue: form.get("venue").trim(), image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80" };
  const savedEvents = loadJson(CUSTOM_EVENTS_KEY, []);
  localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify([customEvent, ...savedEvents]));
  state.city = city;
  state.category = "All";
  state.search = "";
  el.citySelect.value = city;
  el.search.value = "";
  document.querySelectorAll(".filter").forEach((button) => button.classList.toggle("active", button.dataset.category === "All"));
  el.form.reset();
  closeModal();
  renderEvents();
  loadWeather();
});

renderEvents();
loadWeather();
