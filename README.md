# ShopNova — Full-Stack E-Commerce Platform

A modern, fully functional e-commerce platform built with **React**, **Node.js/Express**, and **Supabase (PostgreSQL)**. Features include product browsing with search/filter/sort, shopping cart with localStorage persistence, multi-step checkout, user authentication, profile management, and order history.

---

## Features

- **Product Browsing** — Grid view with search, category filters, price range, availability, and sorting
- **Product Details** — Detailed product pages with image, description, ratings, and quantity selector
- **Shopping Cart** — Add/remove/update items, persistent via localStorage, real-time totals
- **Multi-Step Checkout** — Cart review → Shipping info → Order confirmation with backend validation
- **User Authentication** — Register, login, logout via Supabase Auth with session persistence
- **User Profile** — View and update personal + shipping information
- **Order History** — View all past orders with detailed item breakdowns
- **Responsive Design** — Optimized for mobile, tablet, and desktop
- **Secure** — Row Level Security, backend token validation, atomic order creation, server-side price calculation

---

## Technology Stack

| Layer        | Technology                          |
| ------------ | ----------------------------------- |
| Frontend     | React, Vite, React Router, Axios    |
| Backend      | Node.js, Express.js, REST API       |
| Database     | PostgreSQL (Supabase)               |
| Auth         | Supabase Authentication             |
| Frontend CDN | Netlify                             |
| Backend Host | Vercel (serverless)                 |
| Styling      | Vanilla CSS with CSS custom props   |

---

## Application Architecture

```
React Frontend (Netlify)
│
├── Supabase Auth (login/register/session)
│
└── REST API (HTTP) ──► Node.js + Express (Vercel)
                           │
                           └── Supabase PostgreSQL Database
```

- The frontend communicates with Supabase for authentication and with the Express backend for all data operations.
- The backend validates Supabase JWTs and uses the service role key for database operations.
- Atomic order creation uses a PostgreSQL `create_order` RPC function.

---

## Project Structure

```
ecommerce-platform/
├── frontend/                  # React + Vite application
│   ├── src/
│   │   ├── components/        # Reusable UI components (17)
│   │   ├── pages/             # Page components (12)
│   │   ├── context/           # AuthContext, CartContext
│   │   ├── services/          # API service layer
│   │   ├── lib/               # Supabase client
│   │   ├── styles/            # Global CSS & design system
│   │   ├── App.jsx            # Routing & layout
│   │   └── main.jsx           # Entry point
│   ├── .env.example
│   ├── netlify.toml
│   └── vite.config.js
│
├── backend/                   # Node.js + Express API
│   ├── api/
│   │   └── index.js           # Vercel serverless entry
│   ├── src/
│   │   ├── config/            # Supabase clients
│   │   ├── controllers/       # Request handlers
│   │   ├── routes/            # Express routes
│   │   ├── services/          # Business logic
│   │   ├── middleware/        # Auth, error, validation
│   │   └── app.js             # Express app setup
│   ├── .env.example
│   └── vercel.json
│
├── supabase/
│   └── schema.sql             # Full database schema + seed data
│
├── .gitignore
└── README.md
```

---

## Database Design

### Tables

| Table          | Description                                      |
| -------------- | ------------------------------------------------ |
| `categories`   | Product categories (Electronics, Clothing, etc.) |
| `products`     | Product catalog with price, stock, ratings        |
| `profiles`     | User profiles linked to `auth.users`              |
| `orders`       | Order records with shipping info and totals        |
| `order_items`  | Individual items per order (price snapshot)         |

### Key Relationships

```
auth.users ──┬── profiles (1:1)
             └── orders (1:many) ── order_items (1:many) ── products
categories (1:many) ── products
```

### Row Level Security

- **Products/Categories**: Publicly readable
- **Profiles**: Users can only read/update their own
- **Orders/Order Items**: Users can only read their own

---

## Local Installation

### Prerequisites

- Node.js 18+ and npm
- A Supabase project (free tier works)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ecommerce-platform
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in the Supabase dashboard
3. Copy the contents of `supabase/schema.sql` and run it
4. This creates all tables, indexes, RLS policies, functions, and seed data
5. Go to **Settings → API** and note your:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **`anon` public key**
   - **`service_role` secret key**

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `backend/.env` with your Supabase credentials:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
PORT=3001
```

Start the backend:

```bash
node api/index.js
```

The API will be running at `http://localhost:3001`.

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:3001
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Start the frontend:

```bash
npm run dev
```

The app will be running at `http://localhost:5173`.

---

## Environment Variables

### Frontend (`.env`)

