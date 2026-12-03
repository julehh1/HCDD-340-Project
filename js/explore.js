//-------------------------- DESTINATION STORAGE AND RECOMMENDATION DATA--------------------------
const exploreStorageKey = "via-liked-destinations-v1";

const bookedTrips = [
    { status: "booked", name: "Dolomites, trail by trail", destination: "Ortisei, Italy" }
];



const bookedRecommendations = [
    {
        id: "lake-como",
        name: "Lake Como",
        region: "Northern Italy",
        description: "Lakeside villages, mountain views, and a slower Italian escape.",
        image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=900&q=80",
        alt: "Colorful buildings along an Italian lakeside"
    },
    {
        id: "innsbruck",
        name: "Innsbruck",
        region: "Austria",
        description: "Trade one set of Alpine peaks for another in this lively mountain town.",
        image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80",
        alt: "Snow-capped Alpine peaks"
    },
    {
        id: "verona",
        name: "Verona",
        region: "Northern Italy",
        description: "Add a few days of Roman history, piazzas, and long dinners.",
        image: "https://images.unsplash.com/photo-1514890547357-a9ee288728e0?auto=format&fit=crop&w=900&q=80",
        alt: "Historic European city at sunset"
    }
];



const recommendedDestinations = [
    {
        id: "kyoto",
        name: "Kyoto",
        region: "Japan",
        description: "Temple paths, quiet gardens, and neighborhood noodle shops.",
        image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80",
        alt: "Traditional street in Kyoto"
    },
    {
        id: "marrakech",
        name: "Marrakech",
        region: "Morocco",
        description: "A colorful maze of markets, courtyards, and rooftop sunsets.",
        image: "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=900&q=80",
        alt: "Warm-toned architecture in Marrakech"
    },
    {
        id: "lisbon",
        name: "Lisbon",
        region: "Portugal",
        description: "Ride the hills between tiled streets, viewpoints, and the coast.",
        image: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=900&q=80",
        alt: "Colorful buildings on a Lisbon hillside"
    },
    {
        id: "bali",
        name: "Bali",
        region: "Indonesia",
        description: "Find a balance of lush landscapes, surf breaks, and island calm.",
        image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
        alt: "Tropical temple and greenery in Bali"
    },
    {
        id: "patagonia",
        name: "Patagonia",
        region: "Argentina & Chile",
        description: "Go big on wide-open trails and dramatic mountain country.",
        image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
        alt: "Rugged mountain peaks under a clear sky"
    },
    {
        id: "cape-town",
        name: "Cape Town",
        region: "South Africa",
        description: "Pair ocean drives and city food stops with a climb up Table Mountain.",
        image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=900&q=80",
        alt: "Table Mountain overlooking Cape Town"
    }
];



const tripActivityRecommendations = [
    {
        id: "sunrise-seceda",
        name: "Sunrise at Seceda",
        region: "Seceda · Val Gardena",
        description: "Take the first cable car up for a quieter start on the ridgeline.",
        image: "../images/dolomites.png",
        alt: "Mountain ridgeline above the Dolomites"
    },
    {
        id: "braies-loop",
        name: "Lago di Braies loop",
        region: "Lago di Braies · 5.1 km",
        description: "Walk the lakeside trail early for a peaceful day by the water.",
        image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
        alt: "Alpine lake surrounded by mountain peaks"
    }
];

const allDestinations = bookedRecommendations.concat(recommendedDestinations, tripActivityRecommendations);
const likedDestinationGrid = document.querySelector("#likedDestinationGrid");
const likedEmpty = document.querySelector("#likedEmpty");
const bookedSection = document.querySelector("#bookedRecommendations");




// --------------------------LOAD SAVED LIKES--------------------------
function readLikedDestinationIds() {
    try {
        const saved = window.localStorage.getItem(exploreStorageKey);
        if (!saved) {
            return [];
        }

        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) {
            throw new TypeError("Saved liked destinations must be an array.");
        }

        return parsed.filter((id) =>
            typeof id === "string" && allDestinations.some((destination) => destination.id === id)
        );
    } catch (error) {
        console.error("Unable to load liked destinations.", error);
        return [];
    }
}

let likedDestinationIds = readLikedDestinationIds();




// --------------------------BUILD AND DISPLAY DESTINATION CARDS--------------------------
function createDestinationCard(destination) {
    const card = document.createElement("article");
    card.className = "destination-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "destination-image-wrap";

    const image = document.createElement("img");
    image.className = "destination-image";
    image.src = destination.image;
    image.alt = destination.alt;
    image.loading = "lazy";

    const likeButton = document.createElement("button");
    const isLiked = likedDestinationIds.includes(destination.id);
    likeButton.className = "destination-like";
    likeButton.type = "button";
    likeButton.dataset.destinationId = destination.id;
    likeButton.setAttribute("aria-pressed", String(isLiked));
    likeButton.setAttribute("aria-label", `${isLiked ? "Unlike" : "Like"} ${destination.name}`);
    likeButton.textContent = isLiked ? "♥" : "♡";

    const details = document.createElement("div");
    details.className = "destination-details";

    const region = document.createElement("p");
    region.className = "destination-region";
    region.textContent = destination.region;

    const name = document.createElement("h3");
    name.textContent = destination.name;

    const description = document.createElement("p");
    description.textContent = destination.description;

    imageWrap.append(image, likeButton);
    details.append(region, name, description);
    card.append(imageWrap, details);
    return card;
}

function renderDestinations(container, destinations) {
    container.replaceChildren(...destinations.map(createDestinationCard));
}




// --------------------------UPDATE THE BOOKED-TRIP RECOMMENDATION INTRO--------------------------
const bookedTripsForRecommendations = bookedTrips.filter((trip) => trip.status === "booked");
bookedSection.hidden = bookedTripsForRecommendations.length === 0;
if (bookedTripsForRecommendations.length > 0) {
    const tripNames = bookedTripsForRecommendations.map((trip) => trip.name).join(", ");
    document.querySelector("#bookedDescription").textContent =
        `Inspired by ${tripNames} in ${bookedTripsForRecommendations.map((trip) => trip.destination).join(", ")}.`;
}



// --------------------------RENDER FEEDS AND HANDLE LIKES--------------------------
function renderExploreFeed() {
    renderDestinations(document.querySelector("#bookedDestinationGrid"), bookedRecommendations);
    renderDestinations(document.querySelector("#recommendedDestinationGrid"), recommendedDestinations);

    const likedDestinations = allDestinations.filter((destination) =>
        likedDestinationIds.includes(destination.id)
    );
    renderDestinations(likedDestinationGrid, likedDestinations);
    likedEmpty.hidden = likedDestinations.length > 0;
}

document.querySelector(".explore-page").addEventListener("click", (event) => {
    const button = event.target.closest("[data-destination-id]");
    if (!button) {
        return;
    }

    const destinationId = button.dataset.destinationId;
    likedDestinationIds = likedDestinationIds.includes(destinationId)
        ? likedDestinationIds.filter((id) => id !== destinationId)
        : likedDestinationIds.concat(destinationId);

    try {
        window.localStorage.setItem(exploreStorageKey, JSON.stringify(likedDestinationIds));
    } catch (error) {
        console.error("Unable to save liked destinations.", error);
    }

    renderExploreFeed();
});



// --------------------------INITIALIZE THE EXPLORE FEED--------------------------
renderExploreFeed();
