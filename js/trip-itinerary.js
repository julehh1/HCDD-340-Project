// --------------------------ITINERARY DATA--------------------------
const dayPlans = [
    {
        eyebrow: "DAY 1 · ARRIVAL IN ORTISEI",
        title: "Settle into the Dolomites",
        stops: "3 stops · 3.2 km on foot",
        location: "Ortisei",
        bbox: "11.638,46.55,11.706,46.602",
        latitude: 46.5753,
        longitude: 11.6717,
        suggestionTitle: "Take some time to explore Ortisei before dinner.",
        suggestionText: "Wander through the village and enjoy the mountain views.",
        recommendation: { time: "Late afternoon", title: "Explore Ortisei's old town", description: "Take a relaxed village stroll and enjoy the mountain views before dinner.", type: "activity", category: "Activity" },
        activities: [
            { time: "Arrival", title: "Arrive in Ortisei", description: "Explore the village and settle into the Dolomites", type: "activity", category: "Activity" },
            { time: "Afternoon", title: "Alpine Lodge check-in", description: "Get settled into your mountain accommodation", type: "stay", category: "Stay" },
            { time: "Evening", title: "Dinner at Tubladel", description: "Traditional South Tyrolean food · 1.5 hrs", type: "restaurant", category: "Restaurant" }
        ]
    },
    {
        eyebrow: "DAY 2 · SECEDA RIDGE",
        title: "Hike above the clouds",
        stops: "3 stops · 8.6 km hike",
        location: "Seceda",
        bbox: "11.68,46.57,11.77,46.62",
        latitude: 46.5892,
        longitude: 11.7278,
        suggestionTitle: "Start the Seceda hike early for quieter trails.",
        suggestionText: "The first cable car gives you more time to enjoy the ridge before the afternoon crowds.",
        recommendation: { time: "Midday", title: "Pack a picnic for the ridgeline", description: "Enjoy a relaxed lunch stop with a view over the surrounding peaks.", type: "activity", category: "Activity" },
        activities: [
            { time: "Morning", title: "Ride the Seceda cable car", description: "Take the lift from Ortisei up to the ridgeline", type: "activity", category: "Activity" },
            { time: "Midday", title: "Walk the Seceda ridgeline", description: "Follow the panoramic trail toward Pieralongia", type: "activity", category: "Activity" },
            { time: "Afternoon", title: "Lunch at Rifugio Firenze", description: "Refuel with mountain views before heading down", type: "restaurant", category: "Restaurant" }
        ]
    },
    {
        eyebrow: "DAY 3 · LAGO DI BRAIES",
        title: "A lake day in the mountains",
        stops: "3 stops · 5.1 km loop",
        location: "Lago di Braies",
        bbox: "12.04,46.65,12.14,46.74",
        latitude: 46.6944,
        longitude: 12.0859,
        suggestionTitle: "Arrive at Lago di Braies before mid-morning.",
        suggestionText: "An early start makes it easier to find a quiet stretch along the lakeside loop.",
        recommendation: { time: "Morning", title: "Rent a rowboat at Lago di Braies", description: "See the turquoise water from the lake and take in the surrounding peaks.", type: "activity", category: "Activity" },
        activities: [
            { time: "Morning", title: "Drive to Lago di Braies", description: "Enjoy the scenic route through Alta Pusteria", type: "activity", category: "Activity" },
            { time: "Midday", title: "Walk the lakeside loop", description: "Take the easy trail around the turquoise lake", type: "activity", category: "Activity" },
            { time: "Afternoon", title: "Lunch by the water", description: "Relax over lunch before returning to Ortisei", type: "restaurant", category: "Restaurant" }
        ]
    },
    {
        eyebrow: "DAY 4 · ALPE DI SIUSI",
        title: "Meadows and mountain huts",
        stops: "3 stops · 7.4 km walk",
        location: "Alpe di Siusi",
        bbox: "11.63,46.50,11.74,46.59",
        latitude: 46.54,
        longitude: 11.72,
        suggestionTitle: "Bring a light layer for the open plateau.",
        suggestionText: "The Alpe di Siusi is exposed to the mountain breeze, even on sunny days.",
        recommendation: { time: "Afternoon", title: "Pause at a plateau viewpoint", description: "Take a short break to enjoy the open meadow and mountain panorama.", type: "activity", category: "Activity" },
        activities: [
            { time: "Morning", title: "Take the cable car to the plateau", description: "Start the day above the forests of Val Gardena", type: "activity", category: "Activity" },
            { time: "Midday", title: "Walk the Panorama Trail", description: "A gentle route through open meadows and alpine views", type: "activity", category: "Activity" },
            { time: "Afternoon", title: "Lunch at a mountain hut", description: "Try local dishes at a family-run rifugio", type: "restaurant", category: "Restaurant" }
        ]
    },
    {
        eyebrow: "DAY 5 · GARDENA PASS",
        title: "A scenic drive through the passes",
        stops: "3 stops · 42 km scenic drive",
        location: "Passo Gardena",
        bbox: "11.75,46.51,11.85,46.59",
        latitude: 46.55,
        longitude: 11.80,
        suggestionTitle: "Pause at the pass for a short viewpoint walk.",
        suggestionText: "A little extra time at Passo Gardena gives you wide views toward the Sella group.",
        recommendation: { time: "Afternoon", title: "Stop for a snack at Rifugio Jimmy", description: "Take a break near the pass and enjoy the mountain scenery.", type: "restaurant", category: "Restaurant" },
        activities: [
            { time: "Morning", title: "Depart for Passo Gardena", description: "Take the winding road through the mountain pass", type: "activity", category: "Activity" },
            { time: "Midday", title: "Explore the Sella viewpoints", description: "Stop for photos and a relaxed walk near the pass", type: "activity", category: "Activity" },
            { time: "Evening", title: "Dinner back in Ortisei", description: "Choose a cozy spot in the village", type: "restaurant", category: "Restaurant" }
        ]
    },
    {
        eyebrow: "DAY 6 · TRE CIME",
        title: "A full day among the peaks",
        stops: "3 stops · 9.5 km hike",
        location: "Tre Cime di Lavaredo",
        bbox: "12.21,46.58,12.38,46.68",
        latitude: 46.6186,
        longitude: 12.3043,
        suggestionTitle: "Pack water and snacks for the Tre Cime loop.",
        suggestionText: "There are rifugios along the route, but carrying a little extra makes the longer walk more comfortable.",
        recommendation: { time: "Afternoon", title: "Pause at Forcella Lavaredo", description: "Take in the dramatic view of the north faces before continuing the loop.", type: "activity", category: "Activity" },
        activities: [
            { time: "Morning", title: "Set out for Tre Cime", description: "Head east for a dramatic day in the high mountains", type: "activity", category: "Activity" },
            { time: "Midday", title: "Walk the iconic loop", description: "Follow the marked trail beneath the three peaks", type: "activity", category: "Activity" },
            { time: "Afternoon", title: "Stop at Rifugio Locatelli", description: "Take a break and enjoy the classic mountain view", type: "stay", category: "Stay" }
        ]
    },
    {
        eyebrow: "DAY 7 · DEPARTURE",
        title: "One last morning in Ortisei",
        stops: "3 stops · 2.6 km on foot",
        location: "Ortisei",
        bbox: "11.638,46.55,11.706,46.602",
        latitude: 46.5753,
        longitude: 11.6717,
        suggestionTitle: "Leave time for one last coffee in the village.",
        suggestionText: "Take a relaxed final walk through Ortisei before checking out and starting your journey home.",
        recommendation: { time: "Late morning", title: "Have a final coffee in Ortisei", description: "Make time for one last relaxed stop before heading to the airport.", type: "restaurant", category: "Restaurant" },
        activities: [
            { time: "Morning", title: "Breakfast at the lodge", description: "Enjoy a slow start and pack for the journey", type: "stay", category: "Stay" },
            { time: "Late morning", title: "Walk through Ortisei", description: "Pick up a snack and enjoy one last village stroll", type: "activity", category: "Activity" },
            { time: "Departure", title: "Head to the airport", description: "Allow extra time for the scenic drive out of the valley", type: "activity", category: "Activity" }
        ]
    }
];



