// --------------------------CHAT PAGE ELEMENTS--------------------------
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const chatThread = document.querySelector(".chat-thread");
const promptButtons = document.querySelectorAll(".chat-prompts [data-prompt]");
const chatConversation = document.querySelector("#chatConversation");



// --------------------------CHAT MESSAGES--------------------------
const historyStorageKey = "via-chat-history-v2";

const initialMessages = [
    { role: "assistant", text: "Tell me where you want to go—or simply how you want to feel." }
];




// --------------------------CHAT HISTORY HELPERS--------------------------
const formatTime = () => new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit"
}).format(new Date());

const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

const createInitialSession = () => ({
    id: createId(),
    title: "New chat",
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



// LOAD SAVED CHAT HISTORY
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



// --------------------------ACTIVE CHAT SESSION--------------------------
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

// --------------------------CREATE AND RENDER MESSAGES--------------------------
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
        offers.append(heading);
        message.offers.forEach((offer) => {
            const card = document.createElement("div");
            card.className = "chat-offer";
            const icon = document.createElement("span");
            icon.className = `chat-offer-icon ${offer.icon}`;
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




//-------------------------- DISPLAY AND SELECT CHAT HISTORY--------------------------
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
            button.disabled = chatIsBusy;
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




// --------------------------SEND CHAT MESSAGES--------------------------
const appendHomeMessage = (role, text) => {
    const article = createMessageElement({ role, text });
    chatThread.append(article);
    scrollToLatestMessage();
    return article;
};

let homeMessages = initialMessages.slice();
let chatIsBusy = false;

const setChatBusy = (busy) => {
    chatIsBusy = busy;
    chatInput.disabled = busy;
    chatForm.querySelector('[type="submit"]').disabled = busy;
    promptButtons.forEach((button) => {
        button.disabled = busy;
    });
    document.querySelectorAll("#chatHistoryToggle, #chatNewChat, #chatHistoryList button").forEach((button) => {
        button.disabled = busy;
    });
    chatForm.setAttribute("aria-busy", String(busy));
};

const getApiMessages = (messages) => messages
    .filter((message, index) => !(index === 0 && message.role === "assistant"))
    .slice(-20)
    .map(({ role, text }) => ({ role, text }));

const sendMessage = async (text) => {
    const prompt = text.trim();
    if (!prompt || chatIsBusy) {
        return;
    }

    const userMessage = { role: "user", text: prompt, time: `You · ${formatTime()}` };
    let session;

    if (chatConversation) {
        session = getActiveSession();
        if (!session) {
            console.error("No active Via chat session is available.");
            setHistoryStatus("Unable to open the current conversation.");
            return;
        }

        session.messages.push(userMessage);
        if (session.title === "New chat" && session.messages.filter((message) => message.role === "user").length === 1) {
            const normalizedPrompt = prompt.replace(/\s+/g, " ").trim();
            session.title = normalizedPrompt.length > 36
                ? `${normalizedPrompt.slice(0, 33)}...`
                : normalizedPrompt;
        }
        session.updatedAt = Date.now();
        renderSession(session);
        renderHistoryList();
        saveHistory();
    } else {
        homeMessages.push(userMessage);
        appendHomeMessage("user", prompt);
    }

    setChatBusy(true);
    const thinkingMessage = appendHomeMessage("assistant", "Via is thinking...");

    try {
        const messages = chatConversation ? session.messages : homeMessages;
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: getApiMessages(messages) })
        });
        let result;
        try {
            result = await response.json();
        } catch {
            throw new Error("Via's server returned an invalid response. Make sure it is running and try again.");
        }
        if (!response.ok) {
            throw new Error(result?.error || "Via couldn't get a reply. Please try again.");
        }
        if (typeof result?.reply !== "string" || !result.reply.trim()) {
            throw new Error("Via received an empty reply. Please try again.");
        }

        const assistantMessage = { role: "assistant", text: result.reply.trim(), time: formatTime() };
        if (chatConversation) {
            session.messages.push(assistantMessage);
            session.updatedAt = Date.now();
            renderSession(session);
            renderHistoryList();
            saveHistory();
        } else {
            homeMessages.push(assistantMessage);
            appendHomeMessage("assistant", assistantMessage.text);
        }
    } catch (error) {
        console.error("Unable to get a Via response.", error);
        const detail = error instanceof Error ? error.message : "Please try again.";
        appendHomeMessage("assistant", `Sorry, I couldn't connect to Via. ${detail}`);
    } finally {
        thinkingMessage.remove();
        setChatBusy(false);
    }
};

chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (chatInput.value.trim() && !chatIsBusy) {
        void sendMessage(chatInput.value);
    }
    chatInput.value = "";
    chatInput.focus({ preventScroll: true });
});



// --------------------------SET UP CHAT HISTORY CONTROLS--------------------------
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



//-------------------------- HANDLE SUGGESTED PROMPTS--------------------------
promptButtons.forEach((button) => {
    button.addEventListener("click", () => {
        void sendMessage(button.dataset.prompt);
    });
});
