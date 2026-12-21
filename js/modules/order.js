import { getData, saveData } from "../data/storage.js";
import {
  updateDashboardStats,
  displayRecentOrders,
  displayTopProducts,
  displayOrderStatusChart,
  displaySalesChart,
} from "./dashboard.js";

const ordersTableBody = document.getElementById("orders-table-body");
const orderSearch = document.getElementById("order-search");
const orderStatusFilter = document.getElementById("order-status-filter");
const addOrderBtn = document.getElementById("add-order-btn"); //adding new order model
const orderModal = document.getElementById("order-modal");
const closeOrderModal = document.getElementById("close-order-modal");
const orderForm = document.getElementById("order-form");
const orderCustomer = document.getElementById("order-customer"); //selecting customer option
const orderProductsContainer = document.getElementById(
  "order-products-container",
); //products
const addOrderProductBtn = document.getElementById("add-order-product-btn");
const orderTotal = document.getElementById("order-total");

// DISPLAYING ORDERS AND ADDING FILTER
function displayOrders(searchTerm = "", statusFilter = "all") {
  const orders = getData("orders");
  const customers = getData("customers");
  // filtering order based on order-id and customer-name
  const filterOrder = orders.filter((order) => {
    const customer = customers.find((customer) => {
      return customer.id === order.customerId;
    });
    const matchSearch =
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatus = statusFilter === "all" || order.status === statusFilter;

    return matchSearch && matchStatus;
  });

  ordersTableBody.innerHTML = "";

  filterOrder.forEach((order) => {
    const customer = customers.find((customer) => {
      return customer.id === order.customerId;
    });
    const productsName = order.items.map((item) => {
      return item.name;
    });
    const row = document.createElement("tr");

    row.innerHTML = `
        <td>${order.id}</td>
        <td>${customer.name}</td>  
        <td>${order.date}</td>
        <td>${productsName}</td>
        <td>${order.total}</td>
        <td>${order.status}</td>
        <td class="edit-delete-btn">
            <button class="edit-order" data-id="${order.id}">
            <i class="fas fa-edit"></i>
            </button>

            <button class="delete-order" data-id="${order.id}">
            <i class="fas fa-trash"></i>
            </button>
        </td>
        `;

    ordersTableBody.appendChild(row);
  });
}
displayOrders();

// ORDER SEARCH EVENT LISTENER
orderSearch.addEventListener("input", () => {
  displayOrders(orderSearch.value.trim(), orderStatusFilter.value);
});
// ORDER SEARCH BASED ON STATUS
orderStatusFilter.addEventListener("change", () => {
  displayOrders(orderSearch.value.trim(), orderStatusFilter.value);
});

let editingOrderId = null; //declared variable to distinguish between adding a new data or just editing it
// EDIT ORDERS
ordersTableBody.addEventListener("click", (e) => {
  // editing function
  const editButton = e.target.closest(".edit-order");

  if (editButton) {
    const orderId = editButton.dataset.id;

    const orders = getData("orders");

    const selectedOrder = orders.find((order) => {
      return order.id === orderId;
    });

    if (!selectedOrder) return;

    editingOrderId = selectedOrder.id;

    orderForm.reset();

    populateOrderCustomers();

    // filling up the forms values to edit
    orderCustomer.value = selectedOrder.customerId;
    document.getElementById("order-status").value = selectedOrder.status;

    orderProductsContainer.innerHTML = "";

    selectedOrder.items.forEach((item) => {
      const productRow = createOrderProductRow(item.productId);

      orderProductsContainer.appendChild(productRow);

      productRow.querySelector(".order-product-select").value = item.productId;
      productRow.querySelector(".order-product-quantity").value = item.quantity;
    });

    calculateOrderTotal();

    document.getElementById("order-form-title").textContent = "Edit Order";

    openOrderModalWindow();
    orderModal.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    return;
  }

  // delete function
  const deleteButton = e.target.closest(".delete-order");

  if (deleteButton) {
    const orderId = deleteButton.dataset.id;

    const confirmDelete = confirm(
      "Are you sure you want to delete this order?",
    );

    if (!confirmDelete) return;

    const orders = getData("orders");
    const products = getData("products");

    const selectedOrder = orders.find((order) => order.id === orderId);

    // Restore reserved stock before deleting
    if (
      selectedOrder &&
      selectedOrder.stockDeducted &&
      selectedOrder.status !== "Delivered"
    ) {
      selectedOrder.items.forEach((item) => {
        const product = products.find((p) => p.id === item.productId);

        if (product) {
          product.quantity += item.quantity;
        }
      });

      saveData("products", products);
    }

    const updatedOrders = orders.filter((order) => order.id !== orderId);

    saveData("orders", updatedOrders);
    // Refresh dashboard
    updateDashboardStats();
    displayRecentOrders();
    displayTopProducts();
    displayOrders();
  }
});

