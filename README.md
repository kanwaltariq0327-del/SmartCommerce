# README

## SmartCommerce

- A browser-based inventory and order management dashboard built with
HTML5, CSS3, and vanilla JavaScript. The project uses the browser's
LocalStorage to persist products, customers, and orders.

## Overview

=> SmartCommerce is a front-end evaluation project focused on core business
logic, data consistency, and a responsive dashboard. It does not use a
backend, external database, JavaScript framework, or CSS framework.

## Features implemented

### Dashboard:

- Summary cards for total revenue, orders, customers, and products.
- Revenue is calculated from Delivered orders.
- Recent orders list showing the five most recently added orders.
- Top-selling products summary.
- New customers summary.
- Low-stock and out-of-stock alerts.
- Order-status chart and daily sales chart drawn with the native Canvas API.
- Sales chart period selector for 7, 30, and 90 days.
- Dashboard data is read from LocalStorage and refreshed when the Dashboard is opened.

### Products:

- Product listing with search and category filtering.
- Product information includes name, image path/URL, SKU, category, price, and quantity.
- Add, edit, and delete product functionality.
- Product images can use project-relative paths or external image URLs.
Low-stock and out-of-stock quantities are reflected in the Dashboard.

### Customers:

- Customer records stored in LocalStorage.
- Add, edit, delete, and list customer functionality.
- Dashboard customer count and new-customer summary update from stored records.

### Orders:

- Create, edit, and delete orders.
- Select a customer and add one or more products with quantities.
- Calculate order totals from item prices and quantities.
- Support Pending, Processing, Delivered, and Cancelled statuses.
- Validate product selection, positive whole-number quantities, and available stock.
- Deduct stock for non-cancelled orders and restore reserved stock when an order is edited or deleted according to the implemented order logic.
- Dashboard order statistics, recent orders, top products, and charts are refreshed after order changes.

## Navigation and interface:

- Sidebar navigation between Dashboard, Products, Customers, Orders, Reports, and Settings sections.
- Mobile sidebar drawer with backdrop and automatic closing after selecting a section.
- Responsive layout and project accent color #BE03FD.

## Technology:

- HTML5
- CSS3 (including Flexbox, Grid, and media queries)
- Vanilla JavaScript (ES6 modules)
- LocalStorage and SessionStorage
- Canvas API for dashboard charts
- Font Awesome icons (if included in the project assets/CDN)

## Demo data:

- The project includes seeded demo records for: - 80 products across four
categories. - 10 fictional customers. - 15 sample orders across multiple
statuses and dates.
- The seed data is initialized in LocalStorage when the relevant storage
keys are empty. If we change the seed records in the source files,
existing LocalStorage data will not automatically be overwritten.

## Data persistence

- Products, customers, and orders are stored in browser LocalStorage. This
means: 
   - Data remains available after refreshing the page in the same
browser. 
   - Data is local to the browser and origin where the app is
running. 
   - Clearing browser site data will remove the saved records.
   - The project does not synchronize data between devices or users.