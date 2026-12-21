import {
  saveData,
  getData,
  removeData,
  saveSession,
  removeSession,
  getSession,
} from "../data/storage.js";

// VISIBILITY BUTTONS
const loginSection = document.getElementById("login-section");
const registerSection = document.getElementById("register-section");
const showLoginBtn = document.getElementById("show-login");
const showRegisterBtn = document.getElementById("show-register");
const dashboardSection = document.getElementById("dashboard-section");

// adding event listeners for the visibility of each tab
loginSection.classList.add("show");
showRegisterBtn.addEventListener("click", () => {
  registerSection.classList.add("show");
  loginSection.classList.remove("show");
});
showLoginBtn.addEventListener("click", () => {
  loginSection.classList.add("show");
  registerSection.classList.remove("show");
});

// ERROR MESSAGE
function showError(input, msg) {
  const errorElement = document.getElementById(`${input.id}-error`);
  errorElement.textContent = msg;
  input.classList.add("input-error");
}

function hideError(input) {
  const errorElement = document.getElementById(`${input.id}-error`);
  errorElement.textContent = "";
  input.classList.remove("input-error");
}

// SHOW/HIDE PASSWORD
const passwordToggleBtn = document.querySelectorAll(".toggle-password");

passwordToggleBtn.forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.target; //select the target id for the password input
    const targetInput = document.getElementById(targetId);

    if (targetInput.type === "password") {
      targetInput.type = "text";
      button.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
    } else {
      targetInput.type = "password";
      button.innerHTML = '<i class="fa-regular fa-eye"></i>';
    }
  });
});

dashboardSection.classList.remove("active");
// REGISTRATION FORM SUBMISSION & VALIDATION
const registerForm = document.getElementById("register-form");

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("register-name");
  const email = document.getElementById("register-email");
  const password = document.getElementById("register-password");
  const confirmPassword = document.getElementById("confirm-password");
  let isValid = true;

  //Clear previous error message
  [name, email, password, confirmPassword].forEach(hideError);
  //condition to check input is valid or not
  if (name.value.trim() === "") {
    showError(name, "Enter your Full Name");
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email.value.trim() === "" || !emailPattern.test(email.value.trim())) {
    showError(email, "Enter valid email (username@email.com)");
    isValid = false;
  }
  if (password.value.trim() === "" || password.value.length < 4) {
    showError(
      password,
      "Enter password, password can not be less than 4 characters",
    );
    isValid = false;
  }
  if (confirmPassword.value !== password.value) {
    showError(confirmPassword, "Passwords does not match");
    isValid = false;
  }
  if (isValid) {
    //get users from data
    const users = getData("users");
    // checking the registered email already exists
    const existingUser = users.find((user) => {
      return user.email.toLowerCase() === email.value.trim().toLowerCase();
    });
    if (existingUser) {
      showError(email, "email already exists");
    } else {
      // create new user
      const newUser = {
        id: `user_${Date.now()}`,
        name: name.value.trim(),
        email: email.value.trim().toLowerCase(),
        password: password.value,
      };
      users.push(newUser);
      saveData("users", users);
      registerForm.reset();
      // CREATE SESSION FOR NEW USER
      const session = {
        userId: newUser.id,
        name: newUser.name,
        email: newUser.email,
      };

      // REMEMBER ME FUNCTIONALITY
      const rememberMe = document.getElementById("remember-me");

      if (rememberMe.checked) {
        saveData("session", session);
        removeSession("session");
      } else {
        saveSession("session", session);
        removeData("session");
      }

      //show dashboard
      const authContainer = document.querySelector(".auth-container");
      const welcomeMessage = document.getElementById("welcome-message");

      authContainer.classList.add("hide");
      dashboardSection.classList.add("active");
      dashboardSection.classList.add("show");
      welcomeMessage.textContent = `Welcome, ${newUser.name}!`;
    }
  }
});

// LOGIN FORM SUBMISSION & VALIDATION
const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const loginEmail = document.getElementById("login-email");
  const loginPassword = document.getElementById("login-password");

  [loginEmail, loginPassword].forEach(hideError);
  const users = getData("users");

  // finding user by email
  const existingUser = users.find((user) => {
    return user.email.toLowerCase() === loginEmail.value.trim().toLowerCase();
  });

  if (!existingUser) {
    showError(loginEmail, "User does not exist!");
    return;
  }

  // Check password of that same user
  if (existingUser.password !== loginPassword.value) {
    showError(loginPassword, "Invalid password, please try again!");
    return;
  }

  const session = {
    userId: existingUser.id,
    name: existingUser.name,
    email: existingUser.email,
  };

  // remember me button functionality
  const rememberMe = document.getElementById("remember-me");
  if (rememberMe.checked) {
    saveData("session", session);
    removeSession("session");
  } else {
    saveSession("session", session);
    removeData("session");
  }

  //show dashboard
  const authContainer = document.querySelector(".auth-container");
  const welcomeMessage = document.getElementById("welcome-message");

  authContainer.classList.add("hide");
  dashboardSection.classList.add("active");
  dashboardSection.classList.add("show");
  welcomeMessage.textContent = `Welcome, ${existingUser.name}!`;
});

//CHECKING SESSION WHEN PAGE LOADS
const savedSession =
  getData("session").length !== 0 ? getData("session") : getSession("session");
const authContainer = document.querySelector(".auth-container");
const welcomeMessage = document.getElementById("welcome-message");
if (!Array.isArray(savedSession) && savedSession.userId) {
  authContainer.classList.add("hide");
  dashboardSection.classList.add("active");
  dashboardSection.classList.add("show");
  welcomeMessage.textContent = `Welcome, ${savedSession.name}!`;
} else {
  authContainer.classList.remove("hide");
  dashboardSection.classList.remove("active");
  dashboardSection.classList.remove("show");
}

// IMPLEMENTING LOGOUT
const logoutBtn = document.getElementById("logout-btn");
logoutBtn.addEventListener("click", () => {
  removeData("session");
  removeSession("session");
  dashboardSection.classList.remove("active");
  dashboardSection.classList.remove("show");
  authContainer.classList.remove("hide");
  loginForm.reset();
});
