# 🎓 DBMS Viva Voce Master Preparation Guide
### Project: Smart Campus Lost & Found Management System
**Course:** Database Management Systems (DBMS) Lab & Theory

---

## 📑 Table of Contents
1. [1-Minute Project Elevator Pitch](#1-1-minute-project-elevator-pitch)
2. [Database Schema & ER Design](#2-database-schema--er-design)
3. [Integrity Constraints & Keys](#3-integrity-constraints--keys)
4. [Database Normalization (1NF, 2NF, 3NF)](#4-database-normalization-1nf-2nf-3nf)
5. [SQL Command Categories (DDL, DML, DQL, DCL, TCL)](#5-sql-command-categories-ddl-dml-dql-dcl-tcl)
6. [Joins & Subqueries in this Project](#6-joins--subqueries-in-this-project)
7. [Transactions & ACID Properties](#7-transactions--acid-properties)
8. [Indexes & Performance Optimization](#8-indexes--performance-optimization)
9. [Top 30 Rapid-Fire Viva Questions & Answers](#9-top-30-rapid-fire-viva-questions--answers)
10. [10-Second Live Demonstration Checklist](#10-10-second-live-demonstration-checklist)

---

## 1. 1-Minute Project Elevator Pitch
> *"If the examiner asks: 'Tell me about your project in 1 minute.'"*

**Answer:**
> "Our project is the **Smart Campus Lost & Found Management System**. It is a full-stack DBMS application built using a **3-tier architecture**: **HTML/CSS/JavaScript** on the frontend, **Node.js/Express (or Python)** on the application layer, and a normalized **relational database (MySQL/SQLite)** on the data layer.
>
> The problem it solves is the unorganized and informal handling of lost belongings on college campuses. The database consists of **5 normalized tables (Student, Location, Admin, Item, Claim)** satisfying **3NF**. It demonstrates all core DBMS principles: **primary and foreign key constraints**, **cascading rules**, **multi-table joins**, **aggregate grouping**, and atomic **TCL transactions** to ensure that when an admin verifies a claim, the item status and claim records update together without data anomalies."

---

## 2. Database Schema & ER Design

### 2.1 The 5 Entities
1. **Student:** Holds student profiles (`student_id`, `name`, `email`, `department`, `year_of_study`).
2. **Location:** Stores physical campus areas (`location_id`, `location_name`, `building`, `floor`).
3. **Admin:** Stores authorized reviewers (`admin_id`, `admin_name`, `email`, `password_hash`).
4. **Item:** Stores lost and found belongings (`item_id`, `title`, `description`, `category`, `item_type`, `item_status`, `report_date`, `student_id`, `location_id`).
5. **Claim:** Stores ownership claims filed by students against items (`claim_id`, `item_id`, `student_id`, `claim_date`, `claim_description`, `claim_status`, `reviewed_by`).

### 2.2 Entity Relationships & Cardinality
| Relationship | Cardinality | Explanation |
|---|---|---|
| **Student $\rightarrow$ Item** | **1 : N** (One-to-Many) | One student can report multiple lost or found items. Each item is reported by exactly one student. |
| **Location $\rightarrow$ Item** | **1 : N** (One-to-Many) | One location can have multiple items lost or found within it. |
| **Item $\rightarrow$ Claim** | **1 : N** (One-to-Many) | One item can receive multiple conflicting claims from different claimants. |
| **Student $\rightarrow$ Claim** | **1 : N** (One-to-Many) | One student can submit multiple claims for different lost items. |
| **Admin $\rightarrow$ Claim** | **1 : N** (One-to-Many) | One administrator can review and decide multiple claims. |

---

## 3. Integrity Constraints & Keys

### 3.1 Types of Keys Used
- **Primary Key (PK):** Uniquely identifies each tuple in a relation (`student_id`, `location_id`, `admin_id`, `item_id`, `claim_id`). All are surrogate auto-incremented integers.
- **Candidate Key / Unique Key (UK):** Alternate attributes that can uniquely identify a row (`Student.email`, `Location.location_name`, `Admin.email`).
- **Foreign Key (FK):** Creates referential link between tables:
  - `Item.student_id` $\rightarrow$ `Student.student_id`
  - `Item.location_id` $\rightarrow$ `Location.location_id`
  - `Claim.item_id` $\rightarrow$ `Item.item_id`
  - `Claim.student_id` $\rightarrow$ `Student.student_id`
  - `Claim.reviewed_by` $\rightarrow$ `Admin.admin_id`

### 3.2 Referential Integrity Rules
- `ON DELETE CASCADE` (Student $\rightarrow$ Item, Student $\rightarrow$ Claim): If a student record is removed, all their reported items and claims are automatically cleaned up to prevent orphan records.
- `ON DELETE RESTRICT` (Location $\rightarrow$ Item): Prevents deletion of a campus building if there are active items mapped to it.
- `ON DELETE SET NULL` (Admin $\rightarrow$ Claim): If an admin account is deactivated, the claim decision remains intact with `reviewed_by` set to `NULL`.

---

## 4. Database Normalization (1NF, 2NF, 3NF)
> *"Examiners will always ask why your schema is normalized and what anomalies you prevented."*

### 4.1 First Normal Form (1NF)
- **Rule:** Every column must hold atomic (indivisible) values; no multivalued attributes or repeating groups.
- **Project Example:** If student Rahul lost both a *Wallet* and a *Calculators*, an un-normalized design might store:
  $$\text{lost\_items} = \text{'Wallet, Calculator'}$$
  This violates 1NF. In our database, each item is stored as an **individual row** in `Item`, maintaining atomicity.

### 4.2 Second Normal Form (2NF)
- **Rule:** The relation must be in 1NF and have **no partial functional dependency** (no non-prime attribute should depend on a proper subset of any candidate key).
- **Project Example:** Because all 5 tables use **single-attribute primary keys** (`item_id`, `student_id`), partial dependency on a composite key is structurally impossible. Hence, 2NF is automatically satisfied.

### 4.3 Third Normal Form (3NF)
- **Rule:** The relation must be in 2NF and have **no transitive dependencies** (a non-key attribute cannot determine another non-key attribute: $X \rightarrow Y$ where neither is a candidate key).
- **Project Example:**
  - *Non-3NF design:* Storing building details directly in `Item`:
    $$\text{ITEM}(\text{item\_id}, \text{title}, \text{location\_id}, \text{building}, \text{floor})$$
    Here, $\text{item\_id} \rightarrow \text{location\_id}$, and $\text{location\_id} \rightarrow \text{building}$.
    This creates a transitive dependency: $\text{item\_id} \rightarrow \text{building}$.
  - *Resolution:* Location details are separated into the `Location` table:
    $$\text{LOCATION}(\underline{\text{location\_id}}, \text{location\_name}, \text{building}, \text{floor})$$
    `Item` only retains the foreign key `location_id`.

### 4.4 Anomalies Prevented
1. **Insertion Anomaly:** We can add a new campus location (e.g. "Bay 3") even if no items have been lost there yet.
2. **Update Anomaly:** If a building is renamed, we update it in **one row** in `Location`, rather than hundreds of rows in `Item`.
3. **Deletion Anomaly:** Deleting an item report does not erase the campus building record from the system.

---

## 5. SQL Command Categories (DDL, DML, DQL, DCL, TCL)

| Category | Full Form | Purpose | Examples Used in Project |
|---|---|---|---|
| **DDL** | Data Definition Language | Defines & modifies database structure/schema. Auto-committed. | `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`, `CREATE INDEX`, `TRUNCATE` |
| **DML** | Data Manipulation Language | Operates on rows inside tables. Can be committed or rolled back. | `INSERT INTO Item`, `UPDATE Item`, `DELETE FROM Item` |
| **DQL** | Data Query Language | Retrieves & filters stored data. | `SELECT ... WHERE ... GROUP BY ... HAVING ... ORDER BY` |
| **DCL** | Data Control Language | Manages access rights and security privileges. | `GRANT SELECT, INSERT ON ...`, `REVOKE DELETE ON ...` |
| **TCL** | Transaction Control Language | Manages transactions and enforces ACID consistency. | `START TRANSACTION`, `COMMIT`, `ROLLBACK`, `SAVEPOINT` |

### Critical Viva Comparison: `DELETE` vs `TRUNCATE` vs `DROP`
| Feature | `DELETE` | `TRUNCATE` | `DROP` |
|---|---|---|---|
| **Category** | DML | DDL | DDL |
| **Action** | Deletes specific rows matching `WHERE` | Deletes all rows; resets auto-increment | Deletes table data + schema completely |
| **Speed** | Slower (logs row-by-row) | Faster (deallocates data pages) | Instant |
| **Rollback** | Can be rolled back (in transaction) | Cannot be rolled back in MySQL | Cannot be rolled back |
| **WHERE Clause** | Yes (`WHERE item_id = 5`) | No | No |

---

## 6. Joins & Subqueries in this Project

### 6.1 Multi-Table `INNER JOIN` (Item + Student + Location)
Used on the **Browse Items** page:
```sql
SELECT 
    I.item_id, I.title, I.category, I.item_status,
    S.name AS reported_by, L.location_name, L.building
FROM Item I
INNER JOIN Student S ON I.student_id = S.student_id
INNER JOIN Location L ON I.location_id = L.location_id
ORDER BY I.report_date DESC;
```
*Explanation:* Matches every item with the student who reported it and the exact campus location.

### 6.2 4-Table `LEFT JOIN` (Claim Audit)
Used on the **Claims** and **Admin** portal:
```sql
SELECT 
    C.claim_id, C.claim_date, C.claim_status,
    I.title AS item_name,
    Claimant.name AS claimant_name,
    COALESCE(A.admin_name, 'Pending Review') AS verified_by
FROM Claim C
INNER JOIN Item I ON C.item_id = I.item_id
INNER JOIN Student Claimant ON C.student_id = Claimant.student_id
LEFT JOIN Admin A ON C.reviewed_by = A.admin_id;
```
*Why `LEFT JOIN` on Admin?* If a claim is still `PENDING`, `reviewed_by` is `NULL`. An `INNER JOIN` would exclude pending claims; a `LEFT JOIN` keeps them visible while showing `'Pending Review'`.

### 6.3 Subquery with `IN`
Finds students who have submitted at least one claim:
```sql
SELECT student_id, name, department
FROM Student
WHERE student_id IN (
    SELECT DISTINCT student_id FROM Claim
);
```

### 6.4 Aggregate Query with `GROUP BY` and `HAVING`
Categorizes items and filters categories with frequent reports:
```sql
SELECT category, COUNT(*) AS item_count
FROM Item
GROUP BY category
HAVING COUNT(*) > 2
ORDER BY item_count DESC;
```

---

## 7. Transactions & ACID Properties

### 7.1 What is ACID?
- **A (Atomicity):** "All or nothing." If any query inside a transaction fails, all previously executed steps are rolled back.
- **C (Consistency):** Database transitions only from one valid state satisfying all constraints to another.
- **I (Isolation):** Concurrent transactions execute independently without dirty reads.
- **D (Durability):** Once a transaction is committed, data persists even in case of system power failure.

### 7.2 Where is it implemented in this project?
In `backend/controllers/claimController.js` and `backend/server.py` during **Admin Claim Verification**:
```sql
START TRANSACTION;

-- Step 1: Mark the claim as approved
UPDATE Claim 
SET claim_status = 'APPROVED', reviewed_by = 1 
WHERE claim_id = 3;

-- Step 2: Mark the item as claimed
UPDATE Item 
SET item_status = 'CLAIMED' 
WHERE item_id = 5;

-- Step 3: Automatically reject any competing claims for this item
UPDATE Claim 
SET claim_status = 'REJECTED', reviewed_by = 1 
WHERE item_id = 5 AND claim_id != 3 AND claim_status = 'PENDING';

COMMIT; -- Permanently persist all changes
```
*Why transaction is required:* Without a transaction, if Step 1 succeeds and the server crashes before Step 2, a student's claim is marked approved, but the item remains `'OPEN'`, allowing someone else to claim the same object.

---

## 8. Indexes & Performance Optimization

### 8.1 Indexes Created in `schema.sql`
```sql
CREATE INDEX idx_item_category ON Item(category);
CREATE INDEX idx_item_type ON Item(item_type);
CREATE INDEX idx_item_status ON Item(item_status);
```

### 8.2 Why Indexes?
- **Without an index:** Searching for `WHERE category = 'Electronics'` requires a **Full Table Scan ($O(N)$)** checking every row.
- **With a B-Tree index:** Search time drops to **$O(\log N)$** by traversing tree pointers directly to matching leaf nodes.

---

## 9. Top 30 Rapid-Fire Viva Questions & Answers

#### Q1: What is a Database Management System (DBMS)?
> **Ans:** A DBMS is software designed to store, retrieve, manage, and manipulate data systematically while ensuring security, data integrity, and multi-user concurrency.

#### Q2: What is the difference between DBMS and RDBMS?
> **Ans:** DBMS stores data as flat files or hierarchical trees with no formal relationships. RDBMS (like MySQL) stores data in tables (relations) connected through Primary-Foreign Key relationships and enforces normalization and ACID properties.

#### Q3: What is a Primary Key?
> **Ans:** A column or combination of columns that uniquely identifies every row in a table. It cannot contain `NULL` values and must be unique.

#### Q4: Can a table have multiple Primary Keys?
> **Ans:** No, a table can only have **one** Primary Key. However, that primary key can consist of multiple columns (called a **Composite Key**).

#### Q5: What is the difference between Primary Key and Unique Key?
> **Ans:** A Primary Key does not allow any `NULL` values and there is only one per table. A Unique Key allows one `NULL` value (in MySQL) and a table can have multiple Unique constraints.

#### Q6: What is a Foreign Key?
> **Ans:** A field in one table that references the Primary Key of another table, establishing a parent-child relationship and ensuring referential integrity.

#### Q7: What happens when you delete a row referenced by a Foreign Key?
> **Ans:** It depends on the constraint rule:
> - `CASCADE`: Child rows are automatically deleted.
> - `RESTRICT` / `NO ACTION`: Database rejects deletion with an error.
> - `SET NULL`: Child row's foreign key column becomes `NULL`.

#### Q8: What is Database Normalization?
> **Ans:** Normalization is the process of structuring relational tables to eliminate redundancy, avoid insertion/update/deletion anomalies, and ensure functional dependencies make sense.

#### Q9: What is 1NF?
> **Ans:** A relation is in 1NF if all attribute values are atomic (no arrays, lists, or comma-separated values) and there are no repeating groups.

#### Q10: What is 2NF?
> **Ans:** A relation is in 2NF if it is in 1NF and contains no partial dependencies—every non-key attribute must depend on the whole primary key.

#### Q11: What is 3NF?
> **Ans:** A relation is in 3NF if it is in 2NF and has no transitive dependencies—non-key attributes must not depend on other non-key attributes.

#### Q12: What is Boyce-Codd Normal Form (BCNF)?
> **Ans:** A stricter version of 3NF where for every functional dependency $X \rightarrow Y$, the determinant $X$ must be a super key.

#### Q13: What is a Functional Dependency?
> **Ans:** A relationship between attributes where the value of one attribute uniquely determines the value of another (denoted $X \rightarrow Y$).

#### Q14: What is an ER Diagram?
> **Ans:** An Entity-Relationship (ER) Diagram is a graphical representation of the database structure showing entities (rectangles), attributes (ovals), and relationships (diamonds).

#### Q15: What is Cardinality in ER modeling?
> **Ans:** Cardinality specifies the numerical count of relationships between entities: One-to-One (1:1), One-to-Many (1:N), and Many-to-Many (M:N).

#### Q16: What is an INNER JOIN?
> **Ans:** An `INNER JOIN` returns only the rows where there is a matching value in both joined tables.

#### Q17: What is a LEFT OUTER JOIN?
> **Ans:** A `LEFT JOIN` returns all rows from the left table and matched rows from the right table. Unmatched right table columns return `NULL`.

#### Q18: What is the difference between `WHERE` and `HAVING`?
> **Ans:** `WHERE` filters individual rows **before** aggregation. `HAVING` filters aggregated groups **after** `GROUP BY`.

#### Q19: Name standard SQL Aggregate functions.
> **Ans:** `COUNT()`, `SUM()`, `AVG()`, `MIN()`, and `MAX()`.

#### Q20: What is a Subquery?
> **Ans:** A query nested inside another query (e.g. inside `WHERE`, `FROM`, or `SELECT`), enclosed in parentheses.

#### Q21: What is a Correlated Subquery?
> **Ans:** A subquery that references columns from the outer query. It executes once for each row evaluated by the outer query.

#### Q22: What is a Transaction?
> **Ans:** A logical unit of work comprising one or more database operations that must be executed in an all-or-nothing manner.

#### Q23: What does `COMMIT` do?
> **Ans:** `COMMIT` permanently saves all changes made during the current transaction to persistent disk storage.

#### Q24: What does `ROLLBACK` do?
> **Ans:** `ROLLBACK` undoes all modifications performed since the start of the transaction or up to a specified `SAVEPOINT`.

#### Q25: What is a `SAVEPOINT`?
> **Ans:** A checkpoint within a transaction that allows partial rollback without cancelling the entire transaction.

#### Q26: What is an Index in SQL?
> **Ans:** A data structure (typically a B+ Tree) that stores pointer references to table rows, dramatically accelerating search and query retrieval times.

#### Q27: What is the difference between Clustered and Non-Clustered index?
> **Ans:** A Clustered Index alters the physical storage order of rows on disk (only 1 per table, typically the Primary Key). A Non-Clustered index creates a separate pointer structure pointing back to the data rows.

#### Q28: What is SQL Injection and how is it prevented?
> **Ans:** SQL Injection is a vulnerability where malicious SQL commands are entered through user inputs. It is prevented by using **Parameterized Queries (Prepared Statements)** with `?` placeholders.

#### Q29: What is a View in SQL?
> **Ans:** A virtual table based on the result-set of an SQL query. It does not store physical data itself, but presents a customized view for security or convenience.

#### Q30: What is a Trigger in DBMS?
> **Ans:** A stored procedure that automatically executes (fires) in response to a specific event (`INSERT`, `UPDATE`, `DELETE`) on a particular table.

---

## 10. 10-Second Live Demonstration Checklist
During viva, when the examiner asks to see the working project:

1. **Start the server:**
   Double-click [`start_server.bat`](file:///c:/Users/ajink/OneDrive/Desktop/dbms/dbms_project/CampusLostFound/start_server.bat).
2. **Open browser:**
   Go to [http://localhost:5000](http://localhost:5000).
3. **Show Dashboard:** Point out real-time `COUNT()` aggregates (Total Lost, Found, Pending Claims).
4. **Show Report Item:** Fill out a report for a lost item (demonstrates SQL `INSERT`).
5. **Show Browse:** Filter by Category or Type (demonstrates SQL `WHERE`, `ORDER BY`, `LIKE`).
6. **Submit a Claim:** Click *"Claim This"* on an open item and input proof (demonstrates Foreign Key relationship).
7. **Show Admin Verification:** Go to **Admin Portal**, click **Approve** on the pending claim (demonstrates **TCL Transaction** updating Claim to `APPROVED` and Item to `CLAIMED` simultaneously).
