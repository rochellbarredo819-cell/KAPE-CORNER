"use strict";

/* ==========================================
   KAPE CORNER - SCRIPT.JS
========================================== */

const STORAGE_KEY = "kapeCorner.orders.v1";
const CART_KEY = "kapeCorner.cart.v1";
const SESSION_KEY = "kapeCorner.session.v1";

const DELIVERY_FEE = 40;
const MAX_QTY = 20;

const STATUSES = [
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled"
];

const LOCKED = ["Completed", "Cancelled"];

const $ = (selector) => document.querySelector(selector);

const FALLBACK_IMAGE =
  "https://placehold.co/600x400/f3eadb/5b3f2b?text=Kape+Corner";

/* ==========================================
   MENU PRODUCTS
========================================== */

const MENU = [
  {
    id: "d1",
    name: "Ube Latte",
    category: "Drinks",
    price: 120,
    description: "Creamy coffee with delicious ube flavor.",
    image: "ube-latte.jpeg"
  },
  {
    id: "d2",
    name: "Kapeng Barako",
    category: "Drinks",
    price: 85,
    description: "Traditional strong Filipino coffee.",
    image: "kapeng-barako.jpeg"
  },
  {
    id: "d3",
    name: "caramel-iced-coffee",
    category: "Drinks",
    price: 130,
    description: "Refreshing iced coffee with caramel.",
    image: "caramel-iced-coffee.jpeg"
  },
  {
    id: "d4",
    name: "calamansi cooler",
    category: "Drinks",
    price: 75,
    description: "Refreshing Filipino calamansi drink.",
    image: "calamansi-cooler.jpeg"
  },
  {
    id: "b1",
    name: "Ensaymada",
    category: "Bread & Pastry",
    price: 55,
    description: "Soft Filipino bread topped with cheese.",
    image: "ensaymada.jpeg"
  },
  {
    id: "b2",
    name: "Pandesal (6 pcs)",
    category: "Bread & Pastry",
    price: 45,
    description: "Freshly baked Filipino bread.",
    image: "pandesal.jpeg"
  },
  {
    id: "b3",
    name: "Ube Cheese Roll",
    category: "Bread & Pastry",
    price: 65,
    description: "Soft ube bread with creamy cheese.",
    image: "ube-cheese-roll.jpeg"
  },
  {
    id: "b4",
    name: "Banana Bread Slice",
    category: "Bread & Pastry",
    price: 50,
    description: "Moist and freshly baked banana bread.",
    image: "banana-bread.jpeg"
  },
  {
    id: "m1",
    name: "Tapsilog",
    category: "Meals",
    price: 145,
    description: "Beef tapa, garlic rice, and egg.",
    image: "tapsilog.jpeg"
  },
  {
    id: "m2",
    name: "Longsilog",
    category: "Meals",
    price: 135,
    description: "Filipino longganisa with rice and egg.",
    image: "longsilog.jpeg"
  },
  {
    id: "m3",
    name: "Chicken Sandwich",
    category: "Meals",
    price: 110,
    description: "Delicious chicken sandwich.",
    image: "chicken-sandwich.jpeg"
  },
  {
    id: "m4",
    name: "Pancit Canton",
    category: "Meals",
    price: 100,
    description: "Filipino-style stir-fried noodles.",
    image: "pancit-canton.jpeg"
  }
];

/* ==========================================
   STORAGE
========================================== */

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

let cart = readStorage(CART_KEY);
let orders = readStorage(STORAGE_KEY);
let editingOrderId = null;

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function saveOrders() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

/* ==========================================
   GENERAL FUNCTIONS
========================================== */

