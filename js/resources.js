const nearbySearch = document.querySelector("#nearbySearch");
const nearbyCategory = document.querySelector("#nearbyCategory");
const nearbyPlaces = Array.from(document.querySelectorAll(".nearby-place"));
const nearbyResultCount = document.querySelector("#nearbyResultCount");
const nearbyEmpty = document.querySelector("#nearbyEmpty");

function updateNearbyPlaces() {
    const searchText = nearbySearch.value.trim().toLowerCase();
    const selectedCategory = nearbyCategory.value;
    let visibleCount = 0;

    nearbyPlaces.forEach((place) => {
        const matchesSearch = place.textContent.toLowerCase().includes(searchText);
        const matchesCategory =
            selectedCategory === "all" || place.dataset.category === selectedCategory;
        const isVisible = matchesSearch && matchesCategory;

        place.hidden = !isVisible;
        if (isVisible) {
            visibleCount += 1;
        }
    });

    nearbyEmpty.hidden = visibleCount > 0;
    const placeWord = visibleCount === 1 ? "place" : "places";
    nearbyResultCount.textContent = `${visibleCount} sample ${placeWord} near Ortisei`;
}

nearbySearch.addEventListener("input", updateNearbyPlaces);
nearbyCategory.addEventListener("change", updateNearbyPlaces);
updateNearbyPlaces();

const resourceSearch = document.querySelector("#resourceSearch");
const resourceFilters = Array.from(document.querySelectorAll("[data-resource-filter]"));
const resourceCards = Array.from(document.querySelectorAll(".resource-card"));
const resourceStatus = document.querySelector("#resourceStatus");
const resourceEmpty = document.querySelector("#resourceEmpty");
let activeResourceFilter = "all";

function updateResources() {
    const searchText = resourceSearch.value.trim().toLowerCase();
    let visibleCount = 0;

    resourceCards.forEach((card) => {
        const matchesFilter =
            activeResourceFilter === "all" || card.dataset.category === activeResourceFilter;
        const matchesSearch = card.textContent.toLowerCase().includes(searchText);
        const isVisible = matchesFilter && matchesSearch;

        card.hidden = !isVisible;
        if (isVisible) {
            visibleCount += 1;
        }
    });

    resourceEmpty.hidden = visibleCount > 0;
    const resourceWord = visibleCount === 1 ? "resource" : "resources";
    resourceStatus.textContent = `${visibleCount} ${resourceWord} shown.`;
}

resourceSearch.addEventListener("input", updateResources);

resourceFilters.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
        activeResourceFilter = filterButton.dataset.resourceFilter;

        resourceFilters.forEach((button) => {
            const isActive = button === filterButton;
            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        updateResources();
    });
});

updateResources();
