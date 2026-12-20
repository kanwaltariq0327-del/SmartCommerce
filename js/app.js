import {
  initialProducts,
  initialCustomers,
  initialOrders
} from "./data/seed-data.js";
import { saveData, getData, removeData } from "./data/storage.js";
import "./modules/auth.js";
import "./modules/customer.js";
import "./modules/order.js";
import "./modules/theme.js";
import "./modules/product.js";
import { initializeDashboard } from "./modules/dashboard.js";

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
initializeDashboard();

function initializeInventory() {
  // Stop if inventory has already been adjusted.
  if (localStorage.getItem("inventoryInitialized") === "true") {
    return;
  }

  const products = getData("products");
  const orders = getData("orders");

  // Calculate the total quantity needed for each product.
  const requiredStock = {};

  orders.forEach((order) => {
    if (["Pending", "Processing", "Delivered"].includes(order.status)) {
      order.items.forEach((item) => {
        requiredStock[item.productId] =
          (requiredStock[item.productId] || 0) + item.quantity;
      });
    }
  });

  // Check that all products have enough stock before changing anything.
  for (const productId in requiredStock) {
    const product = products.find((item) => item.id === productId);

    if (!product) {
      console.error(`Product ${productId} was not found.`);
      return;
    }

    if (product.quantity < requiredStock[productId]) {
      console.error(
        `Not enough stock for ${product.name}. Required: ${requiredStock[productId]}, Available: ${product.quantity}`,
      );
      return;
    }
  }

  // Deduct stock for active orders.
  products.forEach((product) => {
    if (requiredStock[product.id]) {
      product.quantity -= requiredStock[product.id];
    }
  });

  // Record whether inventory has been deducted for each order.
  orders.forEach((order) => {
    order.stockDeducted = ["Pending", "Processing", "Delivered"].includes(
      order.status,
    );
  });

  saveData("products", products);
  saveData("orders", orders);

  // Prevent this adjustment from running again.
  localStorage.setItem("inventoryInitialized", "true");

  console.log("Initial inventory adjustment completed.");
}
initializeInventory();

function initializeOrderStockFlags() {
  const orders = getData("orders");

  let updated = false;

  orders.forEach((order) => {
    if (typeof order.stockDeducted === "undefined") {
      order.stockDeducted = order.status !== "Cancelled";
      updated = true;
    }
  });

  if (updated) {
    saveData("orders", orders);
  }
}

initializeOrderStockFlags();