//-------------------------- PAGE ELEMENTS AND STATE--------------------------
const dayTabs = [...document.querySelectorAll(".day[data-day]")];
const dayPanel = document.querySelector("#dayItineraryPanel");
const itineraryList = document.querySelector("#itineraryList");
const mapFrame = document.querySelector("#itineraryMap");
const mapLink = document.querySelector("#itineraryMapLink");
const viaSuggestion = document.querySelector("#viaSuggestion");
const actionStatus = document.querySelector("#itineraryActionStatus");
const itemDialog = document.querySelector("#itineraryItemDialog");
const itemForm = document.querySelector("#itineraryItemForm");
const itemTitleInput = document.querySelector("#newItemTitle");
let selectedDayIndex = 0;




//-------------------------- STATUS MESSAGE--------------------------
const setActionStatus = (message) => {
    actionStatus.textContent = message;
};



// --------------------------BUILD AN ACTIVITY ROW--------------------------
const createItineraryRow = (activity, dayIndex) => {
    const row = document.createElement("article");
    row.className = "itinerary-row";

    const completionLabel = document.createElement("label");
    completionLabel.className = "activity-completion";
    const completionCheckbox = document.createElement("input");
    completionCheckbox.type = "checkbox";
    completionCheckbox.checked = Boolean(activity.completed);
    completionCheckbox.setAttribute("aria-label", `Mark ${activity.title} as completed`);
    row.classList.toggle("is-complete", completionCheckbox.checked);
    completionCheckbox.addEventListener("change", () => {
        activity.completed = completionCheckbox.checked;
        row.classList.toggle("is-complete", completionCheckbox.checked);
        const status = completionCheckbox.checked ? "completed" : "not completed";
        setActionStatus(`${activity.title} marked ${status} on Day ${dayIndex + 1}.`);
    });
    completionLabel.append(completionCheckbox);

    const time = document.createElement("div");
    time.className = "activity-time";
    time.textContent = activity.time;

    const details = document.createElement("div");
    details.className = "activity-details";
    const title = document.createElement("h3");
    title.textContent = activity.title;
    const description = document.createElement("p");
    description.textContent = activity.description || "";
    description.hidden = !activity.description;
    details.append(title, description);

    const category = document.createElement("div");
    category.className = `activity-tag ${activity.type}`;
    category.textContent = activity.category;

    const activityActions = document.createElement("details");
    activityActions.className = "activity-actions";
    const menuTrigger = document.createElement("summary");
    menuTrigger.className = "activity-menu-trigger";
    menuTrigger.setAttribute("aria-label", `More options for ${activity.title}`);
    const menuDots = document.createElement("span");
    menuDots.textContent = "⋯";
    menuTrigger.append(menuDots);

    const activityMenu = document.createElement("div");
    activityMenu.className = "activity-menu";
    const removeButton = document.createElement("button");
    removeButton.className = "activity-remove-button";
    removeButton.type = "button";
    removeButton.textContent = "Remove item";
    removeButton.addEventListener("click", () => {
        dayPlans[dayIndex].activities = dayPlans[dayIndex].activities.filter((item) => item !== activity);
        renderDay(dayIndex);
        setActionStatus(`Removed ${activity.title} from Day ${dayIndex + 1}.`);
    });
    activityMenu.append(removeButton);
    activityActions.append(menuTrigger, activityMenu);

    row.append(completionLabel, time, details, category, activityActions);
    return row;
};




