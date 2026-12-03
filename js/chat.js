const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const chatThread = document.querySelector(".chat-thread");
const promptButtons = document.querySelectorAll(".chat-prompts [data-prompt]");
const chatConversation = document.querySelector("#chatConversation");

const promptResponses = new Map([
    ["Surprise me", "Surprise pick: spend five days in the Dolomites, with a sunrise hike at Seceda and a relaxed afternoon by Lago di Braies."],
    ["Find a trip under $2,000", "I’ll keep the trip under $2,000. The Dolomites can fit your budget with an early flight to Venice and a cozy guesthouse in Ortisei."],
    ["Plan a trip under 7 days", "A six-day Dolomites trip gives you time for two scenic hikes, a lake day, and a relaxed evening in Ortisei."],
    ["Plan a weekend trip", "For a weekend escape, try two nights in the Dolomites: arrive in Venice Friday, hike near Ortisei Saturday, and enjoy a slower Sunday by the lake."]
]);

const historyStorageKey = "via-chat-history-v1";

const initialMessages = [
    { role: "assistant", text: "Tell me where you want to go—or simply how you want to feel.", time: "10:24 AM" },
    { role: "user", text: "I want to use my 2 weeks PTO to go somewhere fun. I want to relax, but I also still want to do some hiking and scenic traveling. Where should I go?", time: "You · 10:25 AM" },
    {
        role: "assistant",
        text: "The Dolomites are perfect for you. I’d mix iconic ridge walks, a quiet lake day, and cozy rifugios with mountain views.\n\nFly into Venice from $486, then stay in Ortisei for easy access to the best trails.",
        time: "10:25 AM",
        offers: [
            { icon: "flight", title: "Newark (EWR) → Venice (VCE)", details: "1 stop · Round trip", price: "$486" },
            { icon: "flight", title: "New York (JFK) → Venice (VCE)", details: "1 stop · Round trip", price: "$512" }
        ]
    }
];

const formatTime = () => new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit"
}).format(new Date());

const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

const createInitialSession = () => ({
    id: createId(),
    title: "Dolomites PTO trip",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: initialMessages.slice()
});

const setHistoryStatus = (message) => {
    const status = document.querySelector("#chatHistoryStatus");
    if (status) {
        status.textContent = message;
    }
};

const isValidMessage = (message) =>
    message &&
    (message.role === "assistant" || message.role === "user") &&
    typeof message.text === "string" &&
    (message.time === undefined || typeof message.time === "string") &&
    (message.offers === undefined ||
        (Array.isArray(message.offers) && message.offers.every((offer) =>
            offer &&
            ["flight", "stay"].includes(offer.icon) &&
            typeof offer.title === "string" &&
            typeof offer.details === "string" &&
            typeof offer.price === "string"
        )));

const isValidSession = (session) =>
    session &&
    typeof session.id === "string" &&
    typeof session.title === "string" &&
    Number.isFinite(session.createdAt) &&
    Number.isFinite(session.updatedAt) &&
    Array.isArray(session.messages) &&
    session.messages.every(isValidMessage);

let historyReadFailed = false;

const loadHistory = () => {
    try {
        const saved = window.localStorage.getItem(historyStorageKey);
        if (!saved) {
            return null;
        }

        const history = JSON.parse(saved);
        if (!history || !Array.isArray(history.sessions) || !history.sessions.length ||
            !history.sessions.every(isValidSession)) {
            throw new Error("Saved chat history has an unexpected format.");
        }
        return history;
    } catch (error) {
        historyReadFailed = true;
        console.error("Unable to load Via chat history.", error);
        setHistoryStatus("Saved chat history could not be loaded.");
        return null;
    }
};

let sessions = [];
let activeSessionId = "";

if (chatConversation) {
    const storedHistory = loadHistory();
    sessions = storedHistory ? storedHistory.sessions : [createInitialSession()];
    activeSessionId = storedHistory && sessions.some((session) => session.id === storedHistory.activeSessionId)
        ? storedHistory.activeSessionId
        : sessions[0].id;
}

const getActiveSession = () => sessions.find((session) => session.id === activeSessionId);

const saveHistory = () => {
    try {
        window.localStorage.setItem(historyStorageKey, JSON.stringify({
            activeSessionId,
            sessions
        }));
        setHistoryStatus("");
    } catch (error) {
        console.error("Unable to save Via chat history.", error);
        setHistoryStatus("Chat history could not be saved in this browser.");
    }
};

