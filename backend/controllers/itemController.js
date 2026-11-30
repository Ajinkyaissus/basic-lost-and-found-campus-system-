const db = require('../db');

// GET /api/items - Retrieve all items with search & filter support
exports.getAllItems = async (req, res) => {
    try {
        const { search, category, item_type, item_status, location_id, sort } = req.query;

        let query = `
            SELECT 
                I.item_id,
                I.title,
                I.description,
                I.category,
                I.item_type,
                I.item_status,
                DATE_FORMAT(I.report_date, '%Y-%m-%d') AS report_date,
                I.student_id,
                S.name AS reporter_name,
                S.email AS reporter_email,
                I.location_id,
                L.location_name,
                L.building,
                L.floor,
                (SELECT COUNT(*) FROM Claim C WHERE C.item_id = I.item_id) AS total_claims
            FROM Item I
            INNER JOIN Student S ON I.student_id = S.student_id
            INNER JOIN Location L ON I.location_id = L.location_id
            WHERE 1=1
        `;

        const params = [];

        if (search) {
            query += ` AND (I.title LIKE ? OR I.description LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`);
        }

        if (category && category !== 'ALL') {
            query += ` AND I.category = ?`;
            params.push(category);
        }

        if (item_type && item_type !== 'ALL') {
            query += ` AND I.item_type = ?`;
            params.push(item_type);
        }

        if (item_status && item_status !== 'ALL') {
            query += ` AND I.item_status = ?`;
            params.push(item_status);
        }

        if (location_id && location_id !== 'ALL') {
            query += ` AND I.location_id = ?`;
            params.push(location_id);
        }

        if (sort === 'oldest') {
            query += ` ORDER BY I.report_date ASC, I.item_id ASC`;
        } else {
            query += ` ORDER BY I.report_date DESC, I.item_id DESC`;
        }

        const [rows] = await db.query(query, params);
        res.json({ success: true, count: rows.length, data: rows });
    } catch (error) {
        console.error('Error fetching items:', error);
        res.status(500).json({ success: false, message: 'Database error fetching items', error: error.message });
    }
};

// GET /api/items/:id - Retrieve single item with details
exports.getItemById = async (req, res) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT 
                I.item_id,
                I.title,
                I.description,
                I.category,
                I.item_type,
                I.item_status,
                DATE_FORMAT(I.report_date, '%Y-%m-%d') AS report_date,
                S.student_id,
                S.name AS reporter_name,
                S.email AS reporter_email,
                S.department AS reporter_department,
                L.location_id,
                L.location_name,
                L.building,
                L.floor
            FROM Item I
            INNER JOIN Student S ON I.student_id = S.student_id
            INNER JOIN Location L ON I.location_id = L.location_id
            WHERE I.item_id = ?
        `;
        const [rows] = await db.query(query, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        // Fetch claims for this item
        const [claims] = await db.query(`
            SELECT 
                C.claim_id,
                C.claim_date,
                C.claim_description,
                C.claim_status,
                S.name AS claimant_name
            FROM Claim C
            INNER JOIN Student S ON C.student_id = S.student_id
            WHERE C.item_id = ?
            ORDER BY C.claim_date DESC
        `, [id]);

        res.json({ success: true, data: { ...rows[0], claims } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error retrieving item', error: error.message });
    }
};

// POST /api/items - Report a new Lost or Found item
exports.createItem = async (req, res) => {
    try {
        const { title, description, category, item_type, report_date, student_id, location_id } = req.body;

        if (!title || !category || !item_type || !student_id || !location_id) {
            return res.status(400).json({ success: false, message: 'Missing required item fields' });
        }

        const date = report_date || new Date().toISOString().slice(0, 10);

        const insertQuery = `
            INSERT INTO Item (title, description, category, item_type, item_status, report_date, student_id, location_id)
            VALUES (?, ?, ?, ?, 'OPEN', ?, ?, ?)
        `;

        const [result] = await db.query(insertQuery, [
            title,
            description || '',
            category,
            item_type,
            date,
            student_id,
            location_id
        ]);

        res.status(201).json({
            success: true,
            message: 'Item reported successfully!',
            itemId: result.insertId
        });
    } catch (error) {
        console.error('Error creating item:', error);
        res.status(500).json({ success: false, message: 'Error reporting item', error: error.message });
    }
};

// PUT /api/items/:id - Update item status or details
exports.updateItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, item_status, location_id } = req.body;

        const [result] = await db.query(`
            UPDATE Item
            SET 
                title = COALESCE(?, title),
                description = COALESCE(?, description),
                category = COALESCE(?, category),
                item_status = COALESCE(?, item_status),
                location_id = COALESCE(?, location_id)
            WHERE item_id = ?
        `, [title, description, category, item_status, location_id, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        res.json({ success: true, message: 'Item updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating item', error: error.message });
    }
};

// DELETE /api/items/:id - Remove invalid item report
exports.deleteItem = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM Item WHERE item_id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        res.json({ success: true, message: 'Item deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting item', error: error.message });
    }
};

// GET /api/items/smart-match - Smart Item Matching (Blueprint Section 11)
exports.getSmartMatches = async (req, res) => {
    try {
        const { category, title, item_type } = req.query;

        // If item is LOST, look for FOUND items (and vice-versa)
        const oppositeType = item_type === 'LOST' ? 'FOUND' : 'LOST';

        let query = `
            SELECT 
                I.item_id,
                I.title,
                I.description,
                I.category,
                I.item_type,
                I.item_status,
                DATE_FORMAT(I.report_date, '%Y-%m-%d') AS report_date,
                L.location_name
            FROM Item I
            JOIN Location L ON I.location_id = L.location_id
            WHERE I.item_type = ? AND I.item_status = 'OPEN'
        `;
        const params = [oppositeType];

        if (category) {
            query += ` AND I.category = ?`;
            params.push(category);
        }

        if (title) {
            // Check word matching
            const words = title.trim().split(/\s+/).slice(0, 3);
            if (words.length > 0) {
                const likeClauses = words.map(() => `(I.title LIKE ? OR I.description LIKE ?)`).join(' OR ');
                query += ` AND (${likeClauses})`;
                words.forEach(w => params.push(`%${w}%`, `%${w}%`));
            }
        }

        query += ` ORDER BY I.report_date DESC LIMIT 5`;

        const [matches] = await db.query(query, params);
        res.json({ success: true, count: matches.length, matches });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error finding matches', error: error.message });
    }
};

// GET /api/items/meta/locations - List campus locations
exports.getLocations = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Location ORDER BY location_name ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching locations', error: error.message });
    }
};

// GET /api/items/meta/students - List students
exports.getStudents = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT student_id, name, email, department FROM Student ORDER BY name ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching students', error: error.message });
    }
};

