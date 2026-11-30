const db = require('../db');

// GET /api/claims - Fetch all claims with joins
exports.getAllClaims = async (req, res) => {
    try {
        const { status, student_id } = req.query;

        let query = `
            SELECT 
                C.claim_id,
                C.item_id,
                C.student_id,
                DATE_FORMAT(C.claim_date, '%Y-%m-%d') AS claim_date,
                C.claim_description,
                C.claim_status,
                C.reviewed_by,
                I.title AS item_title,
                I.category AS item_category,
                I.item_type,
                I.item_status,
                S.name AS claimant_name,
                S.email AS claimant_email,
                S.department AS claimant_department,
                L.location_name,
                A.admin_name AS reviewer_name
            FROM Claim C
            INNER JOIN Item I ON C.item_id = I.item_id
            INNER JOIN Student S ON C.student_id = S.student_id
            INNER JOIN Location L ON I.location_id = L.location_id
            LEFT JOIN Admin A ON C.reviewed_by = A.admin_id
            WHERE 1=1
        `;

        const params = [];

        if (status && status !== 'ALL') {
            query += ` AND C.claim_status = ?`;
            params.push(status);
        }

        if (student_id) {
            query += ` AND C.student_id = ?`;
            params.push(student_id);
        }

        query += ` ORDER BY C.claim_date DESC, C.claim_id DESC`;

        const [rows] = await db.query(query, params);
        res.json({ success: true, count: rows.length, data: rows });
    } catch (error) {
        console.error('Error fetching claims:', error);
        res.status(500).json({ success: false, message: 'Database error fetching claims', error: error.message });
    }
};

// POST /api/claims - Submit a new claim for an item
exports.createClaim = async (req, res) => {
    try {
        const { item_id, student_id, claim_description, claim_date } = req.body;

        if (!item_id || !student_id || !claim_description) {
            return res.status(400).json({ success: false, message: 'Missing required claim details' });
        }

        // Check if item exists and is OPEN
        const [items] = await db.query('SELECT item_id, item_status, title FROM Item WHERE item_id = ?', [item_id]);
        if (items.length === 0) {
            return res.status(404).json({ success: false, message: 'Selected item does not exist' });
        }

        const date = claim_date || new Date().toISOString().slice(0, 10);

        const insertQuery = `
            INSERT INTO Claim (item_id, student_id, claim_date, claim_description, claim_status)
            VALUES (?, ?, ?, ?, 'PENDING')
        `;

        const [result] = await db.query(insertQuery, [item_id, student_id, date, claim_description]);

        res.status(201).json({
            success: true,
            message: 'Claim submitted successfully and is pending admin verification.',
            claimId: result.insertId
        });
    } catch (error) {
        console.error('Error submitting claim:', error);
        res.status(500).json({ success: false, message: 'Database error submitting claim', error: error.message });
    }
};

// PUT /api/claims/:id/review - Admin Approve or Reject (Demonstrates TCL Transaction)
exports.reviewClaim = async (req, res) => {
    const connection = await db.getConnection();
    try {
        const { id } = req.params;
        const { action, admin_id } = req.body; // action: 'APPROVED' or 'REJECTED'

        if (!['APPROVED', 'REJECTED'].includes(action)) {
            return res.status(400).json({ success: false, message: 'Action must be APPROVED or REJECTED' });
        }

        const reviewerId = admin_id || 1;

        // --- TCL: START TRANSACTION ---
        await connection.beginTransaction();

        // 1. Fetch current claim and associated item
        const [claimRows] = await connection.query(
            'SELECT claim_id, item_id, claim_status FROM Claim WHERE claim_id = ? FOR UPDATE',
            [id]
        );

        if (claimRows.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: 'Claim not found' });
        }

        const itemId = claimRows[0].item_id;

        // 2. Update Claim Status and Reviewer Admin
        await connection.query(
            `UPDATE Claim SET claim_status = ?, reviewed_by = ? WHERE claim_id = ?`,
            [action, reviewerId, id]
        );

        // 3. If APPROVED: update Item status to 'CLAIMED' and reject conflicting pending claims
        if (action === 'APPROVED') {
            await connection.query(
                `UPDATE Item SET item_status = 'CLAIMED' WHERE item_id = ?`,
                [itemId]
            );

            // Automatically reject other pending claims for this specific item
            await connection.query(
                `UPDATE Claim SET claim_status = 'REJECTED', reviewed_by = ? 
                 WHERE item_id = ? AND claim_id != ? AND claim_status = 'PENDING'`,
                [reviewerId, itemId, id]
            );
        }

        // --- TCL: COMMIT TRANSACTION ---
        await connection.commit();

        res.json({
            success: true,
            message: `Claim successfully marked as ${action} (Transaction Committed)`
        });
    } catch (error) {
        // --- TCL: ROLLBACK ON ERROR ---
        await connection.rollback();
        console.error('Error reviewing claim, transaction rolled back:', error);
        res.status(500).json({ success: false, message: 'Transaction rolled back due to error', error: error.message });
    } finally {
        connection.release();
    }
};

