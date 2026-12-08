// --------------------------PAGE ELEMENTS AND STATUS MATCHING--------------------------
const filterButtons = document.querySelectorAll("[data-trip-filter]");
const tripCards = document.querySelectorAll("[data-trip-status]");
const emptyState = document.querySelector("#tripOverviewEmpty");
const listHeading = document.querySelector("#tripListHeading");

function cardHasStatus(card, status) {
    return card.dataset.tripStatus.split(/\s+/).indexOf(status) !== -1;
}

// --------------------------UPDATE TRIP SUMMARY COUNTS--------------------------
const counters = document.querySelectorAll("[data-trip-count]");
for (let i = 0; i < counters.length; i += 1) {
    const counter = counters[i];
    const status = counter.dataset.tripCount;
    let count = 0;

    if (status === "all") {
        count = tripCards.length;
    } else {
        for (let j = 0; j < tripCards.length; j += 1) {
            if (cardHasStatus(tripCards[j], status)) {
                count += 1;
            }
        }
    }

    counter.textContent = String(count);
}



// --------------------------FILTER TRIPS AND UPDATE THE EMPTY STATE--------------------------
for (let i = 0; i < filterButtons.length; i += 1) {
    const button = filterButtons[i];
    button.addEventListener("click", () => {
        const filter = button.dataset.tripFilter;
        let visibleTrips = 0;

        for (let j = 0; j < filterButtons.length; j += 1) {
            filterButtons[j].setAttribute("aria-pressed", String(filterButtons[j] === button));
        }

        for (let j = 0; j < tripCards.length; j += 1) {
            const card = tripCards[j];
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
    });
}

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
