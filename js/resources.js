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
