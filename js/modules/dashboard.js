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

  const recentOrders = [...orders]
  .slice(-5)
  .reverse();

  const tableBody = document.getElementById("recent-orders-body");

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

  tableBody.innerHTML = recentOrders
    .map((order) => {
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
    })
    .join("");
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

  newCustomersList.innerHTML = recentCustomers
    .map(
      (customer) => `
    <div class="new-customer-item">
      <span>${customer.name}</span>
      <small>${customer.email}</small>
    </div>
  `,
    )
    .join("");
}

// DISPLAY LOW-STOCK ALERTS
export function displayLowStockAlerts() {
  const products = getData("products");
  const lowStockList = document.querySelector("#low-stock-list");

  const lowStockProducts = products.filter(
    (product) => Number(product.quantity) <= 5,
  );

  if (lowStockProducts.length === 0) {
    lowStockList.innerHTML = `
      <p class="empty-state">All products are sufficiently stocked.</p>
    `;
    return;
  }

  lowStockList.innerHTML = lowStockProducts
    .map(
      (product) => `
    <div class="low-stock-item">
      <span>${product.name}</span>
      <strong>
        ${product.quantity === 0 ? "Out of stock" : `${product.quantity} left`}
      </strong>
    </div>
  `,
    )
    .join("");
}

// INITIALIZE DASHBOARD
export function initializeDashboard() {
  updateDashboardStats();
  displayRecentOrders();
  displayTopProducts();
  displayNewCustomers();
  displayLowStockAlerts();
  displayOrderStatusChart();
  displaySalesChart();
}

// ORDER STATUS CHART
export function displayOrderStatusChart() {
  const orders = getData("orders");
  const canvas = document.getElementById("order-status-chart");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  const textColor = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-text-soft")
    .trim();

  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;

  const statuses = ["Pending", "Processing", "Delivered", "Cancelled"];

  const colors = ["#BE03FD", "#8B5CF6", "#D946A8", "#6D28D9"];

  const counts = statuses.map(
    (status) => orders.filter((order) => order.status === status).length,
  );

  const maxCount = Math.max(...counts, 1);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const barHeight = 24;
  const gap = 35;
  const labelWidth = 100;
  const rightPadding = 35;
  const chartWidth = canvas.width - labelWidth - rightPadding;

  ctx.font = "13px Arial";
  ctx.textBaseline = "middle";

  statuses.forEach((status, index) => {
    const y = 25 + index * (barHeight + gap);
    const barWidth = (counts[index] / maxCount) * chartWidth;

    // Status label
    ctx.fillStyle = textColor;
    ctx.textAlign = "left";
    ctx.fillText(status, 5, y + barHeight / 2);

    // Bar
    ctx.fillStyle = colors[index];
    ctx.beginPath();
    ctx.roundRect(labelWidth, y, barWidth, barHeight, 5);
    ctx.fill();

    // Order count
    ctx.fillStyle = textColor;
    ctx.fillText(counts[index], labelWidth + barWidth + 8, y + barHeight / 2);
  });
}

// SALES CHART
export function displaySalesChart(period = 7) {
  const orders = getData("orders");
  const canvas = document.getElementById("sales-chart");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const textColor = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-text-soft")
    .trim();

  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const salesData = [];

  // Prepare daily revenue data
  for (let i = period - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);

    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    const revenue = orders
      .filter((order) => order.status === "Delivered" && order.date === dateKey)
      .reduce((total, order) => total + Number(order.total), 0);

    salesData.push({
      date: dateKey,
      revenue,
    });
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const padding = { top: 25, right: 25, bottom: 40, left: 65 };

  const chartWidth = canvas.width - padding.left - padding.right;
  const chartHeight = canvas.height - padding.top - padding.bottom;

  const maxRevenue = Math.max(...salesData.map((item) => item.revenue), 1);

  const roundedMax = Math.ceil(maxRevenue / 100) * 100 || 100;

  // Draw horizontal grid lines and revenue labels
  ctx.font = "12px Arial";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (chartHeight / 4) * i;
    const value = roundedMax - (roundedMax / 4) * i;

    ctx.strokeStyle = "#dddddd";
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(canvas.width - padding.right, y);
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.fillText(`$${value.toFixed(0)}`, padding.left - 10, y);
  }

  // Calculate chart points
  const points = salesData.map((item, index) => ({
    x: padding.left + (index / Math.max(period - 1, 1)) * chartWidth,
    y: padding.top + chartHeight - (item.revenue / roundedMax) * chartHeight,
  }));

  // Draw sales line
  ctx.strokeStyle = "#BE03FD";
  ctx.lineWidth = 3;
  ctx.beginPath();

  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      ctx.lineTo(point.x, point.y);
    }
  });

  ctx.stroke();

  // Draw points
  points.forEach((point) => {
    ctx.fillStyle = "#BE03FD";
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Draw date labels
  ctx.fillStyle = textColor;
  ctx.font = "11px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  const labelInterval = Math.ceil(period / 7);

  salesData.forEach((item, index) => {
    if (index % labelInterval === 0 || index === period - 1) {
      const date = new Date(item.date + "T00:00:00");

      ctx.fillText(
        `${date.getDate()}/${date.getMonth() + 1}`,
        points[index].x,
        canvas.height - padding.bottom + 12,
      );
    }
  });
}

// CONNECTING THE PERIOD SELECTOR
const salesPeriod = document.getElementById("sales-period");

salesPeriod.addEventListener("change", () => {
  displaySalesChart(Number(salesPeriod.value));
});
