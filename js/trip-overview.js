// --------------------------PAGE ELEMENTS--------------------------
const STORAGE_KEY = "via_trips";
const filterButtons = document.querySelectorAll("[data-trip-filter]");
const list = document.querySelector("#tripOverviewList");
const emptyState = document.querySelector("#tripOverviewEmpty");
const listHeading = document.querySelector("#tripListHeading");
const counters = document.querySelectorAll("[data-trip-count]");

let trips = [];
try {
    trips = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(trips)) {
        trips = [];
    }
} catch {
    trips = [];
}

const escapeHtml = (text) =>
    String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

const cardHasStatus = (card, status) =>
    card.dataset.tripStatus.split(/\s+/).indexOf(status) !== -1;

const allCards = () => document.querySelectorAll("[data-trip-status]");

// --------------------------UPDATE TRIP SUMMARY COUNTS--------------------------
const updateCounters = () => {
    const cards = allCards();
    for (let i = 0; i < counters.length; i += 1) {
        const counter = counters[i];
        const status = counter.dataset.tripCount;
        let count = 0;

        if (status === "all") {
            count = cards.length;
        } else {
            for (let j = 0; j < cards.length; j += 1) {
                if (cardHasStatus(cards[j], status)) {
                    count += 1;
                }
            }
        }

        counter.textContent = String(count);
    }
};


// --------------------------RENDER TRIP CARDS FROM STORAGE--------------------------
const createTripCard = (trip) => {
    const card = document.createElement("a");
    card.className = "trip-overview-card";
    card.href = "trips.html";
    card.dataset.tripStatus = trip.status || "planning";

    const dateLabel = trip.dates ? escapeHtml(trip.dates) : "Dates to decide";
    const travelers = trip.travelers ? `${escapeHtml(trip.travelers)} travelers` : "Travelers TBD";

    card.innerHTML = `
        <img class="trip-overview-image" src="../images/dolomites.png" alt="Mountain landscape in the Dolomites">
        <div class="trip-overview-details">
            <div class="trip-overview-badges">
                <span class="trip-status-badge ${escapeHtml(trip.status || "planning")}">${escapeHtml((trip.status || "planning").charAt(0).toUpperCase() + (trip.status || "planning").slice(1))}</span>
            </div>
            <h2>${escapeHtml(trip.destination || "Untitled trip")}</h2>
            <p class="trip-overview-location">${escapeHtml(trip.departure || "")}</p>
            <div class="trip-overview-meta">
                <span>${dateLabel}</span>
                <span>${travelers}</span>
            </div>
            <span class="trip-overview-view">View trip <span>→</span></span>
        </div>
    `;
    return card;
};

const renderTrips = () => {
    list.replaceChildren(...trips.map(createTripCard));
    updateCounters();
    applyFilter(getActiveFilter());
};

const applyFilter = (filter) => {
    const cards = allCards();
    let visibleTrips = 0;

    for (const card of cards) {
        const isVisible = filter === "all" || cardHasStatus(card, filter);
        card.hidden = !isVisible;
        if (isVisible) {
            visibleTrips += 1;
        }
    }

    listHeading.textContent = filter === "all"
        ? "All trips"
        : `${filter[0].toUpperCase()}${filter.slice(1)} trips`;
    emptyState.hidden = visibleTrips > 0;
};

const getActiveFilter = () => {
    for (let i = 0; i < filterButtons.length; i += 1) {
        if (filterButtons[i].getAttribute("aria-pressed") === "true") {
            return filterButtons[i].dataset.tripFilter;
        }
    }
    return "all";
};

// --------------------------FILTER TRIPS AND UPDATE THE EMPTY STATE--------------------------
for (let i = 0; i < filterButtons.length; i += 1) {
    const button = filterButtons[i];
    button.addEventListener("click", () => {
        const filter = button.dataset.tripFilter;

        for (let j = 0; j < filterButtons.length; j += 1) {
            filterButtons[j].setAttribute("aria-pressed", String(filterButtons[j] === button));
        }

        applyFilter(filter);
    });
}

renderTrips();

// --------------------------TRIP PLANNING CHOOSER--------------------------
const planChoiceLayer = document.querySelector("#planChoiceLayer");
const openPlanChoiceButtons = document.querySelectorAll("[data-open-plan-choice]");

let planChoiceTrigger = null;

const closePlanChoice = () => {
    if (!planChoiceLayer || planChoiceLayer.hidden) {
        return;
    }

    planChoiceLayer.hidden = true;
    if (planChoiceTrigger) {
        planChoiceTrigger.focus({ preventScroll: true });
    }
};

openPlanChoiceButtons.forEach((button) => {
    button.addEventListener("click", () => {
        planChoiceTrigger = button;
        planChoiceLayer.hidden = false;
        planChoiceLayer.querySelector(".plan-choice-option").focus();
    });
});

planChoiceLayer.querySelectorAll("[data-close-plan-choice]").forEach((button) => {
    button.addEventListener("click", closePlanChoice);
});

planChoiceLayer.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closePlanChoice();
        return;
    }

    if (event.key === "Tab") {
        const focusable = [...planChoiceLayer.querySelectorAll('a[href], button:not([disabled]):not([tabindex="-1"])')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});
