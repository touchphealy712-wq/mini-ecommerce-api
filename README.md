# Mini E-Commerce REST API

A REST API to manage users, product categories and products, built with Node.js, Express.js and MySQL. It has no authentication, as the assignment requires.

## Setup

1. Install Node.js 18 or newer and MySQL (XAMPP also works).
2. Run `database.sql` in MySQL Workbench or import it with phpMyAdmin.
3. Copy `.env.example` to `.env` and set your MySQL password.
4. Run `npm install`, then `npm start`. The API runs at `http://localhost:3000`.
5. Import `postman_collection.json` into Postman and run the requests in order.

## Architecture

Request -> `express.json()` -> logger -> router -> validation -> MySQL pool -> JSON response. Errors go to the error-handling middleware.

All project files are currently in the repository root:

| File | Purpose |
|---|---|
| `server.js` | Starts Express and connects middleware and routers |
| `database.js` | MySQL connection pool |
| `logger.middleware.js` | Logs time, method and URL |
| `error.middleware.js` | Returns consistent JSON errors and handles unknown routes |
| `validate.js` | Shared validation helpers |
| `user.routes.js` | User CRUD endpoints |
| `category.routes.js` | Category CRUD endpoints |
| `product.routes.js` | Product CRUD, search and filtering endpoints |
| `database.sql` | Creates the database and tables and inserts sample data |
| `postman_collection.json` | Postman requests for the API |

## Modules

- **Users:** create, list, view, update and delete. Email must be valid and unique.
- **Categories:** create, list, view, update and delete. A category with products cannot be deleted.
- **Products:** create, list, view, update and delete; search by name; filter by category. Results include category details.

## Database design (`mini_ecommerce`)

| Table | Fields |
|---|---|
| users | id (PK), name, email (UNIQUE), created_at |
| categories | id (PK), name, description, created_at |
| products | id (PK), name, description, price, stock, image, category_id (FK), created_at |

One category can have many products. `products.category_id` references `categories.id`. Users are independent records.

## API endpoints

| Method | Endpoint | Body |
|---|---|---|
| GET | `/api/users`, `/api/users/:id` | none |
| POST, PUT | `/api/users`, `/api/users/:id` | name, email |
| DELETE | `/api/users/:id` | none |
| GET | `/api/categories`, `/api/categories/:id` | none |
| POST, PUT | `/api/categories`, `/api/categories/:id` | name, description (optional) |
| DELETE | `/api/categories/:id` | none |
| GET | `/api/products`, `/api/products/:id` | none |
| GET | `/api/products?search=laptop`, `/api/products?category_id=1` | none |
| POST, PUT | `/api/products`, `/api/products/:id` | name, price, stock, category_id, description and image (optional) |
| DELETE | `/api/products/:id` | none |

PUT replaces the whole record, so send all required fields.

## Responses

Success: `{ "success": true, "data": ... }` (delete returns a message).

Error: `{ "success": false, "message": "..." }`.

Status codes: 200 OK, 201 Created, 400 invalid input, 404 not found, 409 conflict, 500 server error.

## Author

LYLY (all modules)