function peso(amount) {
  return "₱" + Number(amount || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function generateReference() {
  const date = new Date();

  const datePart =
    date.getFullYear().toString() +
    String(date.getMonth() + 1).padStart(2, "0") +
    String(date.getDate()).padStart(2, "0");

  return "KC-" + datePart + "-" +
    Math.floor(1000 + Math.random() * 9000);
}

function showToast(message, bad = false) {
  const toast = $("#toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.toggle("bad", bad);
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function getOrderType() {
  return $('input[name="type"]:checked')?.value || "Pickup";
}

function getSubtotal(items) {
  return items.reduce((total, item) => {
    return total + Number(item.price) * Number(item.qty);
  }, 0);
}

function imageHTML(item, className) {
  const image = escapeHTML(item.image || FALLBACK_IMAGE);
  const name = escapeHTML(item.name);

  return `
    <img
      src="${image}"
      alt="${name}"
      class="${className}"
      loading="lazy"
      onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
    >
  `;
}

/* ==========================================
   MENU DISPLAY
========================================== */

function renderMenu() {
  const grid = $("#menuGrid");
  if (!grid) return;

  const search = ($("#menuSearch")?.value || "")
    .toLowerCase()
    .trim();

  const filter = $("#menuFilter")?.value || "all";

  const filtered = MENU.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search) ||
      item.description.toLowerCase().includes(search);

    const matchesCategory =
      filter === "all" || item.category === filter;

    return matchesSearch && matchesCategory;
  });

  grid.innerHTML = filtered.map(item => `
    <article class="card">
      ${imageHTML(item, "menu-image")}

      <div class="card-body">
        <span class="cat">${escapeHTML(item.category)}</span>
        <h3>${escapeHTML(item.name)}</h3>
        <p>${escapeHTML(item.description)}</p>
        <span class="price">${peso(item.price)}</span>

        <button
          class="btn btn-primary btn-sm"
          type="button"
          data-add="${escapeHTML(item.id)}">
          Add to cart
        </button>
      </div>
    </article>
  `).join("");

  if ($("#menuEmpty")) {
    $("#menuEmpty").hidden = filtered.length !== 0;
  }
}

/* ==========================================
   CART FUNCTIONS
========================================== */

function addToCart(id) {
  const product = MENU.find(item => item.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    if (existing.qty >= MAX_QTY) {
      showToast("Maximum quantity is 20.", true);
      return;
    }

    existing.qty++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1
    });
  }

  saveCart();
  renderCart();

  showToast(product.name + " added to cart!");
}

function changeQuantity(id, amount) {
  const item = cart.find(product => product.id === id);
  if (!item) return;

  item.qty += amount;

  if (item.qty <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  if (item.qty > MAX_QTY) {
    item.qty = MAX_QTY;
    showToast("Maximum quantity is 20.", true);
  }

  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);

  saveCart();
  renderCart();

  showToast("Item removed from cart.");
}

function updateTotal() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  if ($("#orderCount")) {
    $("#orderCount").textContent = count;
  }
}

function renderCart() {
  const box = $("#cartBox");
  if (!box) return;

  if (cart.length === 0) {
    box.innerHTML = `
      <p class="empty">
        Your cart is empty. Browse the menu to add items.
      </p>
    `;

    updateTotal();
    return;
  }

  const subtotal = getSubtotal(cart);
  const delivery = getOrderType() === "Delivery"
    ? DELIVERY_FEE
    : 0;

  box.innerHTML = `
    ${cart.map(item => `
      <div class="cart-line">
        ${imageHTML(item, "cart-image")}

        <div class="info">
          <strong>${escapeHTML(item.name)}</strong>
          <p>${peso(item.price)}</p>
        </div>

        <div class="qty">
          <button type="button"
            data-minus="${escapeHTML(item.id)}">−</button>

          <span>${item.qty}</span>

          <button type="button"
            data-plus="${escapeHTML(item.id)}">+</button>
        </div>

        <button
          type="button"
          class="btn btn-danger btn-sm"
          data-remove="${escapeHTML(item.id)}">
          Remove
        </button>
      </div>
    `).join("")}

    <div class="totals">
      <span>Subtotal</span>
      <strong>${peso(subtotal)}</strong>

      <span>Delivery fee</span>
      <strong>${peso(delivery)}</strong>

      <span class="grand">Total</span>
      <strong class="grand">${peso(subtotal + delivery)}</strong>
    </div>
  `;

  updateTotal();
}

