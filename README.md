# ShopSphere Analytics Dashboard

A full-stack sales analytics dashboard developed using the MERN stack. This project helps monitor sales performance, revenue, customer details, and order analytics in real time, with full-stack deployment on Vercel and an automatic in-memory demo fallback for zero-config local development.

---

## Live Demo

**Frontend:**  
https://shopsphere-analytics.vercel.app

**Backend API:**  
https://shopsphere-analytics.vercel.app  
- Health Check: https://shopsphere-analytics.vercel.app/health  
- API Test: https://shopsphere-analytics.vercel.app/api/test

---

## Features

- Admin Login Authentication (`bcryptjs` + plaintext legacy compatibility)
- JWT Authentication (`1h` expiration, raw or `Bearer` token support)
- Automatic Demo Admin Seeding (`admin@shopsphere.com` / `admin123`)
- In-Memory Demo Store Fallback when `MONGO_URI` is not set
- Sales Analytics Dashboard
- Revenue Summary
- Monthly Sales Analytics
- Top Customers Analytics
- Order Management
- Real-time Updates using Socket.IO (local/persistent server environments)
- Responsive User Interface
- MongoDB Atlas Integration & Vercel Full-Stack Deployment

---

## Tech Stack

### Frontend
- React
- Vite
- Axios
- CSS

### Backend
- Node.js
- Express.js
- Socket.IO
- JWT (`jsonwebtoken`)
- Bcrypt.js (`bcryptjs`)

### Database
- MongoDB Atlas & Mongoose (with automatic in-memory demo fallback when `MONGO_URI` is unset)

### Deployment
- Vercel (Vite Frontend + Express Serverless API via `frontend/api/index.js` & `frontend/vercel.json`)

---

## Project Structure

```
shopsphere-analytics
│
├── frontend
│   ├── api
│   │   ├── _backend          # Express app & routes bundled for Vercel Serverless Functions
│   │   ├── index.js          # Vercel serverless entrypoint
│   │   └── package.json
│   ├── public
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── services
│   │   └── styles
│   ├── package.json
│   ├── vercel.json           # API & SPA rewrites
│   └── vite.config.js
│
├── backend
│   ├── config
│   │   ├── db.js             # MongoDB connection + in-memory fallback + admin seeding
│   │   ├── jwt.js            # JWT secret helper
│   │   └── memoryStore.js    # In-memory demo store with sample orders
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## Installation

### Clone the Repository

```bash
git clone https://github.com/tulasip682-wq/shopsphere-analytics.git
cd shopsphere-analytics
```

---

## Backend Setup (Local)

```bash
cd backend
npm install
```

*(Optional)* Create a `.env` file in `backend/` to connect MongoDB Atlas instead of the built-in in-memory demo store:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm start
```

The backend runs on `http://localhost:3000` (health check: `http://localhost:3000/health`).

---

## Frontend Setup (Local)

Open another terminal:

```bash
cd frontend
npm install
```

*(Optional)* Create a `.env` file in `frontend/` (defaults to `http://localhost:3000` in development):

```env
VITE_API_URL=http://localhost:3000
```

Run the frontend:

```bash
npm run dev
```

Open `http://localhost:5173/`.

---

## Demo Login

**Email**

```
admin@shopsphere.com
```

**Password**

```
admin123
```

---

## Deployment (Vercel)

Both the frontend and Express API are deployed together on **Vercel** from the `frontend` directory:

- **Rewrites:** Configured in `frontend/vercel.json` to route `/auth/*`, `/orders*`, `/analytics/*`, `/health`, and `/api/test` to `frontend/api/index.js`, and all other routes to `/index.html`.
- **Environment Variables on Vercel:**
  - `VITE_API_URL` = `https://shopsphere-analytics.vercel.app`
  - *(Optional)* `MONGO_URI` = your MongoDB Atlas connection string (uses in-memory demo store if omitted)
  - *(Optional)* `JWT_SECRET` = production JWT signing secret

---

## API Endpoints

### Authentication

```
POST /auth/login
POST /auth/create-admin
```

### Orders

```
GET  /orders
POST /orders
POST /orders/bulk
GET  /orders/count
GET  /orders/recent
```

### Analytics (Admin JWT Required)

```
GET /analytics/revenue
GET /analytics/monthly-sales
GET /analytics/top-customers
```

### Health & Test

```
GET /health
GET /api/test
```

---

## What I Learned

- Building a full-stack MERN application
- Creating REST APIs with Express.js
- Connecting MongoDB Atlas using Mongoose (and designing an in-memory fallback)
- Implementing JWT & Bcrypt authentication
- Using Socket.IO for real-time updates
- Connecting frontend and backend using Axios
- Managing environment variables
- Deploying both frontend and Express API on Vercel
- Using Git and GitHub for version control

---

## Future Improvements

- Product Management
- User Management
- Export Reports
- Search and Filter Options
- Charts with More Analytics
- Role-Based Access Control

---

## Author

**Tulasi Priya G**

B.Sc. Computer Science with Data Analytics

GitHub: https://github.com/tulasip682-wq

---

## License

This project is created for learning and educational purposes.
