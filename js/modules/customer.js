import { getData } from "../data/storage.js";

const customersTableBody = document.getElementById("customers-table-body");

function displayCustomers() {
  const customers = getData("customers");

  customersTableBody.innerHTML = "";

  customers.forEach((customer) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${customer.id}</td>
      <td>${customer.name}</td>
      <td>${customer.email}</td>
      <td>${customer.phone}</td>
      <td>${customer.address}</td>
      <td>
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