/* ==========================================
   DELIVERY ADDRESS
========================================== */

function updateDelivery() {
  const isDelivery = getOrderType() === "Delivery";

  if ($("#addressField")) {
    $("#addressField").hidden = !isDelivery;
  }

  if ($("#custAddress")) {
    $("#custAddress").required = isDelivery;
  }

  renderCart();
}

/* ==========================================
   FORM VALIDATION
========================================== */

function clearErrors() {
  document.querySelectorAll(".error").forEach(error => {
    error.textContent = "";
  });

  document.querySelectorAll(".invalid").forEach(input => {
    input.classList.remove("invalid");
  });
}

function setError(input, message, errorId) {
  if (!input) return;

  input.classList.add("invalid");

  const error = $("#" + errorId);
  if (error) {
    error.textContent = message;
  }
}

function validateOrder() {
  clearErrors();

  let valid = true;

  const name = $("#custName");
  const phone = $("#custPhone");
  const address = $("#custAddress");

  if (!name || name.value.trim().length < 2) {
    setError(name, "Please enter your full name.", "err-name");
    valid = false;
  }

  const cleanPhone = phone
    ? phone.value.replace(/[\s-]/g, "")
    : "";

  if (!/^09\d{9}$/.test(cleanPhone)) {
    setError(
      phone,
      "Enter a valid 11-digit mobile number.",
      "err-phone"
    );
    valid = false;
  }

  if (
    getOrderType() === "Delivery" &&
    (!address || address.value.trim().length < 5)
  ) {
    setError(
      address,
      "Please enter your complete delivery address.",
      "err-address"
    );

    valid = false;
  }

  if (cart.length === 0) {
    showToast("Please add items to your cart first.", true);
    valid = false;
  }

  return valid;
}

/* ==========================================
   PLACE ORDER
========================================== */

function placeOrder(event) {
  event.preventDefault();

  if (!validateOrder()) return;

  const session = getSession();

  if (!session || session.role !== "customer" || !session.email) {
    showToast("Please log in again.", true);
    window.location.href = "login.html";
    return;
  }

  const type = getOrderType();
  const subtotal = getSubtotal(cart);

  const deliveryFee = type === "Delivery"
    ? DELIVERY_FEE
    : 0;

  const order = {
    id: generateReference(),
    customerEmail: session.email,
    name: $("#custName").value.trim(),
    phone: $("#custPhone").value.trim(),
    address: type === "Delivery"
      ? $("#custAddress").value.trim()
      : "",
    type,
    payment: $("#custPayment").value,
    notes: $("#custNotes").value.trim(),
    items: cart.map(item => ({ ...item })),
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    status: "Pending",
    date: new Date().toISOString()
  };

  orders.unshift(order);
  saveOrders();

  cart = [];
  saveCart();

  renderCart();
  renderRecords();
  showConfirmation(order);

  $("#orderForm").reset();
  updateDelivery();

  showToast("Your order has been placed!");
}

/* ==========================================
   ORDER CONFIRMATION
========================================== */

function showConfirmation(order) {
  const section = $("#confirmation");
  const box = $("#confirmBox");

  if (!section || !box) return;

  section.hidden = false;

  box.innerHTML = `
    <h3>Thank you, ${escapeHTML(order.name)}!</h3>

    <p>Your order has been successfully placed.</p>

    <p><strong>Reference:</strong> ${escapeHTML(order.id)}</p>
    <p><strong>Order type:</strong> ${escapeHTML(order.type)}</p>
    <p><strong>Payment:</strong> ${escapeHTML(order.payment)}</p>
    <p><strong>Status:</strong> Pending</p>

    <h3>Order summary</h3>

    <ul class="summary-list">
      ${order.items.map(item => `
        <li>
          ${escapeHTML(item.name)} × ${item.qty}
          — ${peso(item.price * item.qty)}
        </li>
      `).join("")}
    </ul>

    <p>Subtotal: ${peso(order.subtotal)}</p>
    <p>Delivery fee: ${peso(order.deliveryFee)}</p>
    <p class="grand">Total: ${peso(order.total)}</p>

    <a href="#records" class="btn btn-primary">
      Track my order
    </a>
  `;

  section.scrollIntoView({ behavior: "smooth" });
}