const createMessageElement = (message) => {
    const article = document.createElement("article");
    article.className = `chat-message ${message.role}`;

    if (message.role === "assistant") {
        const avatar = document.createElement("img");
        avatar.className = "chat-avatar";
        avatar.src = chatConversation
            ? "../images/app%20logo.png"
            : "../images/white%20app%20logo.png";
        avatar.alt = "";
        article.append(avatar);
    }

    const body = document.createElement("div");
    body.className = "chat-message-body";

    if (message.role === "assistant") {
        const sender = document.createElement("p");
        sender.className = "chat-sender";
        sender.textContent = "Via";
        body.append(sender);
    }

    const bubble = document.createElement("div");
    bubble.className = message.role === "user" ? "user-message" : "message";
    if (message.role === "assistant" && message.text.includes("\n\n")) {
        message.text.split(/\n\s*\n/).forEach((paragraph) => {
            const element = document.createElement("p");
            element.textContent = paragraph;
            bubble.append(element);
        });
    } else {
        bubble.textContent = message.text;
    }

    if (message.offers && message.offers.length) {
        const offers = document.createElement("div");
        offers.className = "chat-offers";
        const heading = document.createElement("p");
        heading.className = "chat-offers-heading";
        heading.textContent = message.offers.every((offer) => offer.icon === "flight")
            ? "Recommended flights"
            : "Recommended picks";
        offers.setAttribute("aria-label", heading.textContent);
        offers.append(heading);
        message.offers.forEach((offer) => {
            const card = document.createElement("div");
            card.className = "chat-offer";
            const icon = document.createElement("span");
            icon.className = `chat-offer-icon ${offer.icon}`;
            icon.setAttribute("aria-hidden", "true");
            const details = document.createElement("span");
            details.className = "chat-offer-details";
            details.textContent = offer.title;
            const subtitle = document.createElement("small");
            subtitle.textContent = offer.details;
            details.append(subtitle);
            const price = document.createElement("strong");
            price.textContent = offer.price;
            card.append(icon, details, price);
            offers.append(card);
        });
        bubble.append(offers);
    }

    body.append(bubble);

    const time = document.createElement("time");
    time.textContent = message.time || (message.role === "user" ? `You · ${formatTime()}` : formatTime());
    body.append(time);
    article.append(body);
    return article;
};

const scrollToLatestMessage = () => {
    const threadOverflow = window.getComputedStyle(chatThread).overflowY;
    if (threadOverflow === "auto" || threadOverflow === "scroll") {
        chatThread.scrollTop = chatThread.scrollHeight;
    } else {
        const latestMessage = chatThread.lastElementChild;
        if (latestMessage && latestMessage.classList.contains("chat-message")) {
            latestMessage.scrollIntoView({ behavior: "smooth", block: "end" });
        }
    }
};

const renderSession = (session) => {
    const divider = chatThread.querySelector(".chat-date-divider");
    const dividerLabel = divider ? divider.cloneNode(true) : document.createElement("div");
    dividerLabel.classList.add("chat-date-divider");
    const label = dividerLabel.querySelector("span");
    if (label) {
        const created = new Date(session.createdAt);
        const today = new Date();
        label.textContent = created.toDateString() === today.toDateString()
            ? "Today"
            : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(created);
    }

    chatThread.replaceChildren(dividerLabel);
    session.messages.forEach((message) => {
        chatThread.append(createMessageElement(message));
    });
};

const renderHistoryList = () => {
    const list = document.querySelector("#chatHistoryList");
    if (!list) {
        return;
    }

    list.replaceChildren();
    [...sessions]
        .sort((first, second) => second.updatedAt - first.updatedAt)
        .forEach((session) => {
            const item = document.createElement("li");
            const button = document.createElement("button");
            button.type = "button";
            button.dataset.sessionId = session.id;
            if (session.id === activeSessionId) {
                button.setAttribute("aria-current", "true");
            }

            const title = document.createElement("span");
            title.className = "chat-history-title";
            title.textContent = session.title;
            const date = document.createElement("time");
            date.className = "chat-history-date";
            date.dateTime = new Date(session.updatedAt).toISOString();
            date.textContent = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(session.updatedAt);
            button.append(title, date);
            button.addEventListener("click", () => {
                activeSessionId = session.id;
                renderSession(session);
                scrollToLatestMessage();
                renderHistoryList();
                saveHistory();
                setHistoryOpen(false);
            });
            item.append(button);
            list.append(item);
        });
};

