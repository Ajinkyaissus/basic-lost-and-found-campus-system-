-- ============================================================
-- SMART CAMPUS LOST & FOUND MANAGEMENT SYSTEM
-- Comprehensive DBMS Instructions & Queries
-- Categorized by DDL, DML, DQL, JOINs, Subqueries, DCL, and TCL
-- ============================================================

USE campus_lost_found;

-- ============================================================
-- 1. DDL (DATA DEFINITION LANGUAGE)
-- Commands that define, alter, and manage database schema/structures
-- ============================================================

-- 1.1 CREATE TABLE (Example: Creating a feedback/audit log table)
CREATE TABLE IF NOT EXISTS SystemLog (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    action_name VARCHAR(100) NOT NULL,
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 1.2 ALTER TABLE: Add a new column to Student
ALTER TABLE Student ADD COLUMN phone_number VARCHAR(15) NULL;

-- 1.3 ALTER TABLE: Modify column definition
ALTER TABLE Student MODIFY COLUMN phone_number VARCHAR(20) NULL;

-- 1.4 ALTER TABLE: Drop the added column
ALTER TABLE Student DROP COLUMN phone_number;

-- 1.5 CREATE INDEX: Speed up searches by title
CREATE INDEX idx_item_title ON Item(title);

-- 1.6 DROP INDEX: Remove an index
DROP INDEX idx_item_title ON Item;

-- 1.7 TRUNCATE TABLE: Empty all rows without deleting table structure
TRUNCATE TABLE SystemLog;

-- 1.8 DROP TABLE: Remove table completely
DROP TABLE IF EXISTS SystemLog;


-- ============================================================
-- 2. DML (DATA MANIPULATION LANGUAGE)
-- Commands that insert, modify, and delete table data
-- ============================================================

-- 2.1 INSERT: Add a new student record
INSERT INTO Student (name, email, department, year_of_study)
VALUES ('Neha Sharma', 'neha.s@campus.edu', 'Computer Science', 1);

-- 2.2 INSERT: Report a newly lost item
INSERT INTO Item (title, description, category, item_type, item_status, report_date, student_id, location_id)
VALUES ('Casio Vintage Digital Watch', 'Gold metallic wrist watch with stopwatch', 'Personal Accessories', 'LOST', 'OPEN', CURDATE(), 1, 3);

-- 2.3 UPDATE: Change status of an item when claimed or returned
UPDATE Item
SET item_status = 'RETURNED'
WHERE item_id = 7;

-- 2.4 UPDATE: Approve a pending claim and assign reviewer admin
UPDATE Claim
SET claim_status = 'APPROVED', reviewed_by = 1
WHERE claim_id = 1;

-- 2.5 DELETE: Delete a specific item report (e.g. invalid report)
DELETE FROM Item
WHERE item_id = 999;


-- ============================================================
-- 3. DQL (DATA QUERY LANGUAGE) & AGGREGATE FUNCTIONS
-- Commands used to fetch and analyze data
-- ============================================================

-- 3.1 Basic SELECT with WHERE condition
SELECT item_id, title, category, item_type, report_date
FROM Item
WHERE item_status = 'OPEN';

-- 3.2 SELECT with ORDER BY (Sort recent items first)
SELECT item_id, title, category, report_date
FROM Item
WHERE item_type = 'LOST'
ORDER BY report_date DESC;

-- 3.3 AGGREGATE FUNCTION: COUNT total lost vs found items
SELECT item_type, COUNT(*) AS total_items
FROM Item
GROUP BY item_type;

-- 3.4 AGGREGATE FUNCTION: MIN and MAX report dates
SELECT 
    MIN(report_date) AS earliest_report_date,
    MAX(report_date) AS latest_report_date
FROM Item;

-- 3.5 GROUP BY: Count items by category
SELECT category, COUNT(*) AS count_per_category
FROM Item
GROUP BY category
ORDER BY count_per_category DESC;

-- 3.6 GROUP BY with HAVING: Filter categories with more than 2 items
SELECT category, COUNT(*) AS total_items
FROM Item
GROUP BY category
HAVING COUNT(*) > 2;

-- 3.7 AGGREGATE FUNCTION: Claim status distribution
SELECT claim_status, COUNT(*) AS total_claims
FROM Claim
GROUP BY claim_status;


-- ============================================================
-- 4. JOINS (COMBINING RELATED TABLES)
-- ============================================================

-- 4.1 INNER JOIN: Item details with Reporter Name and Location
SELECT 
    I.item_id,
    I.title,
    I.category,
    I.item_type,
    I.item_status,
    I.report_date,
    S.name AS reported_by,
    S.email AS reporter_email,
    L.location_name,
    L.building
FROM Item I
INNER JOIN Student S ON I.student_id = S.student_id
INNER JOIN Location L ON I.location_id = L.location_id
ORDER BY I.report_date DESC;

-- 4.2 MULTI-TABLE JOIN: Full Claim Audit (Claimant, Item, Location & Admin)
SELECT 
    C.claim_id,
    C.claim_date,
    C.claim_status,
    C.claim_description,
    I.title AS item_name,
    I.category,
    Claimant.name AS claimant_name,
    Claimant.email AS claimant_email,
    L.location_name,
    COALESCE(A.admin_name, 'Pending Review') AS reviewed_by_admin
FROM Claim C
INNER JOIN Item I ON C.item_id = I.item_id
INNER JOIN Student Claimant ON C.student_id = Claimant.student_id
INNER JOIN Location L ON I.location_id = L.location_id
LEFT JOIN Admin A ON C.reviewed_by = A.admin_id
ORDER BY C.claim_date DESC;

-- 4.3 LEFT JOIN: All students and items they reported (even students with 0 items)
SELECT 
    S.student_id,
    S.name,
    S.department,
    COUNT(I.item_id) AS total_items_reported
FROM Student S
LEFT JOIN Item I ON S.student_id = I.student_id
GROUP BY S.student_id, S.name, S.department
ORDER BY total_items_reported DESC;


-- ============================================================
-- 5. SUBQUERIES & NESTED QUERIES
-- ============================================================

-- 5.1 Subquery with IN: Students who have submitted at least one claim
SELECT student_id, name, email, department
FROM Student
WHERE student_id IN (
    SELECT DISTINCT student_id 
    FROM Claim
);

-- 5.2 Correlated Subquery: Items that currently have pending claims
SELECT item_id, title, category, item_status
FROM Item I
WHERE EXISTS (
    SELECT 1 FROM Claim C
    WHERE C.item_id = I.item_id AND C.claim_status = 'PENDING'
);

-- 5.3 Complex Subquery: Items that received more claims than the average claim count per item
SELECT item_id, title, category
FROM Item
WHERE item_id IN (
    SELECT item_id
    FROM Claim
    GROUP BY item_id
    HAVING COUNT(*) > (
        SELECT AVG(claims_per_item)
        FROM (
            SELECT COUNT(*) AS claims_per_item
            FROM Claim
            GROUP BY item_id
        ) AS sub_counts
    )
);


-- ============================================================
-- 6. DCL (DATA CONTROL LANGUAGE)
-- Commands that manage user access and permissions
-- ============================================================

-- 6.1 Create database users for the application
-- CREATE USER 'lostfound_user'@'localhost' IDENTIFIED BY 'UserPassword123!';
-- CREATE USER 'lostfound_admin'@'localhost' IDENTIFIED BY 'AdminPassword123!';

-- 6.2 GRANT permissions: Read and write permissions for normal app user
-- GRANT SELECT, INSERT, UPDATE ON campus_lost_found.* TO 'lostfound_user'@'localhost';

-- 6.3 GRANT full permissions to Admin
-- GRANT ALL PRIVILEGES ON campus_lost_found.* TO 'lostfound_admin'@'localhost';

-- 6.4 REVOKE permissions (e.g. revoke DELETE from standard user)
-- REVOKE DELETE ON campus_lost_found.* FROM 'lostfound_user'@'localhost';

-- 6.5 Apply privilege updates
-- FLUSH PRIVILEGES;


-- ============================================================
-- 7. TCL (TRANSACTION CONTROL LANGUAGE)
-- Commands that ensure ACID properties during multi-step updates
-- ============================================================

-- Scenario: When an admin approves a claim, two things must happen atomically:
-- 1. The claim status becomes 'APPROVED'
-- 2. The item status becomes 'CLAIMED' or 'RETURNED'
-- If any step fails, ROLLBACK undoes changes; if both succeed, COMMIT saves them.

START TRANSACTION;

-- Step A: Update Claim to APPROVED
UPDATE Claim
SET claim_status = 'APPROVED', reviewed_by = 1
WHERE claim_id = 1;

-- Savepoint example
SAVEPOINT after_claim_approval;

-- Step B: Update corresponding Item status
UPDATE Item
SET item_status = 'CLAIMED'
WHERE item_id = 2;

-- If all queries succeed:
COMMIT;

-- In case of any error during execution:
-- ROLLBACK TO after_claim_approval; -- or ROLLBACK;

