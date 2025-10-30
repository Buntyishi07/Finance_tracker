const form = document.getElementById("transaction-form");
const transactionList = document.getElementById("transaction-list");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function renderTransactions() {
  transactionList.innerHTML = "";
  transactions.forEach((t, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${t.desc}</td>
      <td>${t.amount}</td>
      <td>${t.type}</td>
      <td>${t.category}</td>
      <td>${t.date}</td>
      <td><button class='delete' onclick='deleteTransaction(${index})'>Delete</button></td>
    `;
    transactionList.appendChild(row);
  });
  updateSummary();
  updateCharts();
}

function updateSummary() {
  const income = transactions.filter(t => t.type === "income").reduce((a,b) => a + +b.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((a,b) => a + +b.amount, 0);
  document.getElementById("total-income").textContent = "₹" + income;
  document.getElementById("total-expense").textContent = "₹" + expense;
  document.getElementById("balance").textContent = "₹" + (income - expense);
}

function deleteTransaction(index) {
  transactions.splice(index, 1);
  saveAndRender();
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const desc = document.getElementById("desc").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;
  transactions.push({ desc, amount, type, category, date });
  saveAndRender();
  form.reset();
});

function saveAndRender() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
  renderTransactions();
}

let pieChart, lineChart;

function updateCharts() {
  const ctxPie = document.getElementById("pieChart").getContext("2d");
  const ctxLine = document.getElementById("lineChart").getContext("2d");

  const categoryTotals = {};
  transactions.forEach(t => {
    if (t.type === "expense") {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    }
  });

  const pieData = {
    labels: Object.keys(categoryTotals),
    datasets: [{ data: Object.values(categoryTotals), backgroundColor: ["#f44336", "#ff9800", "#2196f3", "#9c27b0", "#4caf50"] }]
  };

  const monthlyTotals = {};
  transactions.forEach(t => {
    const month = t.date.slice(0, 7);
    monthlyTotals[month] = monthlyTotals[month] || { income: 0, expense: 0 };
    monthlyTotals[month][t.type] += t.amount;
  });

  const labels = Object.keys(monthlyTotals);
  const lineData = {
    labels,
    datasets: [
      { label: "Income", data: labels.map(m => monthlyTotals[m].income), borderColor: "#4caf50", fill: false },
      { label: "Expense", data: labels.map(m => monthlyTotals[m].expense), borderColor: "#f44336", fill: false }
    ]
  };

  if (pieChart) pieChart.destroy();
  if (lineChart) lineChart.destroy();
  pieChart = new Chart(ctxPie, { type: "pie", data: pieData });
  lineChart = new Chart(ctxLine, { type: "line", data: lineData });
}

renderTransactions();