// OPEN MODEL FUNCTION FOR ORDERS
orderModal.classList.add("hide");
function openOrderModalWindow() {
  orderModal.classList.remove("hide");
  orderModal.classList.add("show");
}
// CLOSE MODEL FUNCTION FOR ORDERS
function closeOrderModalWindow() {
  orderModal.classList.remove("show");
  orderModal.classList.add("hide");
}
// ADDING NEW ORDER DETAILS
addOrderBtn.addEventListener("click", () => {
  orderForm.reset();
  populateOrderCustomers();
  orderProductsContainer.innerHTML = "";
  orderProductsContainer.appendChild(createOrderProductRow());
  openOrderModalWindow();
});
closeOrderModal.addEventListener("click", closeOrderModalWindow);

//FUNCTION TO SHOW CUSTOMERS IN SELECT
function populateOrderCustomers() {
  const customers = getData("customers");

  orderCustomer.innerHTML = `
    <option value="">Choose a customer</option>
  `;

  customers.forEach((customer) => {
    orderCustomer.innerHTML += `
      <option value="${customer.id}">
        ${customer.name}
      </option>
    `;
  });
}

// PRODUCT ROW
function createOrderProductRow(selectedProductId = null) {
  const products = getData("products");

  // Only show products that are currently in stock
  const availableProducts = products.filter((product) => {
    return product.quantity > 0 || product.id === selectedProductId;
  });

  const productRow = document.createElement("div");
  productRow.classList.add("order-product-row");

  productRow.innerHTML = `
    <select class="order-product-select" required>
      <option value="">Choose a product</option>

      ${availableProducts
        .map((product) => {
          return `
            <option value="${product.id}">
              ${product.name} - $${product.price} (Stock: ${product.quantity})
            </option>
          `;
        })
        .join("")}
    </select>

    <input
      type="number"
      class="order-product-quantity"
      min="1"
      value="1"
      required
    />

    <button type="button" class="remove-order-product">
      Remove
    </button>
  `;

  return productRow;
}

//ADD MORE PRODUCTS ROWS
addOrderProductBtn.addEventListener("click", () => {
  const newProductRow = createOrderProductRow();
  orderProductsContainer.appendChild(newProductRow);
  calculateOrderTotal();
});

//REMOVE A PRODUCT ROW
orderProductsContainer.addEventListener("click", (e) => {
  //event delegation => to avoid selecting multiple elements using querySelectorALL instead select parent container
  if (e.target.classList.contains("remove-order-product")) {
    e.target.closest(".order-product-row").remove();
    calculateOrderTotal();
  }
});

//CALCULATING PRODUCTS TOTAL
function calculateOrderTotal() {
  const products = getData("products");

  let total = 0;

  const productRows =
    orderProductsContainer.querySelectorAll(".order-product-row");

  productRows.forEach((row) => {
    const productId = row.querySelector(".order-product-select").value;

    const quantity = Number(row.querySelector(".order-product-quantity").value);

    const selectedProduct = products.find((product) => {
      return product.id === productId;
    });

    if (selectedProduct && quantity > 0) {
      total += selectedProduct.price * quantity;
    }
  });

  orderTotal.textContent = total.toFixed(2);
}