| Variable                  | Description                     |
| ------------------------- | ------------------------------- |
| `VITE_API_URL`            | Backend API URL                 |
| `VITE_SUPABASE_URL`       | Supabase project URL            |
| `VITE_SUPABASE_ANON_KEY`  | Supabase anon/public key        |

### Backend (`.env`)

| Variable                    | Description                           |
| --------------------------- | ------------------------------------- |
| `SUPABASE_URL`              | Supabase project URL                  |
| `SUPABASE_ANON_KEY`         | Supabase anon key (token validation)  |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (DB admin)  |
| `FRONTEND_URL`              | Frontend URL for CORS                 |
| `NODE_ENV`                  | `development` or `production`         |
| `PORT`                      | Server port (default: 3001)           |

> **⚠️ Never expose `SUPABASE_SERVICE_ROLE_KEY` in the frontend or commit `.env` files.**

---

## API Endpoints

### Products (Public)

| Method | Endpoint               | Description                          |
| ------ | ---------------------- | ------------------------------------ |
| `GET`  | `/api/products`        | List products (search/filter/sort)   |
| `GET`  | `/api/products/:id`    | Single product details               |
| `GET`  | `/api/products/categories` | All categories                   |

**Query Parameters for `/api/products`:**

| Param          | Example            | Description                  |
| -------------- | ------------------ | ---------------------------- |
| `search`       | `wireless`         | Search name & description    |
| `category`     | `Electronics`      | Filter by category name      |
| `minPrice`     | `100`              | Minimum price                |
| `maxPrice`     | `500`              | Maximum price                |
| `availability` | `in_stock`         | `in_stock` or `out_of_stock` |
| `sort`         | `price_asc`        | Sort order (see below)       |
| `page`         | `1`                | Page number                  |
| `limit`        | `12`               | Items per page               |

**Sort options**: `price_asc`, `price_desc`, `name_asc`, `name_desc`, `newest`

### Profile (Protected — requires `Authorization: Bearer <token>`)

| Method | Endpoint        | Description            |
| ------ | --------------- | ---------------------- |
| `GET`  | `/api/profile`  | Get current user profile |
| `PUT`  | `/api/profile`  | Update profile         |

### Orders (Protected)

| Method | Endpoint           | Description            |
| ------ | ------------------ | ---------------------- |
| `POST` | `/api/orders`      | Create order (checkout)|
| `GET`  | `/api/orders`      | Order history          |
| `GET`  | `/api/orders/:id`  | Single order details   |

---

## Deployment

### Deploy Frontend to Netlify

1. Push your code to a Git repository (GitHub, GitLab, etc.)
2. Go to [netlify.com](https://netlify.com) and create a new site from Git
3. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Base directory**: `frontend`
4. Add environment variables in Netlify dashboard:
   - `VITE_API_URL` = your Vercel backend URL
   - `VITE_SUPABASE_URL` = your Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
5. Deploy. The `netlify.toml` handles SPA routing redirects.

### Deploy Backend to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. From the `backend` directory: `vercel`
3. Follow the prompts to link to your Vercel account
4. Add environment variables in Vercel dashboard:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `FRONTEND_URL` = your Netlify frontend URL
   - `NODE_ENV` = `production`
5. Deploy: `vercel --prod`
6. The `vercel.json` routes all requests to the Express app.

### Supabase Production

1. Your Supabase project is already production-ready
2. Ensure RLS policies are enabled (the schema.sql handles this)
3. Update the Netlify and Vercel environment variables with your Supabase credentials
4. Optionally configure custom domains in Supabase settings

---

## Security

- **Authentication**: Supabase Auth handles password hashing and JWT tokens
- **Authorization**: Backend validates JWT on every protected request
- **Row Level Security**: PostgreSQL enforces data isolation per user
- **Price Integrity**: Order totals are calculated server-side from DB prices
- **Atomic Checkout**: `create_order` RPC runs in a single PostgreSQL transaction
- **Input Validation**: All API inputs are validated before processing
- **CORS**: Configured to allow only the frontend origin
- **Environment Variables**: All secrets stored in env vars, never committed

---

## Future Improvements

- [ ] Real payment integration (Stripe, PayPal)
- [ ] Product image upload
- [ ] Admin dashboard for product/order management
- [ ] Product reviews and ratings system
- [ ] Wishlist functionality
- [ ] Email notifications (order confirmation, shipping updates)
- [ ] Advanced search with full-text PostgreSQL search
- [ ] Inventory alerts for low stock
- [ ] Coupon/discount code system
- [ ] Social login (Google, GitHub)

---

## License

MIT
