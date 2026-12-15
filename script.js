// Weekend trip data with realistic travel, stay, and 2-day itineraries
const TRIPS = [
  {
    id: 1,
    place: "Lonavala & Bhushi Dam",
    vibe: "Hills & Nature",
    baseBudget: 2800,
    travelMode: "Train / Bus (2 hrs)",
    travelCost: 700,
    foodPerDay: 650,
    day1: ["Morning train to Lonavala", "Tiger Point & Sunset View", "Local chikki & street snacks"],
    day2: ["Bhushi Dam morning visit", "Karla Caves heritage stop", "Evening train back home"]
  },
  {
    id: 2,
    place: "Rishikesh River & Cafes",
    vibe: "Adventure",
    baseBudget: 4600,
    travelMode: "Overnight Bus / Train",
    travelCost: 1400,
    foodPerDay: 800,
    day1: ["River rafting on the Ganga", "Laxman Jhula riverside cafes", "Evening Ganga Aarti"],
    day2: ["Neer Garh waterfall trek", "Beatles Ashram visit", "Overnight bus return"]
  },
  {
    id: 3,
    place: "Jaipur Heritage Weekend",
    vibe: "Heritage",
    baseBudget: 4900,
    travelMode: "Express Train / Car",
    travelCost: 1500,
    foodPerDay: 850,
    day1: ["Amer Fort morning tour", "Hawa Mahal photo walk", "Bapu Bazaar & Rajasthani thali"],
    day2: ["Nahargarh Fort sunrise", "City Palace & Jantar Mantar", "Evening train return"]
  },
  {
    id: 4,
    place: "Gokarna Beach Trek",
    vibe: "Beach",
    baseBudget: 4800,
    travelMode: "Overnight Train / Bus",
    travelCost: 1600,
    foodPerDay: 750,
    day1: ["Kudle Beach chill morning", "Cliff trek to Om Beach", "Sunset shack dinner"],
    day2: ["Half Moon & Paradise Beach", "Local temple town walk", "Evening return bus"]
  },
  {
    id: 5,
    place: "Coorg Coffee & Falls",
    vibe: "Hills & Nature",
    baseBudget: 7400,
    travelMode: "Overnight Bus / Car",
    travelCost: 2200,
    foodPerDay: 1100,
    day1: ["Abbey Falls visit", "Coffee plantation walk", "Raja's Seat sunset point"],
    day2: ["Dubare Elephant Camp", "Mandalpatti jeep viewpoint", "Local spice market & return"]
  },
  {
    id: 6,
    place: "Pondicherry French Town",
    vibe: "Beach",
    baseBudget: 7800,
    travelMode: "Bus / Train",
    travelCost: 2100,
    foodPerDay: 1200,
    day1: ["Cycle ride in White Town", "Rock Beach promenade walk", "French bakery & cafe dinner"],
    day2: ["Auroville morning visit", "Paradise Beach boat ride", "Evening return trip"]
  }
];

const STAY_RATES = {
  hostel: 700,
  hotel: 1600,
  resort: 3000
};

const KEYS = {
  ENQUIRIES: "weekendgo_enquiries_v2",
  WISHLIST: "weekendgo_wishlist_v2",
  THEME: "weekendgo_theme_v2"
};

// Reactive App State
const state = {
  search: "",
  maxBudget: 8000,
  vibe: "All",
  onlySaved: false,
  wishlist: loadJSON(KEYS.WISHLIST, []),
  enquiries: loadJSON(KEYS.ENQUIRIES, []),
  calc: {
    tripId: 1,
    people: 4,
    days: 2,
    stay: "hostel",
    mode: "bus"
  },
  modalTripId: null
};