const historyLayer = document.querySelector("#chatHistoryLayer");
const historyToggle = document.querySelector("#chatHistoryToggle");

const setHistoryOpen = (open) => {
    if (!historyLayer || !historyToggle) {
        return;
    }

    historyLayer.hidden = !open;
    historyToggle.setAttribute("aria-expanded", String(open));
    if (open) {
        const closeButton = historyLayer.querySelector(".chat-history-close");
        closeButton.focus();
    } else {
        historyToggle.focus({ preventScroll: true });
    }
};

const appendHomeMessage = (role, text) => {
    const article = createMessageElement({ role, text });
    chatThread.append(article);
    scrollToLatestMessage();
};

const sendMessage = (text) => {
    const prompt = text.trim();
    if (!prompt) {
        return;
    }

    const response = promptResponses.get(prompt) ||
        "I can help plan that. Share your departure city, dates, and budget, and I’ll tailor a trip around them.";

    if (chatConversation) {
        const session = getActiveSession();
        if (!session) {
            console.error("No active Via chat session is available.");
            setHistoryStatus("Unable to open the current conversation.");
            return;
        }

        session.messages.push({ role: "user", text: prompt, time: `You · ${formatTime()}` });
        if (session.title === "New chat" && session.messages.filter((message) => message.role === "user").length === 1) {
            const normalizedPrompt = prompt.replace(/\s+/g, " ").trim();
            session.title = normalizedPrompt.length > 36
                ? `${normalizedPrompt.slice(0, 33)}...`
                : normalizedPrompt;
        }
        session.messages.push({ role: "assistant", text: response, time: formatTime() });
        session.updatedAt = Date.now();
        renderSession(session);
        scrollToLatestMessage();
        renderHistoryList();
        saveHistory();
    } else {
        appendHomeMessage("user", prompt);
        appendHomeMessage("assistant", response);
    }
};

chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(chatInput.value);
    chatInput.value = "";
    chatInput.focus({ preventScroll: true });
});

if (chatConversation) {
    if (!historyReadFailed) {
        saveHistory();
    }
    renderSession(getActiveSession());
    scrollToLatestMessage();
    renderHistoryList();

    historyToggle.addEventListener("click", () => {
        setHistoryOpen(true);
    });

    document.querySelectorAll("[data-close-chat-history]").forEach((button) => {
        button.addEventListener("click", () => {
            setHistoryOpen(false);
        });
    });

    document.querySelector("#chatNewChat").addEventListener("click", () => {
        const session = {
            id: createId(),
            title: "New chat",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            messages: [{ role: "assistant", text: "Tell me where you want to go—or simply how you want to feel.", time: formatTime() }]
        };
        sessions.unshift(session);
        activeSessionId = session.id;
        renderSession(session);
        scrollToLatestMessage();
        renderHistoryList();
        saveHistory();
        setHistoryOpen(false);
        chatInput.focus({ preventScroll: true });
    });

    historyLayer.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            setHistoryOpen(false);
            return;
        }

        if (event.key === "Tab") {
            const focusable = [...historyLayer.querySelectorAll("button:not([disabled])")];
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
}

promptButtons.forEach((button) => {
    button.addEventListener("click", () => {
        sendMessage(button.dataset.prompt);
    });
});

const recommendationSlides = document.querySelectorAll(".recommendation-slide");
if (recommendationSlides.length) {
    const recommendationPosition = document.querySelector("#recommendationPosition");
    const previousRecommendation = document.querySelector("#previousRecommendation");
    const nextRecommendation = document.querySelector("#nextRecommendation");
    let activeRecommendation = 0;

    const showRecommendation = (index) => {
        activeRecommendation = (index + recommendationSlides.length) % recommendationSlides.length;
        recommendationSlides.forEach((slide, slideIndex) => {
            slide.hidden = slideIndex !== activeRecommendation;
        });
        recommendationPosition.textContent = `${activeRecommendation + 1} of ${recommendationSlides.length}`;
    };

    previousRecommendation.addEventListener("click", () => {
        showRecommendation(activeRecommendation - 1);
    });
    nextRecommendation.addEventListener("click", () => {
        showRecommendation(activeRecommendation + 1);
    });
}
