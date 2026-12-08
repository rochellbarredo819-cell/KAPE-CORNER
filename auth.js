
"use strict";

const SESSION_KEY = "kapeCorner.session.v1";
const USERS_KEY = "kapeCorner.users.v1";

const ADMIN_EMAIL = "admin@kapecorner.com";
const ADMIN_PASSWORD = "KapeCorner123";

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value
      .trim()
      .toLowerCase();

    const password = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    error.textContent = "";

    // Check empty fields
    if (!email || !password) {
      error.textContent = "Please enter your email and password.";
      return;
    }

    // ADMIN LOGIN
    if (
      email === ADMIN_EMAIL &&
      password === ADMIN_PASSWORD
    ) {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: "Administrator",
        email: ADMIN_EMAIL,
        role: "admin"
      }));

      window.location.replace("admin.html");
      return;
    }

    // CUSTOMER LOGIN
    let users = [];

    try {
      users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");

      if (!Array.isArray(users)) {
        users = [];
      }
    } catch (e) {
      users = [];
    }

    const customer = users.find(user =>
      user &&
      typeof user.email === "string" &&
      user.email.trim().toLowerCase() === email &&
      user.password === password
    );

    if (customer) {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: customer.name || "Customer",
        email: customer.email,
        role: "customer"
      }));

      window.location.replace("index.html");
      return;
    }

    error.textContent = "Incorrect email or password.";
  });
}