function loadJSON(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

function formatINR(num) {
  return "Rs. " + Number(num).toLocaleString("en-IN");
}

// 1. RENDER TRIPS (Reacts to search, slider, vibe chips, wishlist filter)
function renderTrips() {
  const grid = document.getElementById("tripGrid");
  const noMsg = document.getElementById("noTripsMsg");
  const matchCountEl = document.getElementById("matchCount");
  const onlySavedBtn = document.getElementById("onlySavedToggle");

  const filtered = TRIPS.filter((t) => {
    const matchBudget = t.baseBudget <= state.maxBudget;
    const matchVibe = state.vibe === "All" || t.vibe === state.vibe;
    const matchSaved = !state.onlySaved || state.wishlist.includes(t.id);
    const q = state.search.toLowerCase();
    const matchText =
      t.place.toLowerCase().includes(q) ||
      t.vibe.toLowerCase().includes(q) ||
      t.day1.join(" ").toLowerCase().includes(q) ||
      t.day2.join(" ").toLowerCase().includes(q);
    return matchBudget && matchVibe && matchSaved && matchText;
  });

  matchCountEl.textContent = filtered.length;
  document.getElementById("matchWord").textContent = filtered.length === 1 ? "trip" : "trips";
  onlySavedBtn.textContent = state.onlySaved
    ? `Showing Saved (${state.wishlist.length}) — Show All`
    : `Show Only Saved (${state.wishlist.length})`;

  grid.innerHTML = "";
  if (filtered.length === 0) {
    noMsg.classList.remove("hidden");
    return;
  }
  noMsg.classList.add("hidden");

  filtered.forEach((t) => {
    const isSaved = state.wishlist.includes(t.id);
    const card = document.createElement("div");
    card.className = "trip-card";
    card.innerHTML = `
      <div>
        <div class="trip-top">
          <div class="tag-group">
            <span class="vibe-tag">${escapeHtml(t.vibe)}</span>
            <span class="budget-tag">~${formatINR(t.baseBudget)}</span>
          </div>
          <button type="button" class="heart-btn ${isSaved ? "saved" : ""}" onclick="toggleWishlist(${t.id})" aria-label="Save trip">
            ${isSaved ? "&#9829;" : "&#9825;"}
          </button>
        </div>
        <h3>${escapeHtml(t.place)}</h3>
        <p class="trip-meta"><strong>Travel:</strong> ${escapeHtml(t.travelMode)}</p>
        <p class="trip-meta"><strong>Highlights:</strong> ${escapeHtml(t.day1[0])}, ${escapeHtml(t.day2[0])}</p>
      </div>
      <div class="card-actions">
        <button type="button" class="btn btn-outline btn-small" onclick="openItinerary(${t.id})">View 2-Day Plan</button>
        <button type="button" class="btn btn-primary btn-small" onclick="chooseTrip(${t.id})">Plan This Trip</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// 2. WISHLIST STATE & DRAWER
function toggleWishlist(id) {
  if (state.wishlist.includes(id)) {
    state.wishlist = state.wishlist.filter((x) => x !== id);
  } else {
    state.wishlist.push(id);
  }
  saveJSON(KEYS.WISHLIST, state.wishlist);
  renderWishlistUI();
  renderTrips();
}

function renderWishlistUI() {
  document.getElementById("wishlistCount").textContent = state.wishlist.length;
  const listEl = document.getElementById("wishlistItems");
  const emptyEl = document.getElementById("emptyWishlistMsg");
  listEl.innerHTML = "";

  if (state.wishlist.length === 0) {
    emptyEl.classList.remove("hidden");
    return;
  }
  emptyEl.classList.add("hidden");

  state.wishlist.forEach((id) => {
    const trip = TRIPS.find((t) => t.id === id);
    if (!trip) return;
    const row = document.createElement("div");
    row.className = "wishlist-row";
    row.innerHTML = `
      <div>
        <strong>${escapeHtml(trip.place)}</strong><br>
        <span class="muted">${escapeHtml(trip.vibe)} &bull; ~${formatINR(trip.baseBudget)}</span>
      </div>
      <button type="button" class="btn btn-outline btn-small" onclick="toggleWishlist(${trip.id})">Remove</button>
    `;
    listEl.appendChild(row);
  });
}

// 3. INTERACTIVE ITINERARY MODAL
function openItinerary(id) {
  const trip = TRIPS.find((t) => t.id === id);
  if (!trip) return;
  state.modalTripId = id;

  document.getElementById("modalVibe").textContent = trip.vibe;
  document.getElementById("modalTitle").textContent = trip.place;
  document.getElementById("modalMeta").textContent =
    `${trip.travelMode}  •  Estimated budget: ${formatINR(trip.baseBudget)} per person`;

  document.getElementById("modalDay1").innerHTML = trip.day1
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
  document.getElementById("modalDay2").innerHTML = trip.day2
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
  document.getElementById("modalCopyMsg").classList.add("hidden");

  document.getElementById("itineraryModal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("itineraryModal").classList.add("hidden");
}

// 4. LIVE COST CALCULATOR
function initCalculator() {
  const sel = document.getElementById("calcDest");
  TRIPS.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = `${t.place} (${t.vibe})`;
    sel.appendChild(opt);
  });
  updateCalculator();
}

function updateCalculator() {
  const trip = TRIPS.find((t) => t.id === Number(state.calc.tripId)) || TRIPS[0];
  const people = state.calc.people;
  const days = state.calc.days;
  const nights = Math.max(0, days - 1);
  const stayPerNight = STAY_RATES[state.calc.stay];

  // Shared car splits fuel cost across travelers; bus/train is per person
  const travelPerPerson =
    state.calc.mode === "car"
      ? Math.round((trip.travelCost * 2.2) / Math.max(1, Math.min(people, 4)))
      : trip.travelCost;

  const stayPerPerson = stayPerNight * nights;
  const foodPerPerson = trip.foodPerDay * days;
  const perPerson = travelPerPerson + stayPerPerson + foodPerPerson;
  const totalGroup = perPerson * people;

  const daysLabel =
    days === 1 ? "1 Day (Day Trip)" : `${days} Days (${nights} ${nights === 1 ? "Night" : "Nights"})`;
  const nightsLabel = `${nights} ${nights === 1 ? "Night" : "Nights"}`;

  document.getElementById("calcTitle").textContent = trip.place;
  document.getElementById("calcPeopleVal").textContent = people;
  document.getElementById("calcDaysVal").textContent = daysLabel;
  document.getElementById("perPersonCost").textContent = formatINR(perPerson);
  document.getElementById("totalGroupCost").textContent = formatINR(totalGroup);
  document.getElementById("breakNightsLabel").textContent = nightsLabel;
  document.getElementById("breakTravel").textContent = formatINR(travelPerPerson * people);
  document.getElementById("breakStay").textContent = formatINR(stayPerPerson * people);
  document.getElementById("breakFood").textContent = formatINR(foodPerPerson * people);

  return { trip, perPerson, people };
}

function chooseTrip(id) {
  const trip = TRIPS.find((t) => t.id === id);
  if (!trip) return;
  document.getElementById("destInput").value = trip.place;
  document.getElementById("budgetSelect").value = `${formatINR(trip.baseBudget)} / person`;
  document.getElementById("plan").scrollIntoView({ behavior: "smooth" });
}

// 5. SAVED ENQUIRIES & FORMS
function renderSaved() {
  const listEl = document.getElementById("savedList");
  const emptyEl = document.getElementById("noSavedMsg");
  document.getElementById("savedEnquiryCount").textContent = state.enquiries.length;
  listEl.innerHTML = "";

  if (state.enquiries.length === 0) {
    emptyEl.classList.remove("hidden");
    return;
  }
  emptyEl.classList.add("hidden");

  state.enquiries.forEach((item) => {
    const row = document.createElement("div");
    row.className = "saved-item";
    row.innerHTML = `
      <strong>${escapeHtml(item.destination)}</strong> (${escapeHtml(item.budget)})<br>
      <span class="muted">${escapeHtml(item.people)} traveler(s) &bull; Planned by ${escapeHtml(item.name)}</span>
    `;
    listEl.appendChild(row);
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// 6. EVENT LISTENERS
document.getElementById("searchInput").addEventListener("input", (e) => {
  state.search = e.target.value.trim();
  renderTrips();
});

document.getElementById("budgetSlider").addEventListener("input", (e) => {
  state.maxBudget = Number(e.target.value);
  document.getElementById("budgetValue").textContent = formatINR(state.maxBudget);
  renderTrips();
});

document.getElementById("vibeChips").addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  btn.classList.add("active");
  state.vibe = btn.dataset.vibe;
  renderTrips();
});

document.getElementById("onlySavedToggle").addEventListener("click", () => {
  state.onlySaved = !state.onlySaved;
  renderTrips();
});

// Calculator listeners
document.getElementById("calcDest").addEventListener("change", (e) => {
  state.calc.tripId = Number(e.target.value);
  updateCalculator();
});

document.getElementById("calcPeople").addEventListener("input", (e) => {
  state.calc.people = Number(e.target.value);
  updateCalculator();
});

document.getElementById("calcDays").addEventListener("input", (e) => {
  state.calc.days = Number(e.target.value);
  updateCalculator();
});

function bindSegmentedGroup(groupId, key, castFn) {
  document.getElementById(groupId).addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    e.currentTarget.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.calc[key] = castFn(btn.dataset[key]);
    updateCalculator();
  });
}

bindSegmentedGroup("stayGroup", "stay", String);
bindSegmentedGroup("modeGroup", "mode", String);

document.getElementById("useCalcInFormBtn").addEventListener("click", () => {
  const { trip, perPerson, people } = updateCalculator();
  document.getElementById("destInput").value = trip.place;
  document.getElementById("budgetSelect").value = `${formatINR(perPerson)} / person`;
  document.getElementById("peopleInput").value = people;
  document.getElementById("plan").scrollIntoView({ behavior: "smooth" });
});

// Modal & Drawer listeners
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("itineraryModal").addEventListener("click", (e) => {
  if (e.target.id === "itineraryModal") closeModal();
});

document.getElementById("modalCopyBtn").addEventListener("click", () => {
  const trip = TRIPS.find((t) => t.id === state.modalTripId);
  if (!trip) return;
  const summary =
    `${trip.place} (${trip.vibe} | ~${formatINR(trip.baseBudget)}/person)\n` +
    `Travel: ${trip.travelMode}\n` +
    `Day 1: ${trip.day1.join(" -> ")}\n` +
    `Day 2: ${trip.day2.join(" -> ")}`;
  const msgEl = document.getElementById("modalCopyMsg");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(summary).then(() => {
      msgEl.textContent = "2-Day plan copied! Paste it into WhatsApp or Notes.";
      msgEl.classList.remove("hidden");
    }).catch(() => {
      msgEl.textContent = "Plan ready—select and copy from the popup.";
      msgEl.classList.remove("hidden");
    });
  } else {
    msgEl.textContent = "Plan ready—select and copy from the popup.";
    msgEl.classList.remove("hidden");
  }
});

document.getElementById("modalCalcBtn").addEventListener("click", () => {
  state.calc.tripId = state.modalTripId;
  document.getElementById("calcDest").value = state.modalTripId;
  updateCalculator();
  closeModal();
  document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("modalPlanBtn").addEventListener("click", () => {
  const id = state.modalTripId;
  closeModal();
  chooseTrip(id);
});

document.getElementById("wishlistBtn").addEventListener("click", () => {
  document.getElementById("wishlistDrawer").classList.remove("hidden");
});
document.getElementById("closeDrawerBtn").addEventListener("click", () => {
  document.getElementById("wishlistDrawer").classList.add("hidden");
});
document.getElementById("wishlistDrawer").addEventListener("click", (e) => {
  if (e.target.id === "wishlistDrawer") {
    document.getElementById("wishlistDrawer").classList.add("hidden");
  }
});

// Theme Toggle
const themeBtn = document.getElementById("themeToggle");
if (localStorage.getItem(KEYS.THEME) === "dark") {
  document.body.classList.add("dark");
  themeBtn.textContent = "☀ Light";
}
themeBtn.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem(KEYS.THEME, isDark ? "dark" : "light");
  themeBtn.innerHTML = isDark ? "&#9728; Light" : "&#9790; Dark";
});

// Forms
document.getElementById("tripForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const destination = document.getElementById("destInput").value.trim();
  const budget = document.getElementById("budgetSelect").value.trim();
  const people = document.getElementById("peopleInput").value.trim();
  const name = document.getElementById("userName").value.trim();
  const email = document.getElementById("userEmail").value.trim();

  const errEl = document.getElementById("tripError");
  const okEl = document.getElementById("tripSuccess");
  errEl.classList.add("hidden");
  okEl.classList.add("hidden");

  if (!destination || !budget || !people || !name || !email) {
    errEl.textContent = "Please fill in all required fields (*).";
    errEl.classList.remove("hidden");
    return;
  }
  if (Number(people) < 1) {
    errEl.textContent = "Number of travelers should be at least 1.";
    errEl.classList.remove("hidden");
    return;
  }
  if (!isValidEmail(email)) {
    errEl.textContent = "Please enter a valid email address (example: name@email.com).";
    errEl.classList.remove("hidden");
    return;
  }

  state.enquiries.unshift({ id: Date.now(), destination, budget, people, name });
  saveJSON(KEYS.ENQUIRIES, state.enquiries);
  renderSaved();
  this.reset();
  okEl.textContent = `Saved! Your trip enquiry for '${destination}' is listed on the left.`;
  okEl.classList.remove("hidden");
});

document.getElementById("contactForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("contactName").value.trim();
  const email = document.getElementById("contactEmail").value.trim();
  const msg = document.getElementById("contactMsg").value.trim();
  const statusEl = document.getElementById("contactStatus");

  statusEl.classList.remove("hidden", "success", "error");
  if (!name || !email || !msg) {
    statusEl.textContent = "Please fill in your name, email, and message.";
    statusEl.classList.add("error");
    return;
  }
  if (!isValidEmail(email)) {
    statusEl.textContent = "Please enter a valid email address.";
    statusEl.classList.add("error");
    return;
  }
  this.reset();
  statusEl.textContent = `Thanks ${name}! Your destination suggestion was received.`;
  statusEl.classList.add("success");
});

document.getElementById("clearTripsBtn").addEventListener("click", () => {
  state.enquiries = [];
  saveJSON(KEYS.ENQUIRIES, state.enquiries);
  renderSaved();
});

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});

// 7. AI BUDGET TRIP PLANNER (Calls secure backend /api/ai-plan)
let latestAiResult = null;

function renderAiBudgetResult(result, sourceLabel) {
  latestAiResult = result;
  const best = result.bestTrip || {};
  const split = best.budgetSplit || {};
  const check = result.budgetCheck || {};

  document.getElementById("aiModelBadge").textContent = sourceLabel;
  document.getElementById("aiDestTitle").textContent = best.destination || "Recommended Trip";
  document.getElementById("aiWhyText").textContent = best.whyItFits || "";
  document.getElementById("aiEstCost").textContent = best.totalEstimated || "";
  document.getElementById("aiTravelInfo").textContent = best.transport ? ` • ${best.transport}` : "";

  const verdictEl = document.getElementById("aiBudgetVerdict");
  if (check.verdict) {
    verdictEl.textContent = check.verdict;
    verdictEl.className = `status-msg ${check.fitsBudget === false ? "warn" : "success"}`;
  } else {
    verdictEl.className = "status-msg hidden";
  }

  document.getElementById("splitTravel").textContent = split.travel || "-";
  document.getElementById("splitStay").textContent = split.stay || "-";
  document.getElementById("splitFood").textContent = split.food || "-";
  document.getElementById("splitAct").textContent = split.activities || "-";
  document.getElementById("aiSmartTip").textContent = best.moneySavingTip || "";

  document.getElementById("aiItineraryList").innerHTML = (best.itinerary || [])
    .map((item) => `<li><strong>${escapeHtml(item.day)}:</strong> ${escapeHtml(item.plan)}</li>`)
    .join("");

  const altList = document.getElementById("aiAltList");
  altList.innerHTML = (result.alternatives || [])
    .map(
      (alt) => `
      <div class="alt-card">
        <strong>${escapeHtml(alt.destination)}</strong> (${escapeHtml(alt.estimatedCost)})<br>
        <span class="muted">${escapeHtml(alt.reason)}</span>
      </div>`
    )
    .join("");

  document.getElementById("aiPlanBody").classList.remove("hidden");
}

function getAiInputs() {
  return {
    city: document.getElementById("aiCity").value.trim(),
    budgetAmount: Number(document.getElementById("aiBudgetAmount").value || 0),
    budgetScope: document.getElementById("aiBudgetScope").value,
    days: Number(document.getElementById("aiDays").value || 2),
    travelers: Number(document.getElementById("aiTravelers").value || 2),
    vibe: document.getElementById("aiVibe").value,
    interests: document.getElementById("aiInterests").value.trim(),
    targetDest: document.getElementById("aiTargetDest").value.trim()
  };
}

document.getElementById("aiBudgetChips").addEventListener("click", (e) => {
  const btn = e.target.closest(".chip-mini");
  if (!btn) return;
  document.querySelectorAll(".chip-mini").forEach((c) => c.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("aiBudgetAmount").value = btn.dataset.amt;
});

document.getElementById("aiForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = getAiInputs();
  const statusEl = document.getElementById("aiStatusMsg");
  const btn = document.getElementById("aiSubmitBtn");
  statusEl.className = "status-msg hidden";

  if (!payload.city || payload.budgetAmount < 500 || payload.days < 1 || payload.days > 15) {
    statusEl.textContent = "Please enter a starting city, budget >= Rs. 500, and 1 to 15 days.";
    statusEl.className = "status-msg error";
    return;
  }

  btn.disabled = true;
  btn.textContent = "Planning your trip...";

  try {
    const resp = await fetch("/api/ai-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const json = await resp.json();
    if (!resp.ok) {
      throw new Error(json.error || "Could not generate trip plan right now.");
    }

    renderAiBudgetResult(json.result, "AI Recommended Plan");
    statusEl.textContent = "Here is the best trip for your budget!";
    statusEl.className = "status-msg success";
  } catch (err) {
    statusEl.textContent =
      err.message || "Unable to connect to the trip planner server. Please try again.";
    statusEl.className = "status-msg error";
  } finally {
    btn.disabled = false;
    btn.textContent = "Tell Me What Trip to Make";
  }
});

document.getElementById("useAiPlanBtn").addEventListener("click", () => {
  if (!latestAiResult || !latestAiResult.bestTrip) return;
  document.getElementById("destInput").value = latestAiResult.bestTrip.destination || "";
  document.getElementById("budgetSelect").value = latestAiResult.bestTrip.totalEstimated || "";
  document.getElementById("peopleInput").value = document.getElementById("aiTravelers").value || 2;
  document.getElementById("plan").scrollIntoView({ behavior: "smooth" });
});

// Initialize
initCalculator();
renderWishlistUI();
renderTrips();
renderSaved();
