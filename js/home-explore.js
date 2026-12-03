// --------------------------LIKED DESTINATION STORAGE--------------------------
const homeExploreStorageKey = "via-liked-destinations-v1";
const homeExploreLikeButtons = document.querySelectorAll(".home-explore-like");
let homeLikedDestinationIds = [];

try {
    const savedLikes = window.localStorage.getItem(homeExploreStorageKey);
    if (savedLikes) {
        const parsedLikes = JSON.parse(savedLikes);
        if (!Array.isArray(parsedLikes)) {
            throw new TypeError("Saved liked destinations must be an array.");
        }

        homeLikedDestinationIds = parsedLikes.filter((id) =>
            typeof id === "string" && id.length > 0
        );
    }
} catch (error) {
    console.error("Unable to load liked destinations.", error);
}



//-------------------------- UPDATE LIKE BUTTONS FROM SAVED STATE--------------------------
function updateHomeExploreLikeButtons() {
    homeExploreLikeButtons.forEach((button) => {
        const isLiked = homeLikedDestinationIds.includes(button.dataset.destinationId);
        const destinationName = button.dataset.destinationName;
        button.setAttribute("aria-pressed", String(isLiked));
        button.setAttribute("aria-label", `${isLiked ? "Unlike" : "Like"} ${destinationName}`);
        button.textContent = isLiked ? "♥" : "♡";
    });
}



//-------------------------- TOGGLE AND SAVE DESTINATION LIKES--------------------------
document.querySelector("#homeExplore").addEventListener("click", (event) => {
    const button = event.target.closest("[data-destination-id]");
    if (!button) {
        return;
    }

    const destinationId = button.dataset.destinationId;
    homeLikedDestinationIds = homeLikedDestinationIds.includes(destinationId)
        ? homeLikedDestinationIds.filter((id) => id !== destinationId)
        : homeLikedDestinationIds.concat(destinationId);

    try {
        window.localStorage.setItem(homeExploreStorageKey, JSON.stringify(homeLikedDestinationIds));
    } catch (error) {
        console.error("Unable to save liked destinations.", error);
    }

    updateHomeExploreLikeButtons();
});




// --------------------------INITIALIZE LIKE BUTTONS--------------------------
updateHomeExploreLikeButtons();
