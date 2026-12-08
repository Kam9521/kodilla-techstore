# TechStore — Full Stack E-commerce Application

TechStore is a full-stack e-commerce application developed as a final project for the **Kodilla Full Stack Developer Bootcamp**.

The application allows customers to browse gaming products, view product details, manage their shopping cart, and place orders through an online checkout.

## Live Demo

[View TechStore](https://kodilla-techstore.onrender.com/)

The application is deployed on Render. The initial request may take longer if the service has been inactive.

## Technologies

### Frontend
- React
- TypeScript
- Redux Toolkit
- Vite
- CSS
- Local Storage

### Backend
- Node.js
- NestJS
- TypeScript
- Prisma ORM
- REST API
- Class Validator

### Database
- MySQL — local development
- PostgreSQL — production

### Deployment
- Render
- GitHub

## Features

- Product listing with images, descriptions, and prices
- Individual product pages using dedicated API endpoints
- Product image gallery
- Shopping cart management
- Adding and removing products
- Updating product quantities
- Cart persistence using Local Storage
- Cart data validation
- Checkout form with input validation
- Order creation through the backend API
- Order and order item storage in the database
- Responsive user interface
- Asynchronous API requests using Redux Toolkit

## Project Structure

```text
kodilla-techstore/
├── client/       # React frontend
├── server/       # NestJS backend
├── build.sh      # Render build script
└── README.md     # Project documentation
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Retrieve all products |
| GET | `/api/products/:id` | Retrieve a product by ID |
| POST | `/api/orders` | Create a new order |

Customer orders are not publicly accessible through a GET endpoint.

## Local Development

### Requirements

- Node.js and npm
- MySQL
- A local database configured for the application

### Backend Setup

1. Navigate to the backend directory:

   ```bash
   cd server
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure the `DATABASE_URL` environment variable in `server/.env`.

   Example for local MySQL:

   ```env
   DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/techstore"
   ```

   Replace the example credentials with your local database configuration.

4. Generate the Prisma Client:

   ```bash
   npx prisma generate
   ```

5. Apply existing database migrations:

   ```bash
   npx prisma migrate deploy
   ```

6. Optionally populate the database with sample products:

   ```bash
   npx prisma db seed
   ```

7. Start the development server:

   ```bash
   npm run start:dev
   ```

### Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local address displayed by Vite, typically:

http://localhost:5173

## Production Build

To build the frontend:

```bash
cd client
npm run build
```

To build the backend:

```bash
cd server
npm run build
```

## Deployment

The production application is deployed on **Render**.

The frontend is built with Vite and served by the NestJS backend. The production environment uses PostgreSQL with Prisma ORM.

The deployment build process is configured through the root `build.sh` script.

Database schema management and production deployment configuration are maintained separately from the local MySQL setup.

## Security and Validation

- Backend request validation using DTOs and `ValidationPipe`
- Input validation in the checkout form
- Product quantity restrictions
- Validation of cart data loaded from Local Storage
- No public endpoint for retrieving customer orders

## Author

Developed as part of the Kodilla Full Stack Developer Bootcamp.

## Repository

[GitHub — TechStore](https://github.com/Kam9521/kodilla-techstore)

