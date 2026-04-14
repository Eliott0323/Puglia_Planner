const storageKey = "puglia-itinerary-planner";

const defaultState = {
  tripName: "Puglia road trip",
  startDate: "2026-06-08",
  travelers: 2,
  selectedStopId: "",
  filters: {
    day: "all"
  },
  stops: [
    {
      id: createId(),
      day: 1,
      time: "10:30",
      title: "Land in Bari and wander the old town",
      location: "Bari Vecchia, Bari, Puglia, Italy",
      budget: 45
    },
    {
      id: createId(),
      day: 1,
      time: "19:30",
      title: "Dinner near the harbor",
      location: "Molo San Nicola, Bari, Puglia, Italy",
      budget: 90
    },
    {
      id: createId(),
      day: 2,
      time: "09:30",
      title: "Trulli morning in Alberobello",
      location: "Rione Monti, Alberobello, Puglia, Italy",
      budget: 70
    },
    {
      id: createId(),
      day: 3,
      time: "12:00",
      title: "Lunch and sea caves in Polignano a Mare",
      location: "Lama Monachile, Polignano a Mare, Puglia, Italy",
      budget: 95
    },
    {
      id: createId(),
      day: 4,
      time: "11:00",
      title: "Ostuni white city afternoon",
      location: "Centro Storico, Ostuni, Puglia, Italy",
      budget: 120
    },
    {
      id: createId(),
      day: 5,
      time: "10:00",
      title: "Otranto swim stop",
      location: "Baia dei Turchi, Otranto, Puglia, Italy",
      budget: 35
    },
    {
      id: createId(),
      day: 6,
      time: "18:30",
      title: "Lecce baroque walk and dinner",
      location: "Piazza del Duomo, Lecce, Puglia, Italy",
      budget: 140
    }
  ]
};

const state = loadState();

const tripName = document.querySelector("#tripName");
const startDate = document.querySelector("#startDate");
const travelers = document.querySelector("#travelers");
const shareTripBtn = document.querySelector("#shareTripBtn");
const shareStatus = document.querySelector("#shareStatus");
const addStopBtn = document.querySelector("#addStopBtn");
const stopCount = document.querySelector("#stopCount");
const nightCount = document.querySelector("#nightCount");
const selectedDay = document.querySelector("#selectedDay");
const budgetTotal = document.querySelector("#budgetTotal");
const dayFilter = document.querySelector("#dayFilter");
const timeline = document.querySelector("#timeline");
const noteTemplate = document.querySelector("#noteTemplate");
const itineraryTitle = document.querySelector("#itineraryTitle");
const googleMap = document.querySelector("#googleMap");
const mapTitle = document.querySelector("#mapTitle");
const openGoogleMaps = document.querySelector("#openGoogleMaps");
const selectedTitle = document.querySelector("#selectedTitle");
const selectedWhen = document.querySelector("#selectedWhen");
const selectedWhere = document.querySelector("#selectedWhere");
const selectedPlan = document.querySelector("#selectedPlan");

initialize();

function initialize() {
  hydrateFromUrl();

  if (!state.selectedStopId || !state.stops.some((stop) => stop.id === state.selectedStopId)) {
    state.selectedStopId = sortStops(state.stops)[0]?.id || "";
  }

  tripName.value = state.tripName;
  startDate.value = state.startDate;
  travelers.value = state.travelers;

  tripName.addEventListener("input", (event) => {
    state.tripName = event.target.value;
    persistState();
    renderSummary();
  });

  startDate.addEventListener("input", (event) => {
    state.startDate = event.target.value;
    persistAndRender();
  });

  travelers.addEventListener("input", (event) => {
    state.travelers = Number(event.target.value) || 1;
    persistState();
  });

  dayFilter.addEventListener("change", (event) => {
    state.filters.day = event.target.value;
    persistAndRender();
  });

  shareTripBtn.addEventListener("click", shareTrip);

  addStopBtn.addEventListener("click", () => {
    const stop = createNote(getNextDay());
    state.stops.push(stop);
    state.selectedStopId = stop.id;
    state.filters.day = String(stop.day);
    persistAndRender();
  });

  render();
}