orderProductsContainer.addEventListener("input", () => {
  calculateOrderTotal();
});

orderProductsContainer.addEventListener("change", () => {
  calculateOrderTotal();
});

// ORDER SUBMISSION
orderForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const customerId = orderCustomer.value;
  const status = document.getElementById("order-status").value;

  if (!customerId) {
    alert("Please select a customer.");
    return;
  }

  const products = getData("products");
  const orders = getData("orders");

  // for editing
  const oldOrder = editingOrderId
    ? orders.find((order) => order.id === editingOrderId)
    : null;

  const productRows =
    orderProductsContainer.querySelectorAll(".order-product-row");

  const orderItems = [];
  const requestedQuantities = new Map();

  for (const row of productRows) {
    const productId = row.querySelector(".order-product-select").value;

    const quantity = Number(row.querySelector(".order-product-quantity").value);

    const selectedProduct = products.find((product) => {
      return product.id === productId;
    });

    if (!selectedProduct) {
      alert("Please select a valid product.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      alert("Please enter a valid product quantity.");
      return;
    }
    //for using same products in separate row
    const previousQuantity = requestedQuantities.get(productId) || 0;
    const totalRequested = previousQuantity + quantity;
    requestedQuantities.set(productId, totalRequested);

    const oldReservedQuantity = oldOrder?.stockDeducted
      ? oldOrder.items
          .filter((item) => item.productId === productId)
          .reduce((sum, item) => sum + item.quantity, 0)
      : 0;

    const availableQuantity = selectedProduct.quantity + oldReservedQuantity;

    if (status !== "Cancelled" && totalRequested > availableQuantity) {
      alert(
        `Only ${availableQuantity} units of ${selectedProduct.name} are available.`,
      );
      return;
    }

    orderItems.push({
      productId: selectedProduct.id,
      name: selectedProduct.name,
      price: selectedProduct.price,
      quantity: quantity,
    });
  }

  if (orderItems.length === 0) {
    alert("Please add at least one product.");
    return;
  }

  const total = orderItems.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  const newOrder = {
    id: `o${Date.now()}`,
    customerId: customerId,
    date: new Date().toISOString().slice(0, 10),
    status: status,
    items: orderItems,
    total: total,
    stockDeducted: status !== "Cancelled",
  };

  if (editingOrderId) {
    const orderIndex = orders.findIndex((order) => {
      return order.id === editingOrderId;
    });

    if (orderIndex !== -1) {
      // Restore stock from the original order
      if (oldOrder.stockDeducted) {
        oldOrder.items.forEach((item) => {
          const product = products.find((p) => p.id === item.productId);

          if (product) {
            product.quantity += item.quantity;
          }
        });
      }

      // Deduct stock for the updated order
      if (newOrder.stockDeducted) {
        newOrder.items.forEach((item) => {
          const product = products.find((p) => p.id === item.productId);

          if (product) {
            product.quantity -= item.quantity;
          }
        });
      }

      orders[orderIndex] = {
        ...newOrder,
        id: oldOrder.id,
        date: oldOrder.date,
      };

      saveData("products", products);
    }
  } else {
    // Deduct stock for non-cancelled orders
    if (newOrder.stockDeducted) {
      for (const item of newOrder.items) {
        const selectedProduct = products.find((product) => {
          return product.id === item.productId;
        });

        selectedProduct.quantity -= item.quantity;
      }

      saveData("products", products);
    }

    orders.push(newOrder);
  }

  saveData("orders", orders);
  updateDashboardStats();
  displayRecentOrders();
  displayTopProducts();
  displayOrderStatusChart();
  displaySalesChart();
  displayOrders();
  alert("Order added successfully!");

  orderForm.reset();
  orderProductsContainer.innerHTML = "";
  orderTotal.textContent = "0.00";
  editingOrderId = null;
  document.getElementById("order-form-title").textContent = "Add Order";

  closeOrderModalWindow();
});
