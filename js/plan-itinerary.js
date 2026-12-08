// --------------------------ITINERARY DATA--------------------------
// A blank day-by-day itinerary the traveler can fill in while planning manually.
const dayCount = 7;
const defaultMap = {
    bbox: "11.638,46.55,11.706,46.602",
    latitude: 46.5753,
    longitude: 11.6717
};

const dayPlans = Array.from({ length: dayCount }, (_, index) => ({
    eyebrow: `DAY ${index + 1}`,
    title: `Day ${index + 1}`,
    location: "",
    stops: "No stops yet",
    bbox: defaultMap.bbox,
    latitude: defaultMap.latitude,
    longitude: defaultMap.longitude,
    activities: []
}));

// Expose the itinerary data so other scripts (e.g. plan.js) can save it with the trip.
window.planItinerary = {
    getDayPlans: () => dayPlans.map((plan) => ({
        ...plan,
        activities: plan.activities.map((activity) => ({ ...activity }))
    }))
};

let pendingSuggestion = null;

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

// --------------------------STATUS MESSAGE--------------------------
const setActionStatus = (message, isError = false) => {
    actionStatus.textContent = message;
    actionStatus.style.color = isError ? "#a44c3d" : "#72857c";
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
    viaSuggestion.hidden = true;
    pendingSuggestion = null;
    setActionStatus("");

    const mapParameters = new URLSearchParams({
        bbox: plan.bbox,
        layer: "mapnik",
        marker: `${plan.latitude},${plan.longitude}`
    });
    mapFrame.src = `https://www.openstreetmap.org/export/embed.html?${mapParameters.toString()}`;
    mapFrame.title = `Map of Day ${index + 1} stops near ${plan.location || "your trip"}`;
    mapLink.href = `https://www.openstreetmap.org/?mlat=${plan.latitude}&mlon=${plan.longitude}#map=14/${plan.latitude}/${plan.longitude}`;
    mapLink.setAttribute("aria-label", `Open the map of Day ${index + 1} stops near ${plan.location || "your trip"}`);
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
const buildViaContext = (dayNumber) => {
    const details = new FormData(document.querySelector("#manualTripForm"));
    const getValue = (name, fallback = "Not decided yet") =>
        String(details.get(name) || "").trim() || fallback;

    return [
        "I am planning a trip. Use these details to tailor your advice:",
        `Destination: ${getValue("destination")}`,
        `Departure city or airport: ${getValue("departure")}`,
        `Dates or flexibility: ${getValue("dates")}`,
        `Number of travelers: ${getValue("travelers")}`,
        `Budget: ${getValue("budget")}`,
        `Interests and preferences: ${getValue("interests")}`,
        "",
        `Suggest one activity, stay, or restaurant for Day ${dayNumber} of the trip. ` +
            "Reply with a short title, a time of day, the type (activity, stay, or restaurant), " +
            "and a one-sentence description. Keep it concise."
    ].join("\n");
};

document.querySelector("#askViaForAddition").addEventListener("click", async () => {
    const dayNumber = selectedDayIndex + 1;
    viaSuggestion.hidden = false;
    setActionStatus(`Via is thinking of a suggestion for Day ${dayNumber}...`);

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: [{ role: "user", text: buildViaContext(dayNumber) }] })
        });

        let result;
        try {
            result = await response.json();
        } catch {
            throw new Error("Via's server returned an invalid response. Make sure it is running and try again.");
        }
        if (!response.ok) {
            throw new Error(result?.error || "Via couldn't come up with a suggestion right now.");
        }
        if (typeof result?.reply !== "string" || !result.reply.trim()) {
            throw new Error("Via returned an empty suggestion. Please try again.");
        }

        const reply = result.reply.trim();
        document.querySelector("#daySuggestionTitle").textContent = `Via's suggestion for Day ${dayNumber}`;
        document.querySelector("#daySuggestionText").textContent = reply;

        const firstSentence = reply.split(/[.!?]\s+/)[0] || reply;
        pendingSuggestion = {
            time: "Flexible",
            title: firstSentence.length > 70 ? `${firstSentence.slice(0, 70)}…` : firstSentence,
            description: reply,
            type: "activity",
            category: "Activity"
        };
        setActionStatus(`Via has a recommendation for Day ${dayNumber}.`);
    } catch (error) {
        console.error("Unable to get a Via recommendation.", error);
        const detail = error instanceof Error ? error.message : "Please try again.";
        setActionStatus(detail, true);
    }
});

document.querySelector("#addViaRecommendation").addEventListener("click", () => {
    if (!pendingSuggestion) {
        return;
    }
    addActivityToDay(selectedDayIndex, { ...pendingSuggestion, completed: false });
    viaSuggestion.hidden = true;
    pendingSuggestion = null;
});

document.querySelector("#dismissViaRecommendation").addEventListener("click", () => {
    viaSuggestion.hidden = true;
    pendingSuggestion = null;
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