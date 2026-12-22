
// ======================================
// PENNYTRACK - INCOME & EXPENSE TRACKER
// ======================================

// 1. Get HTML elements

const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const totalBalanceElement = document.getElementById("totalBalance");

const transactionList = document.getElementById("transactionList");
const emptyState = document.getElementById("emptyState");
const transactionCount = document.getElementById("transactionCount");

const errorMessage = document.getElementById("errorMessage");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const themeToggle = document.getElementById("themeToggle");


// 2. Load transactions from LocalStorage

let transactions = [];

try {
    const savedTransactions = localStorage.getItem("pennyTrackTransactions");
    const parsedTransactions = savedTransactions
        ? JSON.parse(savedTransactions)
        : [];

    if (Array.isArray(parsedTransactions)) {
        transactions = parsedTransactions.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.description === "string" &&
            typeof item.amount === "number" &&
            Number.isFinite(item.amount) &&
            item.amount > 0 &&
            ["income", "expense"].includes(item.type)
        );
    }
} catch (error) {
    console.error("Unable to load saved transactions:", error);
}


// 3. Set today's date

const today = new Date();
const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.value = localDate;
dateInput.max = localDate;

document.getElementById("todayDate").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });


// 4. Save transactions in LocalStorage

const saveTransactions = () => {
    try {
        localStorage.setItem(
            "pennyTrackTransactions",
            JSON.stringify(transactions)
        );
    } catch (error) {
        console.error("Unable to save transactions:", error);
        errorMessage.textContent =
            "Unable to save data. Please check your browser storage.";
    }
};


// 5. Format amount into Indian currency

const formatCurrency = amount => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);
};


// 6. Calculate income, expenses and balance

const updateSummary = () => {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const balance = income - expense;

    totalIncomeElement.textContent = formatCurrency(income);
    totalExpenseElement.textContent = formatCurrency(expense);
    totalBalanceElement.textContent = formatCurrency(balance);

    // Change balance colour according to value
    totalBalanceElement.style.color =
        balance < 0 ? "var(--red)" : "var(--text)";
};


// 7. Display transactions on the screen

const displayTransactions = () => {

    transactionList.replaceChildren();

    const searchText = searchInput.value.trim().toLowerCase();
    const selectedType = filterType.value;

    const filteredTransactions = transactions.filter(item => {

        const matchesSearch =
            item.description.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText);

        const matchesType =
            selectedType === "all" || item.type === selectedType;

        return matchesSearch && matchesType;
    });

    transactionCount.textContent =
        `${transactions.length} ${transactions.length === 1 ? "entry" : "entries"}`;

    if (filteredTransactions.length === 0) {

        const message = document.createElement("div");
        message.className = "empty-state";

        const icon = document.createElement("div");
        icon.className = "empty-icon";
        icon.textContent = "₹";

        const heading = document.createElement("h3");
        heading.textContent = transactions.length === 0
            ? "No transactions yet"
            : "No matching transactions";

        const paragraph = document.createElement("p");
        paragraph.textContent = transactions.length === 0
            ? "Your transactions will appear here once you add them."
            : "Try another search or change the filter.";

        message.append(icon, heading, paragraph);
        transactionList.appendChild(message);

        return;
    }

    filteredTransactions.forEach(item => {

        const transactionItem = document.createElement("article");
        transactionItem.className = "transaction-item";

        // Left side information

        const info = document.createElement("div");
        info.className = "transaction-info";

        const icon = document.createElement("div");
        icon.className = `transaction-icon ${item.type}`;
        icon.textContent = item.type === "income" ? "↗" : "↘";

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("h4");
        title.textContent = item.description;

        const date = document.createElement("p");
        const formattedDate = new Date(
            item.date + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

        date.textContent = `${item.category} • ${formattedDate}`;

        details.append(title, date);
        info.append(icon, details);

        // Right side amount and delete button

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("span");
        amount.className = `transaction-amount ${item.type}`;

        const sign = item.type === "income" ? "+" : "-";
        amount.textContent = `${sign}${formatCurrency(item.amount)}`;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "✕";
        deleteButton.setAttribute(
            "aria-label",
            `Delete ${item.description}`
        );
        deleteButton.title = "Delete transaction";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        right.append(amount, deleteButton);
        transactionItem.append(info, right);

        transactionList.appendChild(transactionItem);
    });
};


// 8. Add a new transaction

transactionForm.addEventListener("submit", event => {

    event.preventDefault();

    errorMessage.textContent = "";

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate description

    if (!description) {
        errorMessage.textContent =
            "Please enter a transaction description.";
        descriptionInput.focus();
        return;
    }

    // Validate amount

    if (
        amountInput.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        errorMessage.textContent =
            "Please enter a valid amount greater than zero.";
        amountInput.focus();
        return;
    }

    // Validate transaction type

    if (!["income", "expense"].includes(type)) {
        errorMessage.textContent =
            "Please select a valid transaction type.";
        return;
    }

    // Validate date

    if (!date || date > localDate) {
        errorMessage.textContent =
            "Please select a valid date, not a future date.";
        dateInput.focus();
        return;
    }

    // Create transaction object

    const newTransaction = {
        id: crypto.randomUUID(),
        description,
        amount: Math.round(amount * 100) / 100,
        type,
        category,
        date
    };

    // Add transaction to array

    transactions.unshift(newTransaction);

    // Save and update display

    saveTransactions();
    updateSummary();
    displayTransactions();

    // Reset form

    transactionForm.reset();
    dateInput.value = localDate;
    errorMessage.textContent = "";

    descriptionInput.focus();
});


// 9. Delete a transaction

const deleteTransaction = id => {

    transactions = transactions.filter(item => item.id !== id);

    saveTransactions();
    updateSummary();
    displayTransactions();
};


// 10. Search transactions

searchInput.addEventListener("input", () => {
    displayTransactions();
});


// 11. Filter income and expenses

filterType.addEventListener("change", () => {
    displayTransactions();
});


// 12. Dark and light mode

const savedTheme = localStorage.getItem("pennyTrackTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀";
} else {
    themeToggle.textContent = "☾";
}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    const isDarkMode =
        document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDarkMode ? "☀" : "☾";

    localStorage.setItem(
        "pennyTrackTheme",
        isDarkMode ? "dark" : "light"
    );
});


// 13. Initial display when website opens

updateSummary();
displayTransactions();