/* ==========================================
   MY ORDERS
========================================== */

function renderRecords() {
  const box = $("#recordsList");
  if (!box) return;

  const session = getSession();
  if (!session) return;

  const search = ($("#searchBox")?.value || "")
    .toLowerCase().trim();

  const filter = $("#statusFilter")?.value || "all";

  const filtered = orders.filter(order => {
    const matchesCustomer =
      session.role === "admin" ||
      String(order.customerEmail || "").toLowerCase() ===
      String(session.email || "").toLowerCase();

    const matchesSearch =
      String(order.name || "").toLowerCase().includes(search) ||
      String(order.id || "").toLowerCase().includes(search);

    const matchesStatus =
      filter === "all" || order.status === filter;

    return matchesCustomer && matchesSearch && matchesStatus;
  });

  if (filtered.length === 0) {
    box.innerHTML = `
      <div class="panel empty">
        No orders found.
      </div>
    `;
    return;
  }

  box.innerHTML = filtered.map(order => {
    const locked = LOCKED.includes(order.status);

    return `
      <article class="card record">
        <h3>${escapeHTML(order.name)}</h3>

        <p><strong>Reference:</strong> ${escapeHTML(order.id)}</p>
        <p><strong>Date:</strong> ${new Date(order.date).toLocaleString("en-PH")}</p>
        <p><strong>Order type:</strong> ${escapeHTML(order.type)}</p>
        <p><strong>Payment:</strong> ${escapeHTML(order.payment)}</p>
        <p><strong>Mobile:</strong> ${escapeHTML(order.phone)}</p>

        ${order.address ? `
          <p><strong>Address:</strong> ${escapeHTML(order.address)}</p>
        ` : ""}

        <h4>Items</h4>
        <ul class="summary-list">
          ${(order.items || []).map(item => `
            <li>${escapeHTML(item.name)} × ${item.qty}</li>
          `).join("")}
        </ul>

        <p><strong>Total:</strong> ${peso(order.total)}</p>

        <p>
          <strong>Status:</strong>
          <span class="status ${escapeHTML(order.status)}">
            ${escapeHTML(order.status)}
          </span>
        </p>

        ${session.role === "admin" && !locked ? `
          <div class="field">
            <label>Update status</label>
            <select data-status="${escapeHTML(order.id)}">
              ${STATUSES.map(status => `
                <option value="${status}"
                  ${order.status === status ? "selected" : ""}>
                  ${status}
                </option>
              `).join("")}
            </select>
          </div>
        ` : ""}

        <div class="row">
          <button type="button" class="btn btn-sm"
            data-view="${escapeHTML(order.id)}">
            View / Edit
          </button>

          ${session.role === "admin" && !locked ? `
            <button type="button" class="btn btn-danger btn-sm"
              data-cancel="${escapeHTML(order.id)}">
              Cancel
            </button>
          ` : ""}

          ${session.role === "admin" ? `
            <button type="button" class="btn btn-danger btn-sm"
              data-delete="${escapeHTML(order.id)}">
              Delete
            </button>
          ` : ""}
        </div>
      </article>
    `;
  }).join("");
}
/* ==========================================
   UPDATE STATUS
========================================== */

function updateStatus(id, status) {
  const order = orders.find(item => item.id === id);
  if (!order) return;

  if (LOCKED.includes(order.status)) {
    showToast("This order can no longer be updated.", true);
    return;
  }

  if (!STATUSES.includes(status)) return;

  order.status = status;

  saveOrders();
  renderRecords();

  showToast("Order status updated to " + status + ".");
}

/* ==========================================
   CANCEL ORDER
========================================== */

function cancelOrder(id) {
  const order = orders.find(item => item.id === id);

  if (!order || LOCKED.includes(order.status)) return;

  if (!confirm("Are you sure you want to cancel this order?")) {
    return;
  }

  order.status = "Cancelled";

  saveOrders();
  renderRecords();

  showToast("Order cancelled.");
}

