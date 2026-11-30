const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campus_lost_found',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test connection
(async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✓ Successfully connected to MySQL database: ' + (process.env.DB_NAME || 'campus_lost_found'));
        connection.release();
    } catch (err) {
        console.error('⚠️ MySQL Connection Warning:', err.message);
        console.log('Ensure MySQL server is running (e.g. XAMPP, WAMP, MySQL Server) and schema.sql has been imported.');
    }
})();

module.exports = pool;