// --------------------------RENDER THE SELECTED DAY--------------------------
const renderDay = (index) => {
    const plan = dayPlans[index];
    const tab = dayTabs[index];
    selectedDayIndex = index;

    dayTabs.forEach((dayTab, tabIndex) => {
        const isSelected = tabIndex === index;
        dayTab.classList.toggle("active", isSelected);
        dayTab.setAttribute("aria-selected", String(isSelected));
        dayTab.tabIndex = isSelected ? 0 : -1;
    });

    dayPanel.setAttribute("aria-labelledby", tab.id);
    document.querySelector("#dayPlanEyebrow").textContent = plan.eyebrow;
    document.querySelector("#dayPlanTitle").textContent = plan.title;
    itineraryList.replaceChildren(...plan.activities.map((activity) => createItineraryRow(activity, index)));
    document.querySelector("#daySuggestionTitle").textContent = plan.suggestionTitle;
    document.querySelector("#daySuggestionText").textContent = plan.suggestionText;
    viaSuggestion.hidden = true;
    setActionStatus("");

    const mapParameters = new URLSearchParams({
        bbox: plan.bbox,
        layer: "mapnik",
        marker: `${plan.latitude},${plan.longitude}`
    });
    mapFrame.src = `https://www.openstreetmap.org/export/embed.html?${mapParameters.toString()}`;
    mapFrame.title = `Map of Day ${index + 1} stops near ${plan.location}`;
    mapLink.href = `https://www.openstreetmap.org/?mlat=${plan.latitude}&mlon=${plan.longitude}#map=14/${plan.latitude}/${plan.longitude}`;
    mapLink.setAttribute("aria-label", `Open the map of Day ${index + 1} stops near ${plan.location}`);
    document.querySelector("#itineraryMapLabel").textContent = plan.stops;
};




