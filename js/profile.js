// PROFILE STORAGE AND FORM ELEMENTS
const STORAGE_KEY = "viaProfile";

const form = document.getElementById("profileFields");
const view = document.getElementById("profileView");
const status = document.getElementById("status");

const fields = {
    firstName: document.getElementById("firstName"),
    lastName: document.getElementById("lastName"),
    email: document.getElementById("email"),
    homeCity: document.getElementById("homeCity"),
    travelStyle: document.getElementById("travelStyle"),
};

// LOAD AND FORMAT PROFILE DATA
function getProfile() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch {
        return null;
    }
}

function capitalize(text) {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}

// SHOW THE SAVED PROFILE OR EDIT FORM
function showView(profile) {
    const fullName = `${profile.firstName} ${profile.lastName}`.trim();

    document.getElementById("viewName").textContent = fullName;
    document.getElementById("viewStyle").textContent = `${capitalize(profile.travelStyle)} traveler`;
    document.getElementById("viewFirstName").textContent = profile.firstName || "—";
    document.getElementById("viewLastName").textContent = profile.lastName || "—";
    document.getElementById("viewEmail").textContent = profile.email || "—";
    document.getElementById("viewCity").textContent = profile.homeCity || "—";
    document.getElementById("viewTravelStyle").textContent = capitalize(profile.travelStyle);

    view.hidden = false;
    form.hidden = true;
}

function showForm(profile) {
    if (profile) {
        fields.firstName.value = profile.firstName || "";
        fields.lastName.value = profile.lastName || "";
        fields.email.value = profile.email || "";
        fields.homeCity.value = profile.homeCity || "";
        fields.travelStyle.value = profile.travelStyle || "adventure";
    }
    form.hidden = false;
    view.hidden = true;
}

// PROFILE ACTIONS
// Save
document.getElementById("saveProfile").addEventListener("click", () => {
    const profile = {
        firstName: fields.firstName.value.trim(),
        lastName: fields.lastName.value.trim(),
        email: fields.email.value.trim(),
        homeCity: fields.homeCity.value.trim(),
        travelStyle: fields.travelStyle.value,
    };

    if (!profile.firstName) {
        status.textContent = "Please enter your first name.";
        return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    status.textContent = "Profile saved.";
    showView(profile);
});

// Edit
document.getElementById("editProfile").addEventListener("click", () => {
    status.textContent = "";
    showForm(getProfile());
});

// Clear
document.getElementById("clearProfile").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    Object.values(fields).forEach((field) => (field.value = ""));
    fields.travelStyle.value = "adventure";
    status.textContent = "Profile cleared.";
});

// On page load: show the saved profile if there is one
const saved = getProfile();
if (saved) {
    showView(saved);
} else {
    showForm(null);
}