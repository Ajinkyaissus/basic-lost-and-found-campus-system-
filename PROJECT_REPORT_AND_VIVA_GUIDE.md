# Smart Campus Lost & Found Management System
## DBMS Project Report, Schema Design & Viva Preparation Guide

---

## 1. Project Overview & Problem Statement

### 1.1 Problem Statement
In educational institutions and university campuses, students and staff routinely misplace personal belongings such as ID cards, wallets, calculators, earphones, books, keys, lab aprons, and electronic accessories. Traditional campus recovery relies on informal noticeboards, word of mouth, or cluttered messaging groups. These traditional methods suffer from:
- Lack of centralized records and tracking.
- High risk of fraudulent or duplicate ownership claims.
- No historical records or analytics on high-loss campus zones.
- Inefficiency in connecting found articles with their rightful owners.

### 1.2 Proposed Solution
The **Smart Campus Lost & Found Management System** provides a centralized, secure relational database platform where:
1. Students report lost articles with descriptions and locations.
2. Students and campus security register found belongings.
3. Automated smart matching connects complementary lost and found listings.
4. Students submit ownership claims with verifying descriptions.
5. Campus administrators review proof and verify ownership using atomic **SQL Transactions (TCL)**.

---

## 2. Technology Stack & System Architecture

```text
+--------------------------------------------------------+
|                      PRESENTATION                      |
|          HTML5 + Modern CSS3 + JavaScript (ES6)        |
|  - Real-time Dashboard, Report Form, Smart Matching    |
|  - Filterable Catalog, Claim Modal & Admin Portal      |
+--------------------------------------------------------+
                           |
                           | HTTP / JSON REST API
                           v
+--------------------------------------------------------+
|                    APPLICATION LOGIC                   |
|                  Node.js + Express.js                  |
|  - REST Endpoints (/api/items, /api/claims, /stats)   |
|  - Transaction Management (START TRANSACTION, COMMIT)  |
+--------------------------------------------------------+
                           |
                           | Parameterized SQL Queries
                           v
+--------------------------------------------------------+
|                     DATA STORAGE                       |
|                     MySQL 8.0+                         |
|  - Normalized Schema (1NF, 2NF, 3NF)                   |
|  - Constraints: PK, FK, UNIQUE, ENUM, INDEXES          |
+--------------------------------------------------------+
```

---

## 3. Relational Schema & Data Dictionary

### Table 1: `Student`
Represents registered students in the campus ecosystem.
| Column Name | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `student_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique student identifier |
| `name` | VARCHAR(100) | NOT NULL | Full name of the student |
| `email` | VARCHAR(100) | UNIQUE, NOT NULL | Campus university email |
| `department` | VARCHAR(50) | NOT NULL | Academic branch / department |
| `year_of_study`| INT | NOT NULL | Current academic year (1 to 4) |

### Table 2: `Location`
Represents specific campus buildings, zones, and floors.
| Column Name | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `location_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique location identifier |
| `location_name` | VARCHAR(100) | UNIQUE, NOT NULL | Distinct location description |
| `building` | VARCHAR(100) | NOT NULL | Campus block or pavilion |
| `floor` | INT | NULL | Floor level (0 = Ground) |

### Table 3: `Admin`
Authorized campus personnel and security managers.
| Column Name | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `admin_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique administrator ID |
| `admin_name` | VARCHAR(100) | NOT NULL | Staff member full name |
| `email` | VARCHAR(100) | UNIQUE, NOT NULL | Admin email address |
| `password_hash`| VARCHAR(255) | NOT NULL | Encrypted authentication secret |

### Table 4: `Item`
Lost or found article records.
| Column Name | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `item_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique item identifier |
| `title` | VARCHAR(100) | NOT NULL | Brief name of the article |
| `description` | TEXT | NULL | Identifying marks, color, brand |
| `category` | VARCHAR(50) | NOT NULL | Category classification |
| `item_type` | ENUM | 'LOST', 'FOUND' | Whether lost or found |
| `item_status` | ENUM | 'OPEN','CLAIMED','RETURNED','CLOSED' | Current status lifecycle |
| `report_date` | DATE | NOT NULL | Date incident was logged |
| `student_id` | INT | FOREIGN KEY $\rightarrow$ `Student` | Student who reported |
| `location_id` | INT | FOREIGN KEY $\rightarrow$ `Location` | Campus location where lost/found |

