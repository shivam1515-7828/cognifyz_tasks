const express = require('express');
const router = express.Router();

/**
 * RESTful API CRUD Backend
 * Data is stored in memory (volatile - resets on server restart)
 */
let users = [
    { id: 1, name: "Admin User", email: "admin@cognifyz.com", phone: "1234567890" }
];

// --- 1. RENDER MAIN PAGE ---
router.get('/', (req, res) => {
    res.render('index');
});

// --- 2. GET ALL USERS (READ) ---
router.get('/users', (req, res) => {
    res.json(users);
});

// --- 3. GET SINGLE USER (READ ONE) ---
router.get('/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const user = users.find(u => u.id === id);
    if (user) {
        res.json(user);
    } else {
        res.status(404).json({ success: false, message: "User not found." });
    }
});

// --- 4. CREATE NEW USER (POST) ---
router.post('/users', (req, res) => {
    const { name, email, phone } = req.body;

    // Simple backend validation
    if (!name || !email || !phone) {
        return res.status(400).json({ success: false, message: "All fields are required." });
    }

    const newUser = {
        id: Date.now(),
        name,
        email,
        phone
    };
    users.push(newUser);
    res.status(201).json({ success: true, user: newUser });
});

// --- 5. UPDATE EXISTING USER (PUT) ---
router.put('/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { name, email, phone } = req.body;

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex !== -1) {
        // Update user data at specific index
        users[userIndex] = { ...users[userIndex], name, email, phone };
        res.json({ success: true, user: users[userIndex] });
    } else {
        res.status(404).json({ success: false, message: "User not found." });
    }
});

// --- 6. DELETE USER (DELETE) ---
router.delete('/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = users.length;
    users = users.filter(u => u.id !== id);

    if (users.length < initialLength) {
        res.json({ success: true, message: "User deleted successfully." });
    } else {
        res.status(404).json({ success: false, message: "User not found." });
    }
});

module.exports = router;
