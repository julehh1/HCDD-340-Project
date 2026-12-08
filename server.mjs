import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));
const allowedDirectories = new Set(["css", "html", "icons", "images", "js"]);
const mimeTypes = new Map([
    [".css", "text/css; charset=utf-8"],
    [".html", "text/html; charset=utf-8"],
    [".js", "text/javascript; charset=utf-8"],
    [".png", "image/png"],
    [".svg", "image/svg+xml"]
]);
const geminiModel = "gemini-4-hydrogen";

class HttpError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}

const sendJson = (response, statusCode, data) => {
    response.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
    });
    response.end(JSON.stringify(data));
};

const readJsonBody = async (request, maxBytes) => {
    const chunks = [];
    let size = 0;

    for await (const chunk of request) {
        size += chunk.length;
        if (size > maxBytes) {
            throw new HttpError(413, "That message is too long. Please shorten it and try again.");
        }
        chunks.push(chunk);
    }

    try {
        return JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
        throw new HttpError(400, "The chat request wasn't valid JSON.");
    }
};

const validateMessages = (messages) => {
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) {
        throw new HttpError(400, "Send between 1 and 20 chat messages.");
    }

    const contents = [];
    for (const message of messages) {
        if (!message || !["user", "assistant"].includes(message.role) ||
            typeof message.text !== "string" || !message.text.trim() || message.text.length > 2000) {
            throw new HttpError(400, "A chat message is missing or too long.");
        }

        const role = message.role === "assistant" ? "model" : "user";
        const previous = contents[contents.length - 1];
        if (previous && previous.role === role) {
            previous.parts.push({ text: message.text.trim() });
        } else {
            contents.push({ role, parts: [{ text: message.text.trim() }] });
        }
    }
    return contents;
};

const handleChat = async (request, response) => {
    if (request.method !== "POST") {
        response.setHeader("Allow", "POST");
        sendJson(response, 405, { error: "Use POST to send a chat message." });
        return;
    }

    if (!process.env.GEMINI_API_KEY) {
        sendJson(response, 503, { error: "Gemini isn't configured yet. Add GEMINI_API_KEY to your .env file and restart the server." });
        return;
    }

    try {
        if (!request.headers["content-type"]?.includes("application/json")) {
            throw new HttpError(415, "Send the chat request as JSON.");
        }
        const body = await readJsonBody(request, 64 * 1024);
        const contents = validateMessages(body.messages);
        const upstream = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{
                            text: "You are Via, a friendly travel-planning assistant. Help users explore destinations and plan trips based on their preferences. Ask concise follow-up questions when important details like departure city, dates, or budget are missing. Never invent live flight prices, availability, bookings, or current conditions; clearly say when details need to be verified."
                        }]
                    },
                    contents,
                    generationConfig: {
                        maxOutputTokens: 700
                    }
                }),
                signal: AbortSignal.timeout(60000)
            }
        );

        let result;
        try {
            result = await upstream.json();
        } catch {
            result = null;
        }

        if (!upstream.ok) {
            const providerMessage = result?.error?.message || "No provider error details were returned.";
            console.error(`Gemini API request failed (${upstream.status}): ${providerMessage}`);
            if (upstream.status === 401 || upstream.status === 403) {
                sendJson(response, 502, { error: "Gemini rejected the API key. Check GEMINI_API_KEY in your .env file." });
            } else if (upstream.status === 429) {
                sendJson(response, 502, { error: "Gemini's rate limit or quota was reached. Check your Google AI Studio quota and try again." });
            } else {
                sendJson(response, 502, { error: `Gemini couldn't answer right now (HTTP ${upstream.status}). Please try again.` });
            }
            return;
        }

        const reply = result?.candidates?.[0]?.content?.parts
            ?.map((part) => part.text)
            .filter((text) => typeof text === "string")
            .join("")
            .trim();

        if (!reply) {
            const blocked = result?.promptFeedback?.blockReason;
            sendJson(response, 422, {
                error: blocked
                    ? "Gemini couldn't answer that prompt. Try rephrasing it."
                    : "Gemini returned an empty reply. Please try again."
            });
            return;
        }

        sendJson(response, 200, { reply });
    } catch (error) {
        if (error instanceof HttpError) {
            sendJson(response, error.statusCode, { error: error.message });
            return;
        }

        console.error("Via chat API request failed.", error);
        sendJson(response, 502, { error: "Via couldn't reach Gemini. Check your connection and try again." });
    }
};

const server = createServer(async (request, response) => {
    let pathname;
    try {
        pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
        sendJson(response, 400, { error: "The requested URL is invalid." });
        return;
    }

    if (pathname === "/api/chat") {
        await handleChat(request, response);
        return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" });
        response.end("Method not allowed");
        return;
    }

    const requestedPath = pathname === "/" ? "/html/index.html" : pathname;
    const segments = requestedPath.split("/").filter(Boolean);
    if (!segments.length || !allowedDirectories.has(segments[0]) ||
        segments.some((segment) => segment === "." || segment === ".." || segment.startsWith("."))) {
        response.writeHead(404);
        response.end("Not found");
        return;
    }

    const filePath = resolve(projectRoot, ...segments);
    const relativePath = relative(projectRoot, filePath);
    if (relativePath === ".." || relativePath.startsWith(`..${sep}`)) {
        response.writeHead(404);
        response.end("Not found");
        return;
    }

    try {
        const contents = await readFile(filePath);
        response.writeHead(200, {
            "Content-Type": mimeTypes.get(extname(filePath).toLowerCase()) || "application/octet-stream",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
        });
        response.end(request.method === "HEAD" ? undefined : contents);
    } catch (error) {
        if (error.code === "ENOENT" || error.code === "EISDIR") {
            response.writeHead(404);
            response.end("Not found");
            return;
        }
        console.error("Unable to serve the requested file.", error);
        response.writeHead(500);
        response.end("Unable to serve the requested file.");
    }
});

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port.");
}

server.listen(port, "127.0.0.1", () => {
    console.log(`Via is available at http://localhost:${port}/html/index.html`);
});
