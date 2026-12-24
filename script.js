// Split-It — beginner Splitwise clone
// Data is saved in the browser with localStorage, so it stays after refresh.

const STORAGE_KEY = "split-it-data";
const THEME_KEY = "split-it-theme";

// ---------- State ----------
let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.people) && Array.isArray(saved.expenses)) return saved;
  } catch (error) {
    // If saved data is broken, start fresh.
  }
  return { people: ["You"], expenses: [] };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---------- Dark mode ----------
const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️ Light mode" : "🌙 Dark mode";
  localStorage.setItem(THEME_KEY, theme);
}

// Use the saved theme, or the phone/computer setting the first time.
applyTheme(
  localStorage.getItem(THEME_KEY) ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
);

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// ---------- Helpers ----------
const money = (amount) =>
  "₹" + Math.abs(amount).toLocaleString("en-IN", { maximumFractionDigits: 2 });

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

// ---------- Balance calculation ----------
// Positive balance = this person should get money back.
// Negative balance = this person owes money.
function calculateBalances() {
  const balances = {};
  state.people.forEach((person) => (balances[person] = 0));

  state.expenses.forEach((expense) => {
    const share = expense.amount / expense.splitBetween.length;
    balances[expense.paidBy] += expense.amount; // payer gave the full amount
    expense.splitBetween.forEach((person) => {
      balances[person] -= share; // each person owes their share
    });
  });

  return balances;
}

// Turn balances into simple payments: who should pay whom, and how much.
function suggestedPayments(balances) {
  const debtors = [];   // people who owe money
  const creditors = []; // people who should receive money

  Object.entries(balances).forEach(([person, balance]) => {
    const rounded = Math.round(balance * 100) / 100;
    if (rounded < 0) debtors.push({ person, amount: -rounded });
    if (rounded > 0) creditors.push({ person, amount: rounded });
  });

  const payments = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    if (amount > 0.009) {
      payments.push({ from: debtors[i].person, to: creditors[j].person, amount });
    }
    debtors[i].amount -= amount;
    creditors[j].amount -= amount;
    if (debtors[i].amount < 0.01) i++;
    if (creditors[j].amount < 0.01) j++;
  }
  return payments;
}

// ---------- Rendering ----------
function render() {
  renderPeople();
  renderExpenseForm();
  renderBalances();
  renderExpenses();
  saveState();
}

function renderPeople() {
  document.getElementById("peopleList").innerHTML =
    state.people.map((person) => `<span class="chip">${escapeHtml(person)}</span>`).join("");
}

function renderExpenseForm() {
  const payer = document.getElementById("expensePayer");
  payer.innerHTML = state.people
    .map((person) => `<option value="${escapeHtml(person)}">${escapeHtml(person)}</option>`)
    .join("");

  document.getElementById("splitBetween").innerHTML = state.people
    .map(
      (person) => `
        <label>
          <input type="checkbox" value="${escapeHtml(person)}" checked />
          ${escapeHtml(person)}
        </label>`
    )
    .join("");
}

function renderBalances() {
  const balances = calculateBalances();
  const box = document.getElementById("balances");

  if (state.expenses.length === 0) {
    box.innerHTML = `<p class="muted">No expenses yet. Add a person and an expense to start.</p>`;
  } else {
    box.innerHTML = Object.entries(balances)
      .map(([person, balance]) => {
        const text =
          Math.abs(balance) < 0.01
            ? "settled up"
            : balance > 0
              ? `gets back ${money(balance)}`
              : `owes ${money(balance)}`;
        const cls = balance > 0.01 ? "positive" : balance < -0.01 ? "negative" : "muted";
        return `<div class="balance"><span>${escapeHtml(person)}</span><span class="${cls}">${text}</span></div>`;
      })
      .join("");
  }

  const payments = suggestedPayments(balances);
  document.getElementById("suggestions").innerHTML =
    payments.length === 0
      ? `<p class="muted">Everyone is settled up. 🎉</p>`
      : payments
          .map(
            (p) =>
              `<div class="suggestion"><span>${escapeHtml(p.from)} → ${escapeHtml(p.to)}</span><strong>${money(p.amount)}</strong></div>`
          )
          .join("");
}

function renderExpenses() {
  const box = document.getElementById("expenseList");
  if (state.expenses.length === 0) {
    box.innerHTML = `<p class="muted">No expenses added yet.</p>`;
    return;
  }

  box.innerHTML = state.expenses
    .map(
      (expense, index) => `
        <div class="expense">
          <div>
            <strong>${escapeHtml(expense.title)}</strong> — ${money(expense.amount)}
            <small>Paid by ${escapeHtml(expense.paidBy)} · Split between ${expense.splitBetween.map(escapeHtml).join(", ")}</small>
          </div>
          <button type="button" data-delete="${index}" class="danger">Delete</button>
        </div>`
    )
    .join("");

  box.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.expenses.splice(Number(button.dataset.delete), 1);
      render();
    });
  });
}

// ---------- Actions ----------
document.getElementById("personForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("personName");
  const name = input.value.trim();
  if (!name) return;
  if (state.people.some((p) => p.toLowerCase() === name.toLowerCase())) {
    alert("This person is already added.");
    return;
  }
  state.people.push(name);
  input.value = "";
  render();
});

document.getElementById("expenseForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const title = document.getElementById("expenseTitle").value.trim();
  const amount = Number(document.getElementById("expenseAmount").value);
  const paidBy = document.getElementById("expensePayer").value;
  const splitBetween = [...document.querySelectorAll("#splitBetween input:checked")].map(
    (box) => box.value
  );

  if (!title || !(amount > 0) || splitBetween.length === 0) {
    alert("Please add a title, an amount, and select at least one person to split between.");
    return;
  }

  state.expenses.unshift({ title, amount, paidBy, splitBetween });
  event.target.reset();
  render();
});

document.getElementById("demoBtn").addEventListener("click", () => {
  state = {
    people: ["You", "Aarav", "Priya", "Kabir"],
    expenses: [
      { title: "Goa hotel", amount: 8000, paidBy: "You", splitBetween: ["You", "Aarav", "Priya", "Kabir"] },
      { title: "Dinner", amount: 2400, paidBy: "Aarav", splitBetween: ["You", "Aarav", "Priya", "Kabir"] },
      { title: "Cab to airport", amount: 1200, paidBy: "Priya", splitBetween: ["You", "Aarav", "Priya", "Kabir"] },
    ],
  };
  render();
});

document.getElementById("clearBtn").addEventListener("click", () => {
  if (!confirm("Clear all people and expenses?")) return;
  state = { people: ["You"], expenses: [] };
  render();
});

// First render when the page opens.
render();
