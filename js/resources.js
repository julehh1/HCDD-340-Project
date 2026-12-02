const resourceSearch = document.querySelector("#resourceSearch");
const resourceFilters = [...document.querySelectorAll("[data-resource-filter]")];
const resourceCards = [...document.querySelectorAll(".resource-card")];
const resourceStatus = document.querySelector("#resourceStatus");
const resourceEmpty = document.querySelector("#resourceEmpty");
let activeResourceFilter = "all";

const updateResources = () => {
    const query = resourceSearch.value.trim().toLowerCase();
    let visibleCount = 0;

    resourceCards.forEach((card) => {
        const matchesFilter = activeResourceFilter === "all" ||
            card.dataset.category === activeResourceFilter;
        const matchesSearch = card.textContent.toLowerCase().includes(query);
        const isVisible = matchesFilter && matchesSearch;

        card.hidden = !isVisible;
        if (isVisible) {
            visibleCount += 1;
        }
    });

    resourceEmpty.hidden = visibleCount > 0;
    resourceStatus.textContent = `${visibleCount} ${visibleCount === 1 ? "resource" : "resources"} shown.`;
};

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

const nearbySearch = document.querySelector("#nearbySearch");
const nearbyFilters = [...document.querySelectorAll("[data-nearby-filter]")];
const nearbyPlaces = [...document.querySelectorAll(".nearby-place")];
const mapMarkers = [...document.querySelectorAll("[data-map-place]")];
const nearbyResultCount = document.querySelector("#nearbyResultCount");
const nearbyEmpty = document.querySelector("#nearbyEmpty");
const nearbyStatus = document.querySelector("#nearbyStatus");
const nearbyFilterToggle = document.querySelector("#nearbyFilterToggle");
const nearbyFilterPanel = document.querySelector("#nearbyFilterPanel");
const nearbyFilterChecks = [
    document.querySelector("#nearbyOpenNow"),
    document.querySelector("#nearbyAccessible")
];
const nearbyMap = document.querySelector("#nearbyMap");
const selectedNearbyPlace = document.querySelector("#selectedNearbyPlace");
let activeNearbyFilter = "all";
let selectedNearbyPlaceId = "pharmacy";

const selectNearbyPlace = (placeId) => {
    const selectedPlace = nearbyPlaces.find((place) =>
        place.dataset.placeId === placeId && !place.hidden
    );

    if (!selectedPlace) {
        return;
    }

    selectedNearbyPlaceId = placeId;
    nearbyPlaces.forEach((place) => {
        const isSelected = place === selectedPlace;
        place.classList.toggle("is-selected", isSelected);
        place.querySelector(".nearby-place-select").setAttribute("aria-pressed", String(isSelected));
    });

    mapMarkers.forEach((marker) => {
        marker.classList.toggle("is-selected", marker.dataset.placeSelect === placeId);
    });

    const name = selectedPlace.querySelector(".nearby-place-name").textContent;
    const category = selectedPlace.querySelector(".nearby-place-category").textContent;
    const distanceParts = selectedPlace.dataset.distance.split("·").map((part) => part.trim());
    const openingStatus = selectedPlace.dataset.open === "true" ? "Open now" : "Closed now";

    document.querySelector("#selectedPlaceName").textContent = name;
    document.querySelector("#selectedPlaceCategory").textContent = category;
    document.querySelector("#selectedPlaceDetails").textContent = `${openingStatus} · ${distanceParts[0]} away`;
    document.querySelector("#nearbyDirectionsText").textContent = `Directions · ${distanceParts[1]}`;
    document.querySelector("#nearbyDirectionsLink").href =
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} Ortisei Italy`)}`;
    selectedNearbyPlace.hidden = false;
};

