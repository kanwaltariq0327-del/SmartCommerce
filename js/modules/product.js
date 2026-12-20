import { getData, saveData } from "../data/storage.js";
import {
  displayLowStockAlerts,
  displayTopProducts,
  updateDashboardStats,
} from "./dashboard.js";

const productsTableBody = document.getElementById("products-table-body");
const productSearch = document.getElementById("product-search");
const productCategoryFilter = document.getElementById(
  "product-category-filter",
);
const addProductBtn = document.getElementById("add-product-btn"); // product modal selectors
const productModal = document.getElementById("product-modal");
const productForm = document.getElementById("product-form");
const productFormTitle = document.getElementById("product-form-title");
const productName = document.getElementById("product-name");
const productSku = document.getElementById("product-sku");
const productCategory = document.getElementById("product-category");
const productPrice = document.getElementById("product-price");
const productQuantity = document.getElementById("product-quantity");
const closeProductModal = document.getElementById("close-product-modal");
const productImage = document.getElementById("product-image");

// ADDING IMAGE PROPERTY TO EXISTING PRODUCTS
const storedProducts = getData("products");
let productsUpdated = false;
storedProducts.forEach((product) => {
  if (typeof product.image === "undefined") {
    product.image = "";
    productsUpdated = true;
  }
});
if (productsUpdated) {
  saveData("products", storedProducts);
}

// DISPLAYING PRODUCTS AND ADDING FILTERS
function displayProducts(searchTerm = "", categoryFilter = "all") {
  const products = getData("products");

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === "all" || product.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  productsTableBody.innerHTML = "";

  filteredProducts.forEach((product) => {
    const row = document.createElement("tr");

    row.innerHTML = `
        <td>${product.name}</td>
        <td>
            ${
              product.image
                ? `<img src="${product.image}" alt="${product.name}" width="60" height="60">`
                : "No image"
            }
        </td>
        <td>${product.sku}</td>
        <td>${product.category}</td>
        <td>$${Number(product.price).toFixed(2)}</td>
        <td>${product.quantity}</td>
        <td class="edit-delete-btn">
            <button class="edit-product" data-id="${product.id}">
            <i class="fas fa-edit"></i>
            </button>
            <button class="delete-product" data-id="${product.id}">
            <i class="fas fa-trash"></i>
            </button>
        </td>
        `;

    productsTableBody.appendChild(row);
  });
}
displayProducts();

// PRODUCT SEARCH
productSearch.addEventListener("input", () => {
  displayProducts(productSearch.value.trim(), productCategoryFilter.value);
});

// PRODUCT CATEGORY FILTER
productCategoryFilter.addEventListener("change", () => {
  displayProducts(productSearch.value.trim(), productCategoryFilter.value);
});

let editingProductId = null; //declared variable to distinguish between adding a new data or just editing it
// EDIT AND DELETE PRODUCT
productsTableBody.addEventListener("click", (e) => {
  // edit function
  if (e.target.classList.contains("edit-product")) {
    const productId = e.target.dataset.id;

    const products = getData("products");

    const selectedProduct = products.find(
      (product) => product.id === productId,
    );

    if (!selectedProduct) return;

    editingProductId = productId;

    productFormTitle.textContent = "Edit Product";

    productName.value = selectedProduct.name;
    productImage.value = selectedProduct.image || "";
    productSku.value = selectedProduct.sku;
    productCategory.value = selectedProduct.category;
    productPrice.value = selectedProduct.price;
    productQuantity.value = selectedProduct.quantity;

    openProductModal();
    productModal.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  // delete function
  if (e.target.classList.contains("delete-product")) {
    const productId = e.target.dataset.id;

    const products = getData("products");
    const orders = getData("orders");

    const selectedProduct = products.find(
      (product) => product.id === productId,
    );

    if (!selectedProduct) return;

    // check whether product exists in any order
    const productInOrder = orders.some((order) =>
      order.items.some((item) => item.productId === productId),
    );

    if (productInOrder) {
      alert("This product cannot be deleted because it exists in an order.");
      return;
    }

    const confirmDelete = confirm(
      `Are you sure you want to delete ${selectedProduct.name}?`,
    );

    if (!confirmDelete) return;

    const updatedProducts = products.filter(
      (product) => product.id !== productId,
    );

    saveData("products", updatedProducts);

    // Refresh dashboard
    updateDashboardStats();
    displayLowStockAlerts();

    displayProducts(productSearch.value.trim(), productCategoryFilter.value);

    alert("Product deleted successfully!");
  }
});

// OPEN PRODUCT MODAL
productModal.classList.add("hide");
function openProductModal() {
  productModal.classList.remove("hide");
  productModal.classList.add("show");
}

// CLOSE PRODUCT MODAL
function closeProductModalWindow() {
  productModal.classList.remove("show");
  productModal.classList.add("hide");
}

// OPEN MODAL
addProductBtn.addEventListener("click", () => {
  editingProductId = null;
  productForm.reset();
  productFormTitle.textContent = "Add Product";
  openProductModal();
});

// CLOSE MODAL
closeProductModal.addEventListener("click", () => {
  closeProductModalWindow();
});

// ADD AND UPDATE PRODUCT
productForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const products = getData("products");

  const name = productName.value.trim();
  const image = productImage.value.trim();
  const sku = productSku.value.trim();
  const category = productCategory.value;
  const price = Number(productPrice.value);
  const quantity = Number(productQuantity.value);

  // checking for duplicate sku
  const existingProduct = products.find(
    (product) =>
      product.sku.toLowerCase() === sku.toLowerCase() &&
      product.id !== editingProductId,
  );

  if (existingProduct) {
    alert("A product with this SKU already exists.");
    return;
  }

  if (editingProductId) {
    // update existing product
    const productIndex = products.findIndex(
      (product) => product.id === editingProductId,
    );

    if (productIndex === -1) return;

    products[productIndex] = {
      ...products[productIndex],
      name,
      image,
      sku,
      category,
      price,
      quantity,
    };

    alert("Product updated successfully!");
  } else {
    // add new product
    const newProduct = {
      id: `p${Date.now()}`,
      name,
      image,
      sku,
      category,
      price,
      quantity,
    };

    products.push(newProduct);

    alert("Product added successfully!");
  }

  saveData("products", products);
  // Refresh dashboard product-related data
  displayLowStockAlerts();
  displayTopProducts();
  updateDashboardStats();
  displayProducts(productSearch.value.trim(), productCategoryFilter.value);

  productForm.reset();
  editingProductId = null;
  closeProductModalWindow();
});
