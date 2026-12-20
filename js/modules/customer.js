import { getData, saveData } from "../data/storage.js";
import { updateDashboardStats, displayNewCustomers } from "./dashboard.js";

const customersTableBody = document.getElementById("customers-table-body");
const customerSearch = document.getElementById("customer-search");
const addCustomerBtn = document.getElementById("add-customer-btn"); //adding new customer model
const customerModal = document.getElementById("customer-modal");
const closeCustomerModal = document.getElementById("close-customer-modal");
const customerForm = document.getElementById("customer-form"); // add/edit customer form inputs
const customerFormTitle = document.getElementById("customer-form-title");
const customerName = document.getElementById("customer-name");
const customerEmail = document.getElementById("customer-email");
const customerPhone = document.getElementById("customer-phone");
const customerAddress = document.getElementById("customer-address");

// DISPLAYING CUSTOMER AND ADDING FILTER
function displayCustomers(searchTerm = "") {
  const customers = getData("customers");
  const filterCustomer = customers.filter((customer) => {
    return (
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  customersTableBody.innerHTML = "";

  filterCustomer.forEach((customer) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${customer.id}</td>
      <td>${customer.name}</td>
      <td>${customer.email}</td>
      <td>${customer.phone}</td>
      <td>${customer.address}</td>
      <td class="edit-delete-btn">
        <button class="edit-customer" data-id="${customer.id}">
          <i class="fas fa-edit"></i>
        </button>

        <button class="delete-customer" data-id="${customer.id}">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `;

    customersTableBody.appendChild(row);
  });
}
displayCustomers();

// SEARCH BAR EVENT LISTENER
customerSearch.addEventListener("input", () => {
  displayCustomers(customerSearch.value.trim());
});

let editingCustomerId = null; //declared variable to distinguish between adding a new data or just editing it

// EDIT / DELETE CUSTOMER
customersTableBody.addEventListener("click", (e) => {
  // edit function
  const editBtn = e.target.closest(".edit-customer");

  if (editBtn) {
    const customerId = editBtn.dataset.id;

    const customers = getData("customers");

    const selectedCustomer = customers.find((customer) => {
      return customer.id === customerId;
    });
    editingCustomerId = selectedCustomer.id; //saving the id of the selected customer to edit

    if (selectedCustomer) {
      customerName.value = selectedCustomer.name;
      customerEmail.value = selectedCustomer.email;
      customerPhone.value = selectedCustomer.phone;
      customerAddress.value = selectedCustomer.address;

      customerFormTitle.textContent = "Edit Customer";

      openCustomerModalWindow();
      customerModal.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }

  // delete function
  const deleteBtn = e.target.closest(".delete-customer");

  if (deleteBtn) {
    const customerId = deleteBtn.dataset.id;

    const orders = getData("orders");

    const customerHasOrders = orders.some((order) => {
      return order.customerId === customerId;
    });

    if (customerHasOrders) {
      alert(
        "This customer cannot be deleted because they have existing orders.",
      );
      return;
    }
    // confirm deletion
    const confirmDelete = confirm(
      "Are you sure you want to delete this customer?",
    );
    if (!confirmDelete) {
      return;
    }

    const customers = getData("customers");
    const updatedCustomers = customers.filter((customer) => {
      return customer.id !== customerId;
    });

    saveData("customers", updatedCustomers);
    // Refresh dashboard
    updateDashboardStats();
    displayNewCustomers();

    displayCustomers();
  }
});

// OPEN MODEL FUNCTION FOR CUSTOMER
customerModal.classList.add("hide");
function openCustomerModalWindow() {
  customerModal.classList.remove("hide");
  customerModal.classList.add("show");
}
// CLOSE MODEL FUNCTION FOR CUSTOMER
function closeCustomerModalWindow() {
  customerModal.classList.remove("show");
  customerModal.classList.add("hide");
}

//ADDING NEW CUSTOMER DETAIL
addCustomerBtn.addEventListener("click", () => {
  editingCustomerId = null; //null means we're not editing any customer (Add mode).
  customerForm.reset();
  customerFormTitle.textContent = "Add Customer";
  openCustomerModalWindow();
});

closeCustomerModal.addEventListener("click", closeCustomerModalWindow);

// SUBMITTING NEW CUSTOMER
customerForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const customers = getData("customers");
  // preventing duplicate email
  const emailExists = customers.some((customer) => {
    return (
      customer.email.toLowerCase() ===
        customerEmail.value.trim().toLowerCase() &&
      customer.id !== editingCustomerId
    );
  });

  if (emailExists) {
    alert("This email address is already registered!");
    return;
  }
  // Collect customer details
  const customerDetails = {
    name: customerName.value.trim(),
    email: customerEmail.value.trim(),
    phone: customerPhone.value.trim(),
    address: customerAddress.value.trim(),
  };
  if (editingCustomerId) {
    // EDIT EXISTING CUSTOMER
    const customerIndex = customers.findIndex((customer) => {
      return customer.id === editingCustomerId;
    });

    if (customerIndex !== -1) {
      customers[customerIndex] = {
        ...customers[customerIndex],
        ...customerDetails,
      };
    }
  } else {
    // ADD NEW CUSTOMER
    const newCustomer = {
      id: `c${Date.now()}`,
      ...customerDetails,
    };

    customers.push(newCustomer);
  }

  // Save updated records
  saveData("customers", customers);
  updateDashboardStats();
  displayNewCustomers();

  displayCustomers();
  customerForm.reset();
  editingCustomerId = null;
  closeCustomerModalWindow();
});
