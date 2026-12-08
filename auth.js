
"use strict";

const SESSION_KEY = "kapeCorner.session.v1";

// ADMIN ACCOUNT
const ADMIN_EMAIL = "admin@kapecorner.com";
const ADMIN_PASSWORD = "KapeCorner123";

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("email")
      .value.trim().toLowerCase();

    const password = document.getElementById("password").value;

    const error = document.getElementById("loginError");

    error.textContent = "";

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

      window.location.href = "admin.html";
      return;
    }

    // CUSTOMER LOGIN
    const users = JSON.parse(
      localStorage.getItem("kapeCorner.users.v1") || "[]"
    );

    const customer = users.find(user =>
      user.email?.toLowerCase() === email &&
      user.password === password
    );

    if (customer) {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: customer.name,
        email: customer.email,
        role: "customer"
      }));

      window.location.href = "index.html";
      return;
    }

    // INVALID LOGIN
    error.textContent = "Incorrect email or password.";
  });
}
