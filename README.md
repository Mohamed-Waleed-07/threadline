# Threadline — Full-Stack Clothing E-Commerce Store (Phase 2)

Threadline is a full-stack e-commerce clothing storefront and catalog management web application built with semantic HTML5, CSS3 (supporting Light & Dark themes), Vanilla JavaScript, Node.js, Express, and MongoDB.

## Team Members
* **Mohamed Waleed** — ID: `[Your ID]` — Full-Stack Integration, Express API & Manage CRUD
* **[Member 2 Name]** — ID: `[ID]` — `[Contribution]`
* **[Member 3 Name]** — ID: `[ID]` — `[Contribution]`
* **[Member 4 Name]** — ID: `[ID]` — `[Contribution]`

## Tech Stack
* **Frontend:** HTML5, CSS3 (Custom Properties with Light/Dark Mode), Vanilla JavaScript (`fetch` API, `localStorage`)
* **Backend:** Node.js, Express.js, CORS, dotenv
* **Database:** MongoDB & Mongoose ODM

## Project Structure
* `backend/server.js` — RESTful Express API routes and centralized error handling
* `backend/config/db.js` — MongoDB connection configuration
* `backend/models/product.js` & `backend/models/order.js` — Mongoose schemas and validation
* `backend/data.js` & `backend/seed.js` — Product catalog seed dataset and database seeding script
* `frontend/` — `index.html`, `shop.html`, `product.html`, `cart.html`, `manage.html`, `css/style.css`, `js/main.js`, `js/manage.js`

## Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd threadline