### Table 5: `Claim`
Ownership claims submitted against items.
| Column Name | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `claim_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique claim identifier |
| `item_id` | INT | FOREIGN KEY $\rightarrow$ `Item` | Claimed article |
| `student_id` | INT | FOREIGN KEY $\rightarrow$ `Student` | Claimant student |
| `claim_date` | DATE | NOT NULL | Date of claim submission |
| `claim_description` | TEXT | NOT NULL | Claimant proof & description |
| `claim_status`| ENUM | 'PENDING','APPROVED','REJECTED' | Approval status |
| `reviewed_by` | INT | FOREIGN KEY $\rightarrow$ `Admin` (NULL) | Reviewer administrator |

---

## 4. Normalization Analysis (1NF, 2NF, 3NF)

### 4.1 First Normal Form (1NF)
- **Requirement:** Each attribute must contain atomic (indivisible) values; no multivalued columns or repeating groups.
- **Applied Solution:** If a student lost multiple items simultaneously (e.g. `Wallet, ID Card`), storing them in a comma-separated list violates 1NF. In our schema, every lost or found object is entered as its own individual record in the `Item` table referencing the single `student_id`.

### 4.2 Second Normal Form (2NF)
- **Requirement:** Table must be in 1NF, and all non-key attributes must be fully functionally dependent on the entire primary key (no partial dependencies).
- **Applied Solution:** All tables (`Student`, `Location`, `Admin`, `Item`, `Claim`) have single-attribute surrogate primary keys (`student_id`, `item_id`, etc.). Since there are no composite primary keys, partial dependency is structurally impossible.

### 4.3 Third Normal Form (3NF)
- **Requirement:** Table must be in 2NF, and no transitive dependency can exist (non-key attribute determined by another non-key attribute).
- **Applied Solution:**
  - *Violation avoided:* In `Item`, we do not store `building` or `floor`. If `Item` had `(item_id, title, location_id, building, floor)`, the dependency chain would be:
    $$\text{item\_id} \rightarrow \text{location\_id} \rightarrow \text{building}$$
    This transitive dependency would cause update anomalies.
  - *Correct 3NF Structure:* `building` and `floor` are stored exclusively in `Location(location_id, location_name, building, floor)`. `Item` only stores the foreign key `location_id`.

---

## 5. Summary of DBMS Commands Implemented

### 5.1 DDL (Data Definition Language)
- `CREATE DATABASE campus_lost_found;`
- `CREATE TABLE Student (...)`, `CREATE TABLE Item (...)`, etc.
- `ALTER TABLE Student ADD COLUMN phone_number VARCHAR(15);`
- `CREATE INDEX idx_item_category ON Item(category);`
- `DROP TABLE IF EXISTS SystemLog;`

### 5.2 DML (Data Manipulation Language)
- `INSERT INTO Item (...) VALUES (...)` (Logged when reporting an item).
- `INSERT INTO Claim (...) VALUES (...)` (Logged when claiming an item).
- `UPDATE Claim SET claim_status = 'APPROVED' WHERE claim_id = ?;`
- `UPDATE Item SET item_status = 'CLAIMED' WHERE item_id = ?;`
- `DELETE FROM Item WHERE item_id = ?;` (Admin removing invalid report).

### 5.3 DQL & Aggregates
- `SELECT COUNT(*) FROM Item WHERE item_type = 'LOST';`
- `SELECT category, COUNT(*) FROM Item GROUP BY category HAVING COUNT(*) > 2;`
- `SELECT MIN(report_date), MAX(report_date) FROM Item;`

### 5.4 Multi-Table JOINs
- `INNER JOIN`: Item details joined with Student reporter and Location name.
- `LEFT JOIN`: Claim audit linking Claimant Student, Item, Location, and Admin reviewer.

### 5.5 TCL (Transaction Control Language)
```sql
START TRANSACTION;
UPDATE Claim SET claim_status = 'APPROVED', reviewed_by = 1 WHERE claim_id = 1;
UPDATE Item SET item_status = 'CLAIMED' WHERE item_id = 2;
COMMIT;
-- In case of failure: ROLLBACK;
```

---

## 6. Top Viva / Exam Questions & Answers

**Q1: What is the difference between DDL and DML?**
> *Answer:* DDL (Data Definition Language) defines the database structure and schema (e.g., `CREATE`, `ALTER`, `DROP`, `TRUNCATE`). Changes are auto-committed. DML (Data Manipulation Language) operates on the data inside the tables (e.g., `INSERT`, `UPDATE`, `DELETE`).

**Q2: What is Referential Integrity and how is it enforced?**
> *Answer:* Referential Integrity ensures that a foreign key value in a child table always points to an existing primary key value in the parent table. Enforced via `FOREIGN KEY ... REFERENCES parent_table(key) ON DELETE CASCADE / RESTRICT`.

**Q3: What are the ACID properties and where did you implement them?**
> *Answer:*
> - **A (Atomicity):** All steps succeed or none do.
> - **C (Consistency):** Database transitions from one valid state to another.
> - **I (Isolation):** Concurrent transactions do not interfere with each other.
> - **D (Durability):** Committed data is never lost.
> *Implementation:* In our `reviewClaim` feature, `START TRANSACTION` ensures that approving a claim and marking the item `CLAIMED` happens atomically with `COMMIT` or `ROLLBACK`.

**Q4: What is the difference between `DELETE` and `TRUNCATE`?**
> *Answer:* `DELETE` is a DML command that removes specific rows matching a `WHERE` clause, activates triggers, and can be rolled back. `TRUNCATE` is a DDL command that deallocates all table data pages at once; it is faster and cannot be filtered with a `WHERE` clause.

**Q5: What is the purpose of Database Normalization?**
> *Answer:* Normalization organizes tables to minimize data redundancy and eliminate insertion, update, and deletion anomalies while maintaining data integrity.

