// --------------------------SWAP SELECTED LANGUAGES--------------------------
const sourceLanguage = document.querySelector("#sourceLanguage");
const targetLanguage = document.querySelector("#targetLanguage");
const swapLanguages = document.querySelector("#swapLanguages");

swapLanguages.addEventListener("click", () => {
    const previousSource = sourceLanguage.value;
    sourceLanguage.value = targetLanguage.value;
    targetLanguage.value = previousSource;
});
