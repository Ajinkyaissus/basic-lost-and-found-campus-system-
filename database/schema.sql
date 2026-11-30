-- ============================================================
-- SMART CAMPUS LOST & FOUND MANAGEMENT SYSTEM
-- Database Definition (DDL)
-- ============================================================

-- 1. Create Database
CREATE DATABASE IF NOT EXISTS campus_lost_found;
USE campus_lost_found;

-- Drop tables if they already exist (in reverse order of foreign key dependencies)
DROP TABLE IF EXISTS Claim;
DROP TABLE IF EXISTS Item;
DROP TABLE IF EXISTS Admin;
DROP TABLE IF EXISTS Location;
DROP TABLE IF EXISTS Student;

-- 2. Table: Student
CREATE TABLE Student (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    department VARCHAR(50) NOT NULL,
    year_of_study INT NOT NULL
);

-- 3. Table: Location
CREATE TABLE Location (
    location_id INT PRIMARY KEY AUTO_INCREMENT,
    location_name VARCHAR(100) UNIQUE NOT NULL,
    building VARCHAR(100) NOT NULL,
    floor INT
);

-- 4. Table: Admin
CREATE TABLE Admin (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    admin_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL
);

-- 5. Table: Item
CREATE TABLE Item (
    item_id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    item_type ENUM('LOST', 'FOUND') NOT NULL,
    item_status ENUM('OPEN', 'CLAIMED', 'RETURNED', 'CLOSED') DEFAULT 'OPEN',
    report_date DATE NOT NULL,
    student_id INT NOT NULL,
    location_id INT NOT NULL,

    FOREIGN KEY (student_id)
        REFERENCES Student(student_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    FOREIGN KEY (location_id)
        REFERENCES Location(location_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- 6. Table: Claim
CREATE TABLE Claim (
    claim_id INT PRIMARY KEY AUTO_INCREMENT,
    item_id INT NOT NULL,
    student_id INT NOT NULL,
    claim_date DATE NOT NULL,
    claim_description TEXT NOT NULL,
    claim_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    reviewed_by INT NULL,

    FOREIGN KEY (item_id)
        REFERENCES Item(item_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    FOREIGN KEY (student_id)
        REFERENCES Student(student_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    FOREIGN KEY (reviewed_by)
        REFERENCES Admin(admin_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

-- Index creation for faster search performance (DDL)
CREATE INDEX idx_item_category ON Item(category);
CREATE INDEX idx_item_type ON Item(item_type);
CREATE INDEX idx_item_status ON Item(item_status);
CREATE INDEX idx_claim_status ON Claim(claim_status);