// --------------------------ADD AN ACTIVITY TO A DAY--------------------------
const addActivityToDay = (index, activity) => {
    dayPlans[index].activities.push(activity);
    renderDay(index);
    setActionStatus(`Added ${activity.title} to Day ${index + 1}.`);
};



// --------------------------ADD-ITEM DIALOG AND FORM--------------------------
document.querySelector("#addItineraryItem").addEventListener("click", () => {
    document.querySelector("#dialogDayLabel").textContent = `DAY ${selectedDayIndex + 1}`;
    itemDialog.showModal();
    itemTitleInput.focus();
});

itemTitleInput.addEventListener("input", () => {
    itemTitleInput.setCustomValidity("");
});

document.querySelector("#closeItineraryDialog").addEventListener("click", () => {
    itemDialog.close();
});

document.querySelector("#cancelItineraryDialog").addEventListener("click", () => {
    itemDialog.close();
});

itemForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = itemTitleInput.value.trim();
    if (!title) {
        itemTitleInput.setCustomValidity("Enter an activity name.");
        itemTitleInput.reportValidity();
        return;
    }

    itemTitleInput.setCustomValidity("");
    const time = document.querySelector("#newItemTime").value.trim() || "Flexible";
    const typeSelect = document.querySelector("#newItemType");
    const type = typeSelect.value;
    const category = typeSelect.selectedOptions[0].textContent;
    const description = document.querySelector("#newItemDescription").value.trim();
    const dayIndex = selectedDayIndex;
    itemDialog.close();
    itemForm.reset();
    addActivityToDay(dayIndex, {
        time,
        title,
        description,
        type,
        category,
        completed: false
    });
});




// --------------------------VIA RECOMMENDATION--------------------------
document.querySelector("#askViaForAddition").addEventListener("click", () => {
    viaSuggestion.hidden = false;
    setActionStatus(`Via has a recommendation for Day ${selectedDayIndex + 1}.`);
});

document.querySelector("#addViaRecommendation").addEventListener("click", () => {
    const recommendation = dayPlans[selectedDayIndex].recommendation;
    addActivityToDay(selectedDayIndex, { ...recommendation, completed: false });
});

document.querySelector("#dismissViaRecommendation").addEventListener("click", () => {
    viaSuggestion.hidden = true;
    setActionStatus("Recommendation dismissed.");
});



// --------------------------DAY TAB CLICK AND KEYBOARD NAVIGATION--------------------------
dayTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
        renderDay(index);
    });

    tab.addEventListener("keydown", (event) => {
        let nextIndex = index;
        if (event.key === "ArrowRight") {
            nextIndex = (index + 1) % dayTabs.length;
        } else if (event.key === "ArrowLeft") {
            nextIndex = (index - 1 + dayTabs.length) % dayTabs.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = dayTabs.length - 1;
        } else {
            return;
        }

        event.preventDefault();
        renderDay(nextIndex);
        dayTabs[nextIndex].focus();
    });
});

//-------------------------- INITIAL DAY--------------------------
renderDay(0);
