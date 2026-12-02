const filterButtons = document.querySelectorAll("[data-trip-filter]");
const tripCards = document.querySelectorAll("[data-trip-status]");
const emptyState = document.querySelector("#tripOverviewEmpty");
const listHeading = document.querySelector("#tripListHeading");

const cardHasStatus = (card, status) =>
    card.dataset.tripStatus.split(/\s+/).includes(status);

document.querySelectorAll("[data-trip-count]").forEach((counter) => {
    const status = counter.dataset.tripCount;
    const count = status === "all"
        ? tripCards.length
        : [...tripCards].filter((card) => cardHasStatus(card, status)).length;
    counter.textContent = String(count);
});

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const filter = button.dataset.tripFilter;
        let visibleTrips = 0;

        filterButtons.forEach((filterButton) => {
            filterButton.setAttribute("aria-pressed", String(filterButton === button));
        });

        tripCards.forEach((card) => {
            const isVisible = filter === "all" || cardHasStatus(card, filter);
            card.hidden = !isVisible;
            if (isVisible) {
                visibleTrips += 1;
            }
        });

        listHeading.textContent = filter === "all"
            ? "All trips"
            : `${filter[0].toUpperCase()}${filter.slice(1)} trips`;
        emptyState.hidden = visibleTrips > 0;
    });
});
