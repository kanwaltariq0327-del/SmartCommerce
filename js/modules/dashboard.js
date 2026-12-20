import { getData } from "../data/storage.js";

// UPDATE DASHBOARD STATISTICS
export function updateDashboardStats() {
  const products = getData("products");
  const customers = getData("customers");
  const orders = getData("orders");

  // Only delivered orders count as revenue
  const revenue = orders
    .filter((order) => order.status === "Delivered")
    .reduce((total, order) => total + Number(order.total), 0);

  document.querySelector("#dashboard-revenue").textContent =
    `$${revenue.toFixed(2)}`;

  document.querySelector("#dashboard-orders").textContent = orders.length;
  document.querySelector("#dashboard-customers").textContent = customers.length;
  document.querySelector("#dashboard-products").textContent = products.length;
}

// DISPLAY RECENT ORDERS
export function displayRecentOrders() {
  const orders = getData("orders");
  const customers = getData("customers");

  const recentOrders = orders
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const tableBody = document.querySelector("#recent-orders-body");

  if (recentOrders.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">
          No orders yet. New orders will appear here.
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = recentOrders.map((order) => {
    const customer = customers.find(
      (customer) => customer.id === order.customerId,
    );

    return `
      <tr>
        <td>${order.id}</td>
        <td>${customer ? customer.name : "Unknown"}</td>
        <td>${order.date}</td>
        <td>$${Number(order.total).toFixed(2)}</td>
        <td>${order.status}</td>
      </tr>
    `;
  }).join('');
}

// DISPLAY TOP-SELLING PRODUCTS
export function displayTopProducts() {
  const orders = getData("orders");
  const topProductsList = document.querySelector("#top-products-list");

  const productSales = {};

  orders.forEach((order) => {
    if (order.status === "Cancelled") return;

    order.items.forEach((item) => {
      const productId = item.productId;

      if (!productSales[productId]) {
        productSales[productId] = {
          name: item.name,
          quantity: 0,
        };
      }

      productSales[productId].quantity += Number(item.quantity);
    });
  });

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  topProductsList.innerHTML = "";

  if (topProducts.length === 0) {
    topProductsList.textContent = "No sales data available yet.";
    return;
  }

  topProducts.forEach((product) => {
    const productItem = document.createElement("div");
    productItem.classList.add("top-product-item");

    const productName = document.createElement("span");
    productName.textContent = product.name;

    const productQuantity = document.createElement("strong");
    productQuantity.textContent = `${product.quantity} sold`;

    productItem.append(productName, productQuantity);
    topProductsList.appendChild(productItem);
  });
}

// DISPLAY NEW CUSTOMERS
export function displayNewCustomers() {
  const customers = getData("customers");
  const newCustomersList = document.querySelector("#new-customers-list");

  const recentCustomers = [...customers].reverse().slice(0, 5);

  if (recentCustomers.length === 0) {
    newCustomersList.innerHTML = `
      <p class="empty-state">No customers yet.</p>
    `;
    return;
  }

  newCustomersList.innerHTML = recentCustomers.map((customer) => `
    <div class="new-customer-item">
      <span>${customer.name}</span>
      <small>${customer.email}</small>
    </div>
  `).join("");
}

// DISPLAY LOW-STOCK ALERTS
export function displayLowStockAlerts() {
  const products = getData("products");
  const lowStockList = document.querySelector("#low-stock-list");

  const lowStockProducts = products.filter(
    (product) => Number(product.quantity) <= 5
  );

  if (lowStockProducts.length === 0) {
    lowStockList.innerHTML = `
      <p class="empty-state">All products are sufficiently stocked.</p>
    `;
    return;
  }

  lowStockList.innerHTML = lowStockProducts.map((product) => `
    <div class="low-stock-item">
      <span>${product.name}</span>
      <strong>
        ${product.quantity === 0 ? "Out of stock" : `${product.quantity} left`}
      </strong>
    </div>
  `).join("");
}

// INITIALIZE DASHBOARD
export function initializeDashboard() {
  updateDashboardStats();
  displayRecentOrders();
  displayTopProducts();
  displayNewCustomers();
  displayLowStockAlerts();
}