const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const chatThread = document.querySelector(".chat-thread");
const promptButtons = document.querySelectorAll(".chat-prompts [data-prompt]");

const promptResponses = new Map([
    ["Surprise me", "Surprise pick: spend five days in the Dolomites, with a sunrise hike at Seceda and a relaxed afternoon by Lago di Braies."],
    ["Find a trip under $2,000", "I’ll keep the trip under $2,000. The Dolomites can fit your budget with an early flight to Venice and a cozy guesthouse in Ortisei."],
    ["Plan a trip under 7 days", "A six-day Dolomites trip gives you time for two scenic hikes, a lake day, and a relaxed evening in Ortisei."],
    ["Plan a weekend trip", "For a weekend escape, try two nights in the Dolomites: arrive in Venice Friday, hike near Ortisei Saturday, and enjoy a slower Sunday by the lake."]
]);

const formatTime = () => new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit"
}).format(new Date());

const appendMessage = (role, text) => {
    const article = document.createElement("article");
    article.className = `chat-message ${role}`;

    if (role === "assistant") {
        const avatar = document.createElement("div");
        avatar.className = "chat-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = "V";
        article.append(avatar);
    }

    const body = document.createElement("div");
    body.className = "chat-message-body";

    if (role === "assistant") {
        const sender = document.createElement("p");
        sender.className = "chat-sender";
        sender.textContent = "Via";
        body.append(sender);
    }

    const bubble = document.createElement("div");
    bubble.className = role === "user" ? "user-message" : "message";
    bubble.textContent = text;
    body.append(bubble);

    const time = document.createElement("time");
    time.textContent = role === "user" ? `You · ${formatTime()}` : formatTime();
    body.append(time);
    article.append(body);
    chatThread.append(article);
    article.scrollIntoView({ behavior: "smooth", block: "end" });
};

const sendMessage = (text) => {
    const prompt = text.trim();
    if (!prompt) {
        return;
    }

    appendMessage("user", prompt);
    const response = promptResponses.get(prompt) ||
        "I can help plan that. Share your departure city, dates, and budget, and I’ll tailor a trip around them.";
    appendMessage("assistant", response);
};

chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(chatInput.value);
    chatInput.value = "";
    chatInput.focus();
});

promptButtons.forEach((button) => {
    button.addEventListener("click", () => {
        sendMessage(button.dataset.prompt);
    });
});
