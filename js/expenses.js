// --------------------------BUDGET, CATEGORIES, AND SAMPLE EXPENSES--------------------------
const expenseBudget = 2600;
const expenseStorageKey = "via-trip-expenses-v1";
const expenseCategories = ["Transportation", "Lodging", "Food", "Activities", "Other"];
const starterExpenses = [
    { id: "sample-flight", name: "Round-trip flight", amount: 486, category: "Transportation", payer: "You" },
    { id: "sample-lodge", name: "Alpine Lodge", amount: 972, category: "Lodging", payer: "Travel partner" },
    { id: "sample-car", name: "Rental car", amount: 210, category: "Transportation", payer: "You" },
    { id: "sample-lift", name: "Cable car passes", amount: 84, category: "Activities", payer: "Travel partner" }
];




// --------------------------EXPENSE PAGE ELEMENTS AND VALIDATION--------------------------
const expenseForm = document.querySelector("#expenseForm");
const expenseList = document.querySelector("#expenseList");
const expenseStatus = document.querySelector("#expenseStatus");
const expenseEmpty = document.querySelector("#expenseEmpty");
const expenseCount = document.querySelector("#expenseCount");
const budgetProgress = document.querySelector("#budgetProgress");
const budgetProgressFill = document.querySelector("#budgetProgressFill");
const currency = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });
let expenseStatusMessage = "Sample costs are shown as a starting point.";

const isValidExpense = (expense) =>
    expense &&
    typeof expense.id === "string" &&
    typeof expense.name === "string" &&
    Number.isFinite(expense.amount) &&
    expense.amount > 0 &&
    expenseCategories.includes(expense.category) &&
    typeof expense.payer === "string";



//-------------------------- LOAD SAVED EXPENSES--------------------------
const loadExpenses = () => {
    try {
        const savedExpenses = window.localStorage.getItem(expenseStorageKey);
        if (!savedExpenses) {
            return starterExpenses.map((expense) => ({ ...expense }));
        }

        const parsedExpenses = JSON.parse(savedExpenses);
        if (!Array.isArray(parsedExpenses) || !parsedExpenses.every(isValidExpense)) {
            throw new Error("Saved expenses have an unexpected format.");
        }
        expenseStatusMessage = "Expenses loaded from this browser.";
        return parsedExpenses;
    } catch (error) {
        console.error("Unable to load saved trip expenses.", error);
        expenseStatusMessage = "Saved expenses could not be loaded. Showing sample amounts for now.";
        return starterExpenses.map((expense) => ({ ...expense }));
    }
};

let expenses = loadExpenses();



// --------------------------SAVE EXPENSES--------------------------
const saveExpenses = () => {
    try {
        window.localStorage.setItem(expenseStorageKey, JSON.stringify(expenses));
        return true;
    } catch (error) {
        console.error("Unable to save trip expenses.", error);
        return false;
    }
};



// --------------------------RENDER EXPENSES AND UPDATE THE BUDGET--------------------------
const renderExpenses = () => {
    const total = Math.round(expenses.reduce((sum, expense) => sum + expense.amount, 0) * 100) / 100;
    const remaining = expenseBudget - total;
    const progress = Math.min((total / expenseBudget) * 100, 100);
    document.querySelector("#spentAmount").textContent = currency.format(total);
    document.querySelector("#remainingAmount").textContent = currency.format(remaining);
    budgetProgressFill.style.width = `${progress}%`;
    budgetProgress.setAttribute("aria-valuenow", String(Math.min(total, expenseBudget)));
    budgetProgress.setAttribute("aria-valuetext", `${Math.round(progress)}% of the planned budget used`);
    expenseCount.textContent = `${expenses.length} ${expenses.length === 1 ? "item" : "items"}`;
    expenseEmpty.hidden = expenses.length > 0;
    expenseStatus.textContent = expenseStatusMessage;
    expenseList.replaceChildren();

    expenses.forEach((expense) => {
        const item = document.createElement("li");
        item.className = "expense-item";

        const details = document.createElement("div");
        const title = document.createElement("span");
        title.className = "expense-item-title";
        title.textContent = expense.name;
        const meta = document.createElement("span");
        meta.className = "expense-item-meta";
        meta.textContent = `${expense.category} · Paid by ${expense.payer}`;
        details.append(title, meta);

        const amount = document.createElement("strong");
        amount.className = "expense-item-amount";
        amount.textContent = currency.format(expense.amount);

        const removeButton = document.createElement("button");
        removeButton.className = "expense-remove";
        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", `Remove ${expense.name}`);
        removeButton.addEventListener("click", () => {
            expenses = expenses.filter((savedExpense) => savedExpense.id !== expense.id);
            const saved = saveExpenses();
            expenseStatusMessage = saved
                ? `${expense.name} removed.`
                : `${expense.name} removed for this session, but the change could not be saved.`;
            renderExpenses();
        });

        item.append(details, amount, removeButton);
        expenseList.append(item);
    });
};



// --------------------------VALIDATE AND ADD A NEW EXPENSE--------------------------
expenseForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.querySelector("#expenseName").value.trim();
    const amount = Number(document.querySelector("#expenseAmount").value);
    if (!name || !Number.isFinite(amount) || amount <= 0) {
        expenseStatusMessage = "Enter an expense name and a valid amount.";
        renderExpenses();
        return;
    }

    const expense = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        amount: Math.round(amount * 100) / 100,
        category: document.querySelector("#expenseCategory").value,
        payer: document.querySelector("#expensePayer").value
    };
    expenses.unshift(expense);
    expenseForm.reset();
    const saved = saveExpenses();
    expenseStatusMessage = saved
        ? `${expense.name} added to your expenses.`
        : `${expense.name} added for this session, but the change could not be saved.`;
    renderExpenses();
});




// --------------------------INITIALIZE THE EXPENSE LIST--------------------------
renderExpenses();