function hydrateFromUrl() {
  const hash = window.location.hash;

  if (!hash.startsWith("#trip=")) {
    return;
  }

  try {
    const decoded = JSON.parse(decodeShareData(hash.slice(6)));
    const sharedState = {
      tripName: typeof decoded.tripName === "string" ? decoded.tripName : state.tripName,
      startDate: typeof decoded.startDate === "string" ? decoded.startDate : state.startDate,
      travelers: Number(decoded.travelers) || state.travelers,
      selectedStopId: typeof decoded.selectedStopId === "string" ? decoded.selectedStopId : "",
      filters: {
        day: decoded.filters?.day || "all"
      },
      stops: Array.isArray(decoded.stops) ? hydrateStops(decoded.stops) : state.stops
    };

    Object.assign(state, sharedState);
    persistState();
    shareStatus.textContent = "Trip loaded from shared link.";
  } catch {
    shareStatus.textContent = "This shared trip link could not be opened.";
  }
}

function loadState() {
  const params = new URLSearchParams(window.location.search);

  if (params.has("reset")) {
    localStorage.removeItem(storageKey);
    params.delete("reset");

    const cleanUrl = new URL(window.location.href);
    cleanUrl.search = params.toString();
    window.history.replaceState(null, "", cleanUrl.toString());

    return structuredClone(defaultState);
  }

  const saved = localStorage.getItem(storageKey);

  if (!saved) {
    return structuredClone(defaultState);
  }

  try {
    const parsed = JSON.parse(saved);
    return {
      tripName: typeof parsed.tripName === "string" ? parsed.tripName : defaultState.tripName,
      startDate: typeof parsed.startDate === "string" ? parsed.startDate : defaultState.startDate,
      travelers: Number(parsed.travelers) || defaultState.travelers,
      selectedStopId: typeof parsed.selectedStopId === "string" ? parsed.selectedStopId : "",
      filters: {
        day: parsed.filters?.day || "all"
      },
      stops: Array.isArray(parsed.stops) ? hydrateStops(parsed.stops) : structuredClone(defaultState.stops)
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function hydrateStops(stops) {
  return stops.map((stop) => ({
    id: stop.id || createId(),
    day: clampNumber(stop.day, 1, 30, 1),
    time: typeof stop.time === "string" ? stop.time : "",
    title: typeof stop.title === "string" ? stop.title : "Untitled note",
    location: typeof stop.location === "string" ? stop.location : "Puglia, Italy",
    budget: Math.max(0, Number(stop.budget) || 0)
  }));
}

function persistState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function persistAndRender() {
  persistState();
  render();
}

function render() {
  renderSummary();
  renderDayFilter();
  renderTimeline();
  renderMap();
}

function renderSummary() {
  const days = getDays();
  const budget = state.stops.reduce((total, stop) => total + (Number(stop.budget) || 0), 0);
  const selectedStop = getSelectedStop();

  itineraryTitle.textContent = state.tripName || "Classic timeline";
  stopCount.textContent = state.stops.length;
  nightCount.textContent = Math.max(0, days.length - 1);
  selectedDay.textContent = selectedStop ? `Day ${selectedStop.day}` : "-";
  budgetTotal.textContent = formatMoney(budget);
}

function renderDayFilter() {
  const days = getDays();
  const currentValue = state.filters.day;

  dayFilter.innerHTML = "";
  dayFilter.append(new Option("All days", "all"));

  days.forEach((day) => {
    dayFilter.append(new Option(`Day ${day}${formatShortDate(day)}`, String(day)));
  });

  dayFilter.value = [...dayFilter.options].some((option) => option.value === currentValue) ? currentValue : "all";
  state.filters.day = dayFilter.value;
}

function renderTimeline() {
  const days = getVisibleDays();
  timeline.innerHTML = "";

  if (days.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = "<strong>No daily plans yet.</strong><p>Add a day to start adding itinerary notes.</p>";
    timeline.append(empty);
    return;
  }

  days.forEach((day) => {
    const dayPlan = document.createElement("section");
    dayPlan.className = "day-plan";

    const header = document.createElement("div");
    header.className = "day-plan-header";

    const titleBlock = document.createElement("div");
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = formatLongDate(day) || "Daily plan";

    const title = document.createElement("h3");
    title.textContent = `Day ${day}`;

    const addNoteButton = document.createElement("button");
    addNoteButton.className = "ghost-btn";
    addNoteButton.type = "button";
    addNoteButton.textContent = "Add note";
    addNoteButton.addEventListener("click", () => {
      const note = createNote(day);
      state.stops.push(note);
      state.selectedStopId = note.id;
      persistAndRender();
    });

    titleBlock.append(eyebrow, title);
    header.append(titleBlock, addNoteButton);
    dayPlan.append(header);

    const notes = sortStops(state.stops.filter((stop) => stop.day === day));
    const notesList = document.createElement("div");
    notesList.className = "notes-list";

    notes.forEach((stop) => {
      notesList.append(renderNote(stop));
    });

    dayPlan.append(notesList);
    timeline.append(dayPlan);
  });
}

function renderNote(stop) {
  const node = noteTemplate.content.firstElementChild.cloneNode(true);
  node.classList.toggle("is-selected", stop.id === state.selectedStopId);

  const selectButton = node.querySelector(".stop-select");
  selectButton.addEventListener("click", () => {
    state.selectedStopId = stop.id;
    persistAndRender();
  });

  node.querySelector(".stop-day").textContent = formatTimeBadge(stop.time);
  node.querySelector(".stop-title").textContent = stop.title || "Untitled note";
  node.querySelector(".stop-meta").textContent = stop.location || "Puglia, Italy";
  node.querySelector(".stop-price").textContent = formatMoney(stop.budget);

  bindNoteEditor(node, stop);
  return node;
}

function bindNoteEditor(node, stop) {
  const form = node.querySelector(".stop-editor");
  const titleInput = node.querySelector(".title-input");
  const locationInput = node.querySelector(".location-input");
  const timeInput = node.querySelector(".time-input");
  const budgetInput = node.querySelector(".budget-input");

  titleInput.value = stop.title;
  locationInput.value = stop.location;
  timeInput.value = stop.time;
  budgetInput.value = stop.budget;

  form.addEventListener("submit", (event) => event.preventDefault());
  titleInput.addEventListener("input", (event) => updateStop(stop, "title", event.target.value, false));
  locationInput.addEventListener("input", (event) => updateStop(stop, "location", event.target.value, false));
  titleInput.addEventListener("change", renderMap);
  locationInput.addEventListener("change", renderMap);
  timeInput.addEventListener("change", (event) => updateStop(stop, "time", event.target.value));
  budgetInput.addEventListener("change", (event) => updateStop(stop, "budget", Math.max(0, Number(event.target.value) || 0)));

  node.querySelector(".duplicate-btn").addEventListener("click", () => {
    const copy = {
      ...structuredClone(stop),
      id: createId(),
      title: `${stop.title} copy`
    };
    state.stops.push(copy);
    state.selectedStopId = copy.id;
    persistAndRender();
  });

  node.querySelector(".delete-btn").addEventListener("click", () => {
    state.stops = state.stops.filter((entry) => entry.id !== stop.id);
    if (state.selectedStopId === stop.id) {
      state.selectedStopId = sortStops(state.stops)[0]?.id || "";
    }
    persistAndRender();
  });
}

function updateStop(stop, key, value, shouldRender = true) {
  stop[key] = value;
  state.selectedStopId = stop.id;
  persistState();

  if (shouldRender) {
    render();
    return;
  }

  renderSummary();
  renderSelectedStop();
}

function renderMap() {
  const selectedStop = getSelectedStop();
  const sorted = sortStops(state.stops);
  const selectedQuery = selectedStop?.location || selectedStop?.title || "Puglia Italy";
  const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(selectedQuery)}&output=embed`;
  const routeUrl = sorted.length
    ? `https://www.google.com/maps/dir/${sorted.map((stop) => encodeURIComponent(stop.location || stop.title)).join("/")}`
    : "https://www.google.com/maps/place/Puglia,+Italy";

  googleMap.src = embedUrl;
  openGoogleMaps.href = routeUrl;
  mapTitle.textContent = selectedStop ? selectedStop.title : "Puglia route";
  renderSelectedStop();
}

function renderSelectedStop() {
  const stop = getSelectedStop();

  if (!stop) {
    selectedTitle.textContent = "Choose a note";
    selectedWhen.textContent = "-";
    selectedWhere.textContent = "-";
    selectedPlan.textContent = "-";
    return;
  }

  selectedTitle.textContent = stop.title || "Untitled note";
  selectedWhen.textContent = `Day ${stop.day}${formatDateSuffix(stop.day)} at ${formatTime(stop.time)}`;
  selectedWhere.textContent = stop.location || "Puglia, Italy";
  selectedPlan.textContent = formatMoney(stop.budget);
}

async function shareTrip() {
  const shareUrl = createShareUrl();
  const shareData = {
    title: state.tripName || "Puglia itinerary",
    text: "Open this Puglia itinerary.",
    url: shareUrl
  };

  try {
    if (navigator.share && window.location.protocol.startsWith("http")) {
      await navigator.share(shareData);
      shareStatus.textContent = "Trip link shared.";
      return;
    }

    await navigator.clipboard.writeText(shareUrl);
    shareStatus.textContent = "Trip link copied.";
  } catch {
    shareStatus.textContent = "Copy this page URL after the trip data appears in the address bar.";
    window.history.replaceState(null, "", shareUrl);
  }
}

function createShareUrl() {
  const url = new URL(window.location.href);
  url.hash = `trip=${encodeShareData(JSON.stringify(state))}`;
  return url.toString();
}

function encodeShareData(value) {
  return btoa(encodeURIComponent(value));
}

function decodeShareData(value) {
  return decodeURIComponent(atob(value));
}

function getSelectedStop() {
  return state.stops.find((stop) => stop.id === state.selectedStopId) || sortStops(state.stops)[0] || null;
}

function getDays() {
  return [...new Set(state.stops.map((stop) => stop.day))].sort((a, b) => a - b);
}

function getVisibleDays() {
  const days = getDays();

  if (state.filters.day === "all") {
    return days;
  }

  return days.filter((day) => String(day) === state.filters.day);
}

function getNextDay() {
  const days = getDays();
  return days.length ? Math.max(...days) + 1 : 1;
}

function sortStops(stops) {
  return [...stops].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time) || a.title.localeCompare(b.title));
}

function createNote(day) {
  return {
    id: createId(),
    day,
    time: "09:00",
    title: "New itinerary note",
    location: "Puglia, Italy",
    budget: 0
  };
}

function clampNumber(value, min, max, fallback) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, Math.round(parsed)));
}

function formatMoney(value) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function formatTime(value) {
  if (!value) {
    return "Any time";
  }

  const [hour, minute] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute || 0, 0, 0);

  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function formatTimeBadge(value) {
  if (!value) {
    return "Any";
  }

  return value;
}

function formatShortDate(day) {
  const date = getDateForDay(day);
  if (!date) {
    return "";
  }

  return ` - ${new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date)}`;
}

function formatLongDate(day) {
  const date = getDateForDay(day);
  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(date);
}

function formatDateSuffix(day) {
  const date = formatLongDate(day);
  return date ? ` - ${date}` : "";
}

function getDateForDay(day) {
  if (!state.startDate) {
    return null;
  }

  const date = new Date(`${state.startDate}T00:00:00`);
  date.setDate(date.getDate() + Number(day) - 1);
  return date;
}

function createId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
