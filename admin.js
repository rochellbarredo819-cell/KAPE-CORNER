
"use strict";

/* ==========================================
   KAPE CORNER - ADMIN DASHBOARD
========================================== */

const STORAGE_KEY = "kapeCorner.orders.v1";
const SESSION_KEY = "kapeCorner.session.v1";

const STATUSES = [
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled"
];

const LOCKED = ["Completed", "Cancelled"];

const PRODUCTS = [
  { name: "Brewed Barako", price: 85 },
  { name: "Iced Spanish Latte", price: 120 },
  { name: "Calamansi Cooler", price: 75 },
  { name: "Ube Milk Tea", price: 110 },
  { name: "Pandesal 6", price: 45 },
  { name: "Ensaymada", price: 65 },
  { name: "Ube Cheese Roll", price: 70 },
  { name: "Tapsilog", price: 135 },
  { name: "Longsilog", price: 120 },
  { name: "Chicken Adobo Bowl", price: 140 }
];

const $ = selector => document.querySelector(selector);

function getOrders() {
  try {
    const orders = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
}

function money(amount) {
  return "₱" + Number(amount || 0).toLocaleString(
    "en-PH",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  );
}

function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]
  );
}

/* ==========================================
   DASHBOARD STATISTICS
========================================== */

function updateDashboard() {
  const orders = getOrders();

  const totalOrders = orders.length;

  const pending = orders.filter(
    order => order.status === "Pending"
  ).length;

  const completed = orders.filter(
    order => order.status === "Completed"
  ).length;

  const totalSales = orders
    .filter(order => order.status === "Completed")
    .reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

  $("#totalOrders").textContent = totalOrders;
  $("#pendingOrders").textContent = pending;
  $("#completedOrders").textContent = completed;
  $("#totalSales").textContent = money(totalSales);
  $("#salesReport").textContent = money(totalSales);
}

/* ==========================================
   DISPLAY ORDERS
========================================== */

function displayOrders() {
  const orders = getOrders();
  const table = $("#ordersTable");

  if (!orders.length) {
    table.innerHTML = `
      <tr>
        <td colspan="6">No orders available.</td>
      </tr>
    `;
    return;
  }

  table.innerHTML = orders.map(order => {

    const items = Array.isArray(order.items)
      ? order.items.map(item =>
          `${escapeHTML(item.name)} x ${Number(item.qty || 0)}`
        ).join(", ")
      : "No items";

    const locked = LOCKED.includes(order.status);

    const options = STATUSES.map(status => `
      <option value="${status}"
        ${order.status === status ? "selected" : ""}
        ${locked && order.status !== status ? "disabled" : ""}>
        ${status}
      </option>
    `).join("");

    return `
      <tr>
        <td>${escapeHTML(order.id)}</td>
        <td>${escapeHTML(order.name)}</td>
        <td>${items}</td>
        <td>${money(order.total)}</td>
        <td>
          <span class="status-text">
            ${escapeHTML(order.status)}
          </span>
        </td>
        <td>
          <select
            class="status-select"
            data-id="${escapeHTML(order.id)}"
            ${locked ? "disabled" : ""}
          >
            ${options}
          </select>
        </td>
      </tr>
    `;
  }).join("");
}

/* ==========================================
   CHANGE ORDER STATUS
========================================== */

function changeOrderStatus(id, newStatus) {
  if (!STATUSES.includes(newStatus)) return;

  const orders = getOrders();

  const index = orders.findIndex(
    order => String(order.id) === String(id)
  );

  if (index === -1) return;

  const order = orders[index];

  if (LOCKED.includes(order.status)) {
    alert("This order is already locked.");
    return;
  }

  order.status = newStatus;

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(orders)
  );

  updateDashboard();
  displayOrders();
}

$("#ordersTable").addEventListener("change", event => {
  if (!event.target.matches(".status-select")) return;

  const id = event.target.dataset.id;
  const status = event.target.value;

  changeOrderStatus(id, status);
});

/* ==========================================
   CUSTOMER RECORDS
========================================== */

function displayCustomers() {
  const orders = getOrders();
  const table = $("#customersTable");

  const customers = {};

  orders.forEach(order => {
    const email = order.customerEmail || order.name;

    if (!email) return;

    if (!customers[email]) {
      customers[email] = {
        name: order.name || "Customer",
        totalOrders: 0
      };
    }

    customers[email].totalOrders++;
  });

  const records = Object.values(customers);

  if (!records.length) {
    table.innerHTML = `
      <tr>
        <td colspan="2">No customer records.</td>
      </tr>
    `;
    return;
  }

  table.innerHTML = records.map(customer => `
    <tr>
      <td>${escapeHTML(customer.name)}</td>
      <td>${customer.totalOrders}</td>
    </tr>
  `).join("");
}

/* ==========================================
   DISPLAY PRODUCTS
========================================== */

function displayProducts() {
  const table = $("#productsTable");

  table.innerHTML = PRODUCTS.map(product => `
    <tr>
      <td>${escapeHTML(product.name)}</td>
      <td>${money(product.price)}</td>
    </tr>
  `).join("");
}

/* ==========================================
   LOGOUT
========================================== */

$("#logoutBtn").addEventListener("click", () => {
  const confirmLogout = confirm(
    "Are you sure you want to logout?"
  );

  if (!confirmLogout) return;

  localStorage.removeItem(SESSION_KEY);

  window.location.replace("login.html");
});

/* ==========================================
   INITIALIZE DASHBOARD
========================================== */

function initializeDashboard() {
  const session = JSON.parse(
    localStorage.getItem(SESSION_KEY) || "null"
  );

  if (!session || session.role !== "admin") {
    window.location.replace("login.html");
    return;
  }

  updateDashboard();
  displayOrders();
  displayCustomers();
  displayProducts();
}

initializeDashboard();

/* ==========================================
   AUTOMATIC REFRESH
========================================== */

window.addEventListener("storage", event => {
  if (event.key === STORAGE_KEY) {
    updateDashboard();
    displayOrders();
    displayCustomers();
  }
});
