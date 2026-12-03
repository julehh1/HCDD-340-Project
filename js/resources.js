// --------------------------NEARBY PLACE ELEMENTS AND FILTER STATE--------------------------
const nearbySearch = document.querySelector("#nearbySearch");
const nearbyCategoryFilters = Array.from(document.querySelectorAll("[data-nearby-category]"));
const nearbyFilterToggle = document.querySelector("#nearbyFilterToggle");
const nearbyCategoryFilterList = document.querySelector("#nearbyCategoryFilters");
const nearbyPlaces = Array.from(document.querySelectorAll(".nearby-place"));
const nearbyResultCount = document.querySelector("#nearbyResultCount");
const nearbyEmpty = document.querySelector("#nearbyEmpty");
let activeNearbyCategory = "all";




//-------------------------- APPLY SEARCH AND CATEGORY FILTERS--------------------------
function updateNearbyPlaces() {
    const searchText = nearbySearch.value.trim().toLowerCase();
    let visibleCount = 0;

    nearbyPlaces.forEach((place) => {
        const matchesSearch = place.textContent.toLowerCase().includes(searchText);
        const matchesCategory =
            activeNearbyCategory === "all" || place.dataset.category === activeNearbyCategory;
        const isVisible = matchesSearch && matchesCategory;

        place.hidden = !isVisible;
        if (isVisible) {
            visibleCount += 1;
        }
    });

    nearbyEmpty.hidden = visibleCount > 0;
    const placeWord = visibleCount === 1 ? "place" : "places";
    nearbyResultCount.textContent = `${visibleCount} ${placeWord} within a 20-minute walk`;
}




//-------------------------- CONNECT SEARCH AND FILTER-PANEL CONTROLS--------------------------
nearbySearch.addEventListener("input", updateNearbyPlaces);
nearbyFilterToggle.addEventListener("click", () => {
    const isExpanded = nearbyFilterToggle.getAttribute("aria-expanded") === "true";
    nearbyFilterToggle.setAttribute("aria-expanded", String(!isExpanded));
    nearbyCategoryFilterList.hidden = isExpanded;
});



// --------------------------SELECT A CATEGORY AND REFRESH RESULTS--------------------------
nearbyCategoryFilters.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
        activeNearbyCategory = filterButton.dataset.nearbyCategory;

        nearbyCategoryFilters.forEach((button) => {
            const isActive = button === filterButton;
            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        updateNearbyPlaces();
    });
});
updateNearbyPlaces();