/* ==========================================
   DELETE ORDER
========================================== */

function deleteOrder(id) {
  const session = getSession();

  const order = orders.find(item => item.id === id);

  if (
    !session ||
    !order ||
    String(order.customerEmail || "").toLowerCase() !==
    String(session.email || "").toLowerCase()
  ) {
    return;
  }

  if (!confirm("Permanently delete this order?")) return;

  orders = orders.filter(item => item.id !== id);

  saveOrders();
  renderRecords();

  showToast("Order deleted.");
}

/* ==========================================
   VIEW / EDIT ORDER
========================================== */

function viewOrder(id) {
  const session = getSession();

  const order = orders.find(item => item.id === id);

  if (!order || !session) return;

  if (
    String(order.customerEmail || "").toLowerCase() !==
    String(session.email || "").toLowerCase()
  ) {
    return;
  }

  const dialog = $("#detailsDialog");
  if (!dialog) return;

  editingOrderId = id;

  $("#dlgItems").innerHTML = `
    <div class="panel">

      <p>
        <strong>Reference:</strong>
        ${escapeHTML(order.id)}
      </p>

      <p>
        <strong>Status:</strong>
        ${escapeHTML(order.status)}
      </p>

      <ul class="summary-list">
        ${(order.items || []).map(item => `
          <li>
            ${escapeHTML(item.name)} × ${item.qty}
          </li>
        `).join("")}
      </ul>

      <p>
        <strong>Total:</strong>
        ${peso(order.total)}
      </p>

    </div>
  `;

  $("#editName").value = order.name || "";
  $("#editPhone").value = order.phone || "";
  $("#editNotes").value = order.notes || "";

  const locked = LOCKED.includes(order.status);

  $("#editName").disabled = locked;
  $("#editPhone").disabled = locked;
  $("#editNotes").disabled = locked;
  $("#dlgSave").hidden = locked;

  clearErrors();

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  }
}

/* ==========================================
   SAVE EDIT
========================================== */

function saveEdit(event) {
  event.preventDefault();

  const session = getSession();

  const order = orders.find(item => item.id === editingOrderId);

  if (!order || !session || LOCKED.includes(order.status)) {
    return;
  }

  if (
    String(order.customerEmail || "").toLowerCase() !==
    String(session.email || "").toLowerCase()
  ) {
    return;
  }

  clearErrors();

  let valid = true;

  const name = $("#editName");
  const phone = $("#editPhone");

  if (name.value.trim().length < 2) {
    setError(
      name,
      "Enter a valid full name.",
      "err-editName"
    );

    valid = false;
  }

  const cleanPhone = phone.value.replace(/[\s-]/g, "");

  if (!/^09\d{9}$/.test(cleanPhone)) {
    setError(
      phone,
      "Enter a valid 11-digit number.",
      "err-editPhone"
    );

    valid = false;
  }

  if (!valid) return;

  order.name = name.value.trim();
  order.phone = phone.value.trim();
  order.notes = $("#editNotes").value.trim();

  saveOrders();
  renderRecords();

  $("#detailsDialog").close();

  showToast("Order details updated.");
}

/* ==========================================
   SAMPLE ORDERS
========================================== */

