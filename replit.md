# Accounting App for Small Businesses

A full-stack accounting application built with React, Node.js, Express, PostgreSQL, and JWT authentication.

## Features

### Authentication
- JWT-based authentication with HTTP-only cookies
- User registration and login
- Secure password hashing with bcryptjs
- Protected API routes with auth middleware

### Dashboard
- Total sales, expenses, and profit overview
- Real-time statistics calculation

### Customer Management (CRM)
- Add and edit customers
- Store customer information (name, email, phone, address, notes)
- Track purchase history via invoices

### Invoice Management
- Create and manage invoices
- Link invoices to customers
- Track invoice status (draft, paid, overdue)
- Issue and due date tracking
- Invoice notes

### Expense Tracking
- Record expenses by category
- Add descriptions and dates
- Track total expenses

## Tech Stack

### Frontend
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching and caching
- React Hook Form with Zod validation
- Shadcn UI components
- Tailwind CSS
- Plus Jakarta Sans and Inter fonts

### Backend
- Node.js with Express
- TypeScript
- JWT authentication with jsonwebtoken
- bcryptjs for password hashing
- Cookie-parser for cookie handling
- PostgreSQL database with Drizzle ORM

## Project Structure

```
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/    # UI components and layouts
│   │   ├── hooks/         # Custom React hooks (auth, data fetching)
│   │   ├── pages/         # Page components (dashboard, customers, invoices, expenses)
│   │   └── lib/           # Query client and utilities
├── server/                # Backend Express server
│   ├── db.ts             # Database connection
│   ├── storage.ts        # Database storage layer
│   ├── routes.ts         # API routes with auth middleware
│   └── index.ts          # Server entry point
├── shared/                # Shared types and schemas
│   ├── schema.ts         # Drizzle tables and Zod schemas
│   └── routes.ts         # API contract definitions
```

## Database Schema

### users
- id (serial)
- email (unique)
- password (hashed)

### customers
- id (serial)
- userId (foreign key)
- name, email, phone, address, notes
- createdAt

### invoices
- id (serial)
- userId, customerId (foreign keys)
- amount (numeric)
- status (draft, paid, overdue)
- issueDate, dueDate
- notes, createdAt

### expenses
- id (serial)
- userId (foreign key)
- amount (numeric)
- category, description
- date, createdAt

## API Routes

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login with email/password
- POST `/api/auth/logout` - Logout (clear cookie)
- GET `/api/auth/me` - Get current user

### Dashboard
- GET `/api/dashboard/stats` - Get total sales, expenses, and profit

### Customers
- GET `/api/customers` - List all customers
- GET `/api/customers/:id` - Get single customer
- POST `/api/customers` - Create new customer
- PUT `/api/customers/:id` - Update customer

### Invoices
- GET `/api/invoices` - List all invoices
- POST `/api/invoices` - Create new invoice
- PUT `/api/invoices/:id` - Update invoice

### Expenses
- GET `/api/expenses` - List all expenses
- POST `/api/expenses` - Create new expense
- PUT `/api/expenses/:id` - Update expense

## Development

The app runs on port 5000 with Vite dev server for the frontend.

### Default Login
- Email: `admin@example.com`
- Password: `password`

### Seed Data
The app comes pre-seeded with sample customers, invoices, and expenses for the demo account.

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string (auto-configured by Replit)
- `SESSION_SECRET` - JWT signing secret (auto-configured)

## Security Features

- HTTP-only cookies for JWT storage
- Password hashing with bcryptjs (10 rounds)
- User-scoped data access (users can only see their own data)
- Protected API routes with authentication middleware
- Zod validation for all API inputs