const updateNearbyPlaces = () => {
    const query = nearbySearch.value.trim().toLowerCase();
    const openNowOnly = document.querySelector("#nearbyOpenNow").checked;
    const accessibleOnly = document.querySelector("#nearbyAccessible").checked;
    let visibleCount = 0;

    nearbyPlaces.forEach((place) => {
        const matchesCategory = activeNearbyFilter === "all" ||
            place.dataset.category === activeNearbyFilter;
        const matchesSearch = place.textContent.toLowerCase().includes(query);
        const matchesOpenNow = !openNowOnly || place.dataset.open === "true";
        const matchesAccessibility = !accessibleOnly || place.dataset.accessible === "true";
        const isVisible = matchesCategory && matchesSearch && matchesOpenNow && matchesAccessibility;

        place.hidden = !isVisible;
        if (isVisible) {
            visibleCount += 1;
        }
    });

    mapMarkers.forEach((marker) => {
        const matchingPlace = nearbyPlaces.find((place) =>
            place.dataset.placeId === marker.dataset.placeSelect
        );
        marker.hidden = !matchingPlace || matchingPlace.hidden;
    });

    nearbyResultCount.textContent =
        `${visibleCount} ${visibleCount === 1 ? "place" : "places"} within a 10-minute walk`;
    nearbyEmpty.hidden = visibleCount > 0;

    const selectedPlaceIsVisible = nearbyPlaces.some((place) =>
        place.dataset.placeId === selectedNearbyPlaceId && !place.hidden
    );
    if (!visibleCount) {
        selectedNearbyPlace.hidden = true;
    } else if (!selectedPlaceIsVisible) {
        const firstVisiblePlace = nearbyPlaces.find((place) => !place.hidden);
        selectNearbyPlace(firstVisiblePlace.dataset.placeId);
    }

    nearbyStatus.textContent = `${visibleCount} sample ${visibleCount === 1 ? "place" : "places"} near Ortisei`;
};

const resetNearbyFilters = () => {
    nearbySearch.value = "";
    nearbyFilterChecks.forEach((checkbox) => {
        checkbox.checked = false;
    });
    nearbyFilters[0].click();
};

nearbySearch.addEventListener("input", updateNearbyPlaces);

nearbyFilters.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
        activeNearbyFilter = filterButton.dataset.nearbyFilter;
        nearbyFilters.forEach((button) => {
            const isActive = button === filterButton;
            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });
        updateNearbyPlaces();
    });
});

document.querySelectorAll("[data-place-select]").forEach((button) => {
    button.addEventListener("click", () => {
        selectNearbyPlace(button.dataset.placeSelect);
    });
});

nearbyFilterToggle.addEventListener("click", () => {
    const isExpanded = nearbyFilterToggle.getAttribute("aria-expanded") === "true";
    nearbyFilterToggle.setAttribute("aria-expanded", String(!isExpanded));
    nearbyFilterPanel.hidden = isExpanded;
});

nearbyFilterChecks.forEach((checkbox) => {
    checkbox.addEventListener("change", updateNearbyPlaces);
});

document.querySelector("#useTripLocation").addEventListener("click", () => {
    resetNearbyFilters();
    nearbyStatus.textContent = "Showing sample resources near your trip in Ortisei.";
    selectNearbyPlace("pharmacy");
});

document.querySelector("#searchMapArea").addEventListener("click", () => {
    resetNearbyFilters();
    nearbyStatus.textContent = "Showing all sample resources near Ortisei.";
});

document.querySelectorAll("[data-map-style]").forEach((button) => {
    button.addEventListener("click", () => {
        const isSatellite = button.dataset.mapStyle === "satellite";
        nearbyMap.classList.toggle("is-satellite", isSatellite);
        document.querySelectorAll("[data-map-style]").forEach((styleButton) => {
            const isActive = styleButton === button;
            styleButton.classList.toggle("is-active", isActive);
            styleButton.setAttribute("aria-pressed", String(isActive));
        });
    });
});

document.querySelectorAll("[data-zoom-change]").forEach((button) => {
    button.addEventListener("click", () => {
        const currentZoom = Number(nearbyMap.dataset.zoom);
        const zoomChange = Number(button.dataset.zoomChange);
        nearbyMap.dataset.zoom = String(Math.max(1, Math.min(3, currentZoom + zoomChange)));
    });
});

updateNearbyPlaces();