function loadSampleOrders() {
  const session = getSession();

  if (!session || session.role !== "customer") {
    showToast("Please log in first.", true);
    return;
  }

  const customerOrders = orders.filter(order =>
    String(order.customerEmail || "").toLowerCase() ===
    String(session.email || "").toLowerCase()
  );

  if (customerOrders.length > 0) {
    showToast("You already have orders.", true);
    return;
  }

  const now = new Date();

  orders.unshift(
    {
      id: generateReference(),
      customerEmail: session.email,
      name: "Juan Dela Cruz",
      phone: "09123456789",
      address: "",
      type: "Pickup",
      payment: "Cash",
      notes: "",
      items: [
        {
          id: "d1",
          name: "Ube Latte",
          price: 120,
          qty: 2
        },
        {
          id: "b2",
          name: "Pandesal (6 pcs)",
          price: 45,
          qty: 1
        }
      ],
      subtotal: 285,
      deliveryFee: 0,
      total: 285,
      status: "Pending",
      date: now.toISOString()
    },
    {
      id: generateReference(),
      customerEmail: session.email,
      name: "Maria Santos",
      phone: "09987654321",
      address: "Malolos, Bulacan",
      type: "Delivery",
      payment: "GCash",
      notes: "Please handle with care.",
      items: [
        {
          id: "m1",
          name: "Tapsilog",
          price: 145,
          qty: 1
        },
        {
          id: "d3",
          name: "Caramel Iced Coffee",
          price: 130,
          qty: 1
        }
      ],
      subtotal: 275,
      deliveryFee: 40,
      total: 315,
      status: "Preparing",
      date: new Date(now.getTime() - 3600000).toISOString()
    }
  );

  saveOrders();
  renderRecords();

  showToast("Sample orders loaded!");
}

/* ==========================================
   EVENT LISTENERS
========================================== */

function initializeApp() {
  const session = getSession();

  if (
    !session ||
    !["admin", "customer"].includes(session.role)
  ) {
    window.location.replace("login.html");
    return;
  }

  const requiredElements = [
    "#menuGrid",
    "#menuSearch",
    "#menuFilter",
    "#cartBox",
    "#orderForm",
    "#recordsList"
  ];

  const missing = requiredElements.filter(selector => !$(selector));

  if (missing.length) {
    console.error("Missing HTML elements:", missing);
    return;
  }

  $("#menuSearch").addEventListener("input", renderMenu);
  $("#menuFilter").addEventListener("change", renderMenu);

  $("#menuGrid").addEventListener("click", event => {
    const button = event.target.closest("[data-add]");
    if (button && session.role === "customer") {
      addToCart(button.dataset.add);
    }
  });

  $("#cartBox").addEventListener("click", event => {
    if (session.role !== "customer") return;

    const plus = event.target.closest("[data-plus]");
    const minus = event.target.closest("[data-minus]");
    const remove = event.target.closest("[data-remove]");

    if (plus) changeQuantity(plus.dataset.plus, 1);
    if (minus) changeQuantity(minus.dataset.minus, -1);
    if (remove) removeFromCart(remove.dataset.remove);
  });

  document.querySelectorAll('input[name="type"]').forEach(radio => {
    radio.addEventListener("change", updateDelivery);
  });

  $("#orderForm").addEventListener("submit", placeOrder);

  if ($("#searchBox")) {
    $("#searchBox").addEventListener("input", renderRecords);
  }

  if ($("#statusFilter")) {
    $("#statusFilter").addEventListener("change", renderRecords);
  }

  $("#recordsList").addEventListener("click", event => {
    const view = event.target.closest("[data-view]");
    const cancel = event.target.closest("[data-cancel]");
    const del = event.target.closest("[data-delete]");

    if (view) viewOrder(view.dataset.view);
    if (cancel) cancelOrder(cancel.dataset.cancel);
    if (del) deleteOrder(del.dataset.delete);
  });

  $("#recordsList").addEventListener("change", event => {
    const select = event.target.closest("[data-status]");
    if (select && session.role === "admin") {
      updateStatus(select.dataset.status, select.value);
    }
  });

  if ($("#editForm")) {
    $("#editForm").addEventListener("submit", saveEdit);
  }

  if ($("#dlgClose")) {
    $("#dlgClose").addEventListener("click", () => {
      $("#detailsDialog").close();
    });
  }

  if ($("#loadSample") && session.role === "customer") {
    $("#loadSample").addEventListener("click", loadSampleOrders);
  }

  renderMenu();
  renderCart();
  renderRecords();
  updateDelivery();

  console.log("Kape Corner system initialized successfully!");
}

/* ==========================================
   START APPLICATION
========================================== */

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp);
} else {
  initializeApp();
}
