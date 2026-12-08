const tripDetailsForm = document.querySelector("#manualTripForm");
const adviceForm = document.querySelector("#planAdviceForm");
const questionInput = document.querySelector("#planQuestion");
const adviceThread = document.querySelector("#planAdviceThread");
const adviceStatus = document.querySelector("#planAdviceStatus");

const adviceMessages = [];
let adviceIsBusy = false;

const appendAdviceMessage = (role, text) => {
    const article = document.createElement("article");
    article.className = `plan-advice-message ${role}`;

    if (role === "assistant") {
        const sender = document.createElement("span");
        sender.className = "plan-advice-sender";
        sender.textContent = "Via";
        article.append(sender);
    }

    const message = document.createElement("p");
    message.textContent = text;
    article.append(message);
    adviceThread.append(article);
    adviceThread.scrollTop = adviceThread.scrollHeight;
    return article;
};

const buildTripContext = (question) => {
    const details = new FormData(tripDetailsForm);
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
        `My question: ${question}`
    ].join("\n");
};

adviceForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = questionInput.value.trim();
    if (!question || adviceIsBusy) {
        return;
    }

    adviceIsBusy = true;
    questionInput.disabled = true;
    adviceForm.querySelector('[type="submit"]').disabled = true;
    adviceStatus.textContent = "";

    const userMessage = { role: "user", text: buildTripContext(question) };
    adviceMessages.push(userMessage);
    appendAdviceMessage("user", question);
    const thinkingMessage = appendAdviceMessage("assistant", "Via is thinking...");

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: adviceMessages.slice(-20) })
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

        const reply = result.reply.trim();
        adviceMessages.push({ role: "assistant", text: reply });
        thinkingMessage.remove();
        appendAdviceMessage("assistant", reply);
        questionInput.value = "";
    } catch (error) {
        console.error("Unable to get Via trip-planning advice.", error);
        adviceMessages.pop();
        const detail = error instanceof Error ? error.message : "Please try again.";
        adviceStatus.textContent = detail;
        thinkingMessage.remove();
    } finally {
        adviceIsBusy = false;
        questionInput.disabled = false;
        adviceForm.querySelector('[type="submit"]').disabled = false;
        questionInput.focus({ preventScroll: true });
    }
});
