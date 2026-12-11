"use strict";

const SESSION_KEY = "kapeCorner.session.v1";

const LOGIN_EMAIL = "admin@kapecorner.com";
const LOGIN_PASSWORD = "KapeCorner123";

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("email")
      .value.trim().toLowerCase();

    const password = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    error.textContent = "";

    if (
      email === LOGIN_EMAIL &&
      password === LOGIN_PASSWORD
    ) {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: "Customer",
        email: LOGIN_EMAIL,
        role: "customer"
      }));

      window.location.href = "index.html";
    } else {
      error.textContent = "Incorrect email or password.";
    }
  });
}
