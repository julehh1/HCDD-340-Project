const phraseTranslations = [
    { en: "Hello", it: "Ciao", es: "Hola", fr: "Bonjour", de: "Hallo" },
    { en: "Please", it: "Per favore", es: "Por favor", fr: "S'il vous plaît", de: "Bitte" },
    { en: "Thank you", it: "Grazie", es: "Gracias", fr: "Merci", de: "Danke" },
    { en: "Where is the bathroom?", it: "Dov'è il bagno?", es: "¿Dónde está el baño?", fr: "Où sont les toilettes ?", de: "Wo ist die Toilette?" },
    { en: "How much does this cost?", it: "Quanto costa?", es: "¿Cuánto cuesta?", fr: "Combien ça coûte ?", de: "Wie viel kostet das?" },
    { en: "I need help.", it: "Ho bisogno di aiuto.", es: "Necesito ayuda.", fr: "J'ai besoin d'aide.", de: "Ich brauche Hilfe." },
    { en: "I have a reservation.", it: "Ho una prenotazione.", es: "Tengo una reserva.", fr: "J'ai une réservation.", de: "Ich habe eine Reservierung." },
    { en: "Where is the train station?", it: "Dov'è la stazione ferroviaria?", es: "¿Dónde está la estación de tren?", fr: "Où est la gare ?", de: "Wo ist der Bahnhof?" }
];

const translationForm = document.querySelector("#translationForm");
const sourceLanguage = document.querySelector("#sourceLanguage");
const targetLanguage = document.querySelector("#targetLanguage");
const sourceText = document.querySelector("#sourceText");
const translationOutput = document.querySelector("#translationOutput");
const translationStatus = document.querySelector("#translationStatus");

const normalizePhrase = (phrase) => phrase.trim().toLocaleLowerCase().replace(/\s+/g, " ");

const translatePhrase = () => {
    const phrase = sourceText.value.trim();
    if (!phrase) {
        translationOutput.textContent = "Your translation will appear here.";
        translationStatus.textContent = "Enter a phrase or choose one from the phrasebook.";
        return;
    }

    if (sourceLanguage.value === targetLanguage.value) {
        translationOutput.textContent = phrase;
        translationStatus.textContent = "Both languages match, so the phrase is unchanged.";
        return;
    }

    const match = phraseTranslations.find((entry) =>
        normalizePhrase(entry[sourceLanguage.value]) === normalizePhrase(phrase)
    );
    if (!match) {
        translationOutput.textContent = "No phrasebook match.";
        translationStatus.textContent = "This offline phrasebook does not include that phrase yet. Try one of the listed travel phrases.";
        return;
    }

    translationOutput.textContent = match[targetLanguage.value];
    translationStatus.textContent = "Phrase translated.";
};

translationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    translatePhrase();
});

document.querySelector("#swapLanguages").addEventListener("click", () => {
    const previousSource = sourceLanguage.value;
    sourceLanguage.value = targetLanguage.value;
    targetLanguage.value = previousSource;
    if (sourceText.value.trim()) {
        translatePhrase();
    }
});

document.querySelectorAll("[data-phrase]").forEach((phraseButton) => {
    phraseButton.addEventListener("click", () => {
        sourceLanguage.value = "en";
        sourceText.value = phraseButton.dataset.phrase;
        translatePhrase();
        sourceText.focus();
    });
});

const translationCameraPreview = document.querySelector(".translation-camera-preview");
const translationCameraVideo = document.querySelector("#translationCameraVideo");
const translationCameraPrompt = document.querySelector("#translationCameraPrompt");
const enableTranslationCamera = document.querySelector("#enableTranslationCamera");
const disableTranslationCamera = document.querySelector("#disableTranslationCamera");
const translationCameraStatus = document.querySelector("#translationCameraStatus");
const translationCameraState = document.querySelector("#translationCameraState");
let translationCameraStream = null;

const stopTranslationCamera = (statusMessage) => {
    if (translationCameraStream) {
        translationCameraStream.getTracks().forEach((track) => track.stop());
        translationCameraStream = null;
    }

    translationCameraVideo.srcObject = null;
    translationCameraVideo.hidden = true;
    translationCameraPrompt.hidden = false;
    enableTranslationCamera.hidden = false;
    disableTranslationCamera.hidden = true;
    translationCameraPreview.classList.remove("is-active");
    translationCameraState.textContent = "OFF";
    if (statusMessage) {
        translationCameraStatus.textContent = statusMessage;
    }
};

enableTranslationCamera.addEventListener("click", async () => {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
        translationCameraStatus.textContent = "Camera access needs a secure connection. Open this page on localhost or HTTPS.";
        return;
    }

    enableTranslationCamera.disabled = true;
    translationCameraStatus.textContent = "Waiting for camera permission...";

    try {
        translationCameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: "environment" } },
            audio: false
        });
        translationCameraVideo.srcObject = translationCameraStream;
        translationCameraVideo.hidden = false;
        await translationCameraVideo.play();
        translationCameraPrompt.hidden = true;
        enableTranslationCamera.hidden = true;
        disableTranslationCamera.hidden = false;
        translationCameraPreview.classList.add("is-active");
        translationCameraState.textContent = "ON";
        translationCameraStatus.textContent = "Preview is active. Live translation is not available in this demo.";
    } catch (error) {
        stopTranslationCamera("");
        const cameraErrors = {
            NotAllowedError: "Camera permission is needed to show the preview. Check your browser settings and try again.",
            PermissionDeniedError: "Camera permission is needed to show the preview. Check your browser settings and try again.",
            NotFoundError: "No camera was found on this device.",
            NotReadableError: "The camera is already in use by another app."
        };
        translationCameraStatus.textContent =
            cameraErrors[error.name] || "Camera preview could not start. Check camera permissions and try again.";
        if (!cameraErrors[error.name]) {
            console.error("Could not start camera preview:", error);
        }
    } finally {
        enableTranslationCamera.disabled = false;
    }
});

disableTranslationCamera.addEventListener("click", () => {
    stopTranslationCamera("Camera preview is off.");
});

window.addEventListener("pagehide", () => {
    stopTranslationCamera("");
});