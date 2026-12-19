import {
  initialProducts,
  initialCustomers,
  initialOrders
} from "./data/seed-data.js";
import { saveData, getData, removeData } from "./data/storage.js";
import "./modules/auth.js";
import "./modules/customer.js";
import "./modules/order.js"

// TOGGLE MENU FOR TOP NAV
const menuToggle = document.getElementById('menu-toggle');
const closeDrawer = document.getElementById('close-Drawer');
const navDrawer = document.getElementById('nav-Drawer');
const backdrop = document.getElementById('backdrop');

function toggleMenu(isOpen) {
  navDrawer.classList.toggle('open', isOpen);
  backdrop.classList.toggle('active', isOpen);
}
  //toggling between classes to show/hide the menu 
menuToggle.addEventListener('click', () => toggleMenu(true));
closeDrawer.addEventListener('click', () => toggleMenu(false));
backdrop.addEventListener('click', () => toggleMenu(false));

// iNITIALIZING DATA INTO LOCAL STORAGE
function initializeData() {
  if (getData("products").length === 0) {
    saveData("products", initialProducts);
  };
  if (getData("customers").length === 0) {
    saveData("customers", initialCustomers);
  };
  if (getData("orders").length === 0) {
    saveData("orders", initialOrders);
  };
}
initializeData();