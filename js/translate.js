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