# POS System - Point of Sale Management

## Overview
A comprehensive, next-level point of sales system with everything needed to manage a business efficiently. Built with React, Express, PostgreSQL, and Replit Auth.

## Features Implemented
✅ User Authentication (Replit Auth with Google, GitHub, email/password)
✅ Product & Service Catalog Management
✅ Inventory Tracking with Low Stock Alerts
✅ Sales Processing with POS Interface
✅ Customer Relationship Management
✅ Dashboard with Real-time Analytics
✅ Reporting (Sales, Revenue, Top Products)
✅ Multi-user Support with Roles (Admin, Manager, Cashier)
✅ Beautiful, Modern UI with Dark Mode
✅ Responsive Design

## Tech Stack
**Frontend:**
- React 18 with TypeScript
- Wouter (routing)
- TanStack React Query (data fetching)
- Shadcn UI + Tailwind CSS (components & styling)
- Recharts (analytics visualization)

**Backend:**
- Express.js with TypeScript
- PostgreSQL (Neon) with Drizzle ORM
- Replit Auth (OpenID Connect)
- Session management with connect-pg-simple

## Project Structure
```
├── client/               # Frontend React application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── hooks/       # Custom React hooks
│   │   └── lib/         # Utility functions
├── server/              # Backend Express server
│   ├── db.ts           # Database connection
│   ├── storage.ts      # Data access layer
│   ├── routes.ts       # API endpoints
│   └── replitAuth.ts   # Authentication setup
└── shared/             # Shared types and schemas
    └── schema.ts       # Database schema & types
```

## Database Schema
**Users** - Authentication and user profiles
**Products** - Product catalog with SKU, pricing, stock
**Services** - Service offerings with pricing & duration
**Categories** - Organize products and services
**Customers** - Customer information and contacts
**Sales** - Transaction records with payment details
**Sale Items** - Line items for each sale
**Inventory Adjustments** - Stock level change history
**Sessions** - User session storage

## API Endpoints

### Authentication
- `GET /api/auth/user` - Get current user
- `GET /api/login` - Initiate login flow
- `GET /api/logout` - Log out user

### Products
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `PATCH /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Services
- `GET /api/services` - List all services
- `POST /api/services` - Create new service
- `PATCH /api/services/:id` - Update service
- `DELETE /api/services/:id` - Delete service

### Customers
- `GET /api/customers` - List all customers
- `POST /api/customers` - Create new customer
- `PATCH /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Sales
- `GET /api/sales` - List all sales
- `POST /api/sales` - Create new sale (process transaction)

### Inventory
- `POST /api/inventory/adjust` - Adjust product stock levels

### Dashboard
- `GET /api/dashboard/stats` - Today's statistics
- `GET /api/dashboard/recent-sales` - Recent transactions
- `GET /api/dashboard/low-stock` - Products with low stock

### Reports
- `GET /api/reports/sales?range=today|week|month` - Sales report
- `GET /api/reports/revenue?range=today|week|month` - Revenue by date

## User Roles
- **Admin**: Full system access
- **Manager**: Access to reports, inventory, staff supervision
- **Cashier**: Access to sales and basic product information

## How to Use

### First Time Setup
1. Log in using Replit Auth
2. Your user will be created with default "cashier" role
3. Add products and services via the Catalog page
4. Add customers (optional)
5. Start processing sales!

### Processing a Sale
1. Navigate to Sales page
2. Search for products/services or browse tabs
3. Click to add items to cart
4. Adjust quantities as needed
5. Select customer (optional)
6. Choose payment method
7. Click "Complete Sale"

### Managing Inventory
1. Navigate to Inventory page
2. View current stock levels
3. Click "Adjust" to modify stock
4. Enter quantity change (+ or -)
5. Select reason and add notes
6. Save adjustment

### Viewing Reports
1. Navigate to Reports page
2. Select date range (Today, This Week, This Month)
3. View sales metrics, top products, or revenue trends
4. Export reports as needed

## Recent Changes
- 2025-10-20: Initial implementation of complete POS system
  - Database schema with 9 tables
  - 25+ API endpoints
  - 8 pages with beautiful UI
  - Full authentication flow
  - Dashboard with analytics
  - Sales processing with cart
  - Inventory management
  - Customer management
  - Reporting system

## Design Guidelines
The application follows professional dashboard design principles:
- Clean, modern interface optimized for quick transactions
- Consistent spacing and typography
- Professional color scheme with good contrast
- Beautiful loading, error, and empty states
- Responsive design for all screen sizes
- Dark mode support

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-configured)
- `SESSION_SECRET` - Session encryption key (auto-configured)
- `REPL_ID` - Replit project ID (auto-configured)
- `REPLIT_DOMAINS` - Allowed domains for auth (auto-configured)
