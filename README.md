# 📦 Inventory Manager

A full-stack web app for managing inventory purchases.  
**Stack:** Node.js · Express · MySQL · Vanilla JS/HTML/CSS

---

## Features

- Add a purchase with **multiple items** in one go
- Item types stored in a separate table — retrieved via **JOIN**
- Update or delete individual items
- Delete entire purchases
- Backend validation on all fields
- Clean white-themed responsive UI

---

## Project Structure

```
inventory-app/
├── backend/
│   ├── server.js        ← Express app + all API routes
│   ├── db.js            ← MySQL connection pool
│   ├── schema.sql       ← Run this once to set up the DB
│   ├── package.json
│   └── .env.example     ← Copy to .env and fill in your DB details
├── frontend/
│   └── public/
│       └── index.html   ← Complete frontend (served by Express)
├── .gitignore
├── package.json
└── README.md
```

---

## Local Setup

### 1. Clone / download

```bash
git clone https://github.com/YOUR_USERNAME/inventory-app.git
cd inventory-app
```

### 2. Set up MySQL database

Open MySQL and run:

```bash
mysql -u root -p < backend/schema.sql
```

Or paste the contents of `backend/schema.sql` into MySQL Workbench / phpMyAdmin.

### 3. Configure environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=inventory_db
PORT=3001
```

### 4. Install dependencies and run

```bash
cd backend
npm install
npm run dev      # development (with auto-reload)
# or
npm start        # production
```

Open **http://localhost:3001** in your browser.

---

## Push to GitHub (so it works when laptop is off)

```bash
# From the project root
git init
git add .
git commit -m "Initial commit"

# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/inventory-app.git
git branch -M main
git push -u origin main
```

---

## 🚀 Host Online (Free) — Railway

Railway gives you a free Node.js server + MySQL database.

### Step 1 — Sign up
Go to **https://railway.app** → Sign in with GitHub.

### Step 2 — Create a new project
Click **"New Project"** → **"Deploy from GitHub repo"** → select your repo.

### Step 3 — Add MySQL
Inside your project: **"+ New"** → **"Database"** → **"MySQL"**.  
Railway auto-creates the database and gives you connection variables.

### Step 4 — Set environment variables
In your service → **"Variables"** tab, add:

| Key          | Value                        |
|--------------|------------------------------|
| DB_HOST      | (from Railway MySQL panel)   |
| DB_USER      | (from Railway MySQL panel)   |
| DB_PASSWORD  | (from Railway MySQL panel)   |
| DB_NAME      | railway                      |
| DB_PORT      | 3306                         |
| PORT         | 3001                         |

### Step 5 — Set start command
In **"Settings"** → **"Deploy"**, set:
```
Start Command: node backend/server.js
```

### Step 6 — Run the schema
In Railway's MySQL panel → click **"Connect"** → open the query console → paste and run the contents of `backend/schema.sql`.

### Step 7 — Deploy
Push any commit to GitHub — Railway auto-deploys.  
Your app URL appears under **"Settings → Domains"**.

---

## API Reference

| Method | Endpoint              | Description                    |
|--------|-----------------------|--------------------------------|
| GET    | `/api/item-types`     | List all item types            |
| GET    | `/api/items`          | All items (flat, with JOIN)    |
| GET    | `/api/purchases`      | All purchases with nested items|
| POST   | `/api/purchases`      | Create purchase + items        |
| PUT    | `/api/items/:id`      | Update an item                 |
| DELETE | `/api/items/:id`      | Delete an item                 |
| DELETE | `/api/purchases/:id`  | Delete a purchase + all items  |

---

## Database Schema

```sql
item_types  (id PK, type_name)
purchases   (id PK, purchase_date, created_at)
items       (id PK, purchase_id FK, item_name, item_type_id FK,
             stock_available, created_at)
```

JOIN used on every read query:
```sql
SELECT i.*, it.type_name, p.purchase_date
FROM items i
JOIN item_types it ON i.item_type_id = it.id
JOIN purchases  p  ON i.purchase_id  = p.id
```
