import {
  initialProducts,
  initialCustomers,
  initialOrders
} from "./data/seed-data.js";

import { saveData, getData } from "./data/storage.js";

// TOGGLE MENU FOR TOP NAV
const menuToggle = document.getElementById('menuToggle');
const closeDrawer = document.getElementById('closeDrawer');
const navDrawer = document.getElementById('navDrawer');
const backdrop = document.getElementById('backdrop');

function toggleMenu(isOpen) {
  navDrawer.classList.toggle('open', isOpen);
  backdrop.classList.toggle('active', isOpen);
}

menuToggle.addEventListener('click', () => toggleMenu(true));
closeDrawer.addEventListener('click', () => toggleMenu(false));
backdrop.addEventListener('click', () => toggleMenu(false));

// TOGGLE BUTTON FOR SIDEBAR
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");
const mainContent = document.getElementById("main-content");

sidebarToggle.addEventListener("click", () => {
  sidebar.classList.toggle("closed");

  const isOpen = !sidebar.classList.contains("closed");

  sidebarToggle.setAttribute("aria-expanded", isOpen);
  sidebarToggle.setAttribute(
    "aria-label",
    isOpen ? "Close sidebar" : "Open sidebar"
  );

  mainContent.classList.toggle("expanded", !isOpen);
});

// if(localStorage.getItem("product") === null){
//     saveData("products", initialProducts)
// }

// const products = getData("products");
