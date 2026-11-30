# Smart Campus Lost & Found Management System (DBMS Project)

A full-stack Database Management System (DBMS) project built with **MySQL**, **Node.js (Express)**, and **HTML/CSS/JavaScript**.

---

## 📁 Project Structure

```text
CampusLostFound/
│
├── frontend/
│   ├── index.html          # Dashboard with real-time statistics
│   ├── report.html         # Report lost/found items with smart match
│   ├── browse.html         # Search & filter items + submit claims modal
│   ├── claims.html         # Track ownership claims
│   ├── admin.html          # Admin portal for claim verification & item status
│   │
│   ├── css/
│   │   └── style.css       # Responsive styling
│   │
│   └── js/
│       ├── dashboard.js    # Dashboard API calls & rendering
│       ├── items.js        # Item submission, browsing & claiming
│       ├── claims.js       # Claims tracking & join queries
│       └── admin.js        # Admin transactions & status updates
│
├── backend/
│   ├── server.js           # Express application entry point
│   ├── db.js               # MySQL connection pool configuration
│   │
│   ├── routes/
│   │   ├── items.js        # Item API endpoints
│   │   ├── claims.js       # Claim API endpoints
│   │   └── dashboard.js    # Statistics & aggregate endpoints
│   │
│   └── controllers/
│       ├── itemController.js   # Items business logic & SQL operations
│       └── claimController.js  # Claims verification & TCL transactions
│
├── database/
│   ├── schema.sql          # DDL commands: database, tables, constraints, indexes
│   ├── sample_data.sql     # DML commands: students, locations, admins, items, claims
│   └── queries.sql         # Comprehensive DDL, DML, DQL, Joins, Subqueries, DCL, TCL
│
├── .env.example            # Sample environment variables
├── package.json            # Node.js dependencies & scripts
└── README.md               # Complete documentation
```

---

## 🚀 Quick Setup Instructions

### Step 1: Database Setup (MySQL)
1. Open **MySQL Workbench**, **phpMyAdmin (XAMPP)**, or the MySQL command line:
   ```bash
   mysql -u root -p
   ```
2. Run the `database/schema.sql` file to create the database and tables:
   ```sql
   source database/schema.sql;
   ```
3. Run the `database/sample_data.sql` file to load sample data:
   ```sql
   source database/sample_data.sql;
   ```

### Step 2: Backend Setup (Node.js)
1. Open terminal inside `CampusLostFound`:
   ```bash
   cd CampusLostFound
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your database connection in `.env`:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=campus_lost_found
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

*(Note: The frontend also includes a built-in fallback demo mode, so you can test the interface by opening `frontend/index.html` directly in any web browser.)*

---

## 🗄️ Relational Database Schema & Entities

1. **Student** (`student_id` PK, `name`, `email` UK, `department`, `year_of_study`)
2. **Location** (`location_id` PK, `location_name` UK, `building`, `floor`)
3. **Admin** (`admin_id` PK, `admin_name`, `email` UK, `password_hash`)
4. **Item** (`item_id` PK, `title`, `description`, `category`, `item_type`, `item_status`, `report_date`, `student_id` FK, `location_id` FK)
5. **Claim** (`claim_id` PK, `item_id` FK, `student_id` FK, `claim_date`, `claim_description`, `claim_status`, `reviewed_by` FK)

---

## 📐 Normalization

- **1NF (First Normal Form):** Every cell contains single, atomic values. Repeating groups like listing multiple lost items in a single cell have been separated into foreign key-linked individual records in the `Item` table.
- **2NF (Second Normal Form):** All tables have single-attribute primary keys (`student_id`, `location_id`, `admin_id`, `item_id`, `claim_id`). Therefore, no partial dependencies exist on a composite key.
- **3NF (Third Normal Form):** All non-key attributes are strictly dependent only on the primary key. For instance, location attributes (`building`, `floor`) are not stored redundantly in `Item`; instead, only the foreign key `location_id` is maintained, removing transitive dependencies (`item_id -> location_id -> building`).

