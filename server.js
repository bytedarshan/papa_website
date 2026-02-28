const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// =========================================
// CSV DATABASE SETUP
// =========================================
const CSV_FILE = path.join(__dirname, 'users.csv');

// Create the CSV file with headers if it doesn't exist yet
if (!fs.existsSync(CSV_FILE)) {
    fs.writeFileSync(CSV_FILE, 'name,email,password\n', 'utf8');
}

// Helper function to read all users from the CSV
const getUsers = () => {
    const data = fs.readFileSync(CSV_FILE, 'utf8');
    const lines = data.trim().split('\n');
    const users = [];
    
    // Start at 1 to skip the header row
    for (let i = 1; i < lines.length; i++) {
        const [name, email, password] = lines[i].split(',');
        if (email) users.push({ name, email, password });
    }
    return users;
};

// =========================================
// AUTHENTICATION ENDPOINTS
// =========================================

// SIGNUP ROUTE
app.post('/api/signup', (req, res) => {
    const { name, email, password } = req.body;
    const users = getUsers();

    // Check if email or company name already exists
    const existingUser = users.find(u => u.email === email || u.name === name);
    if (existingUser) {
        return res.status(400).json({ success: false, message: 'Company or Email already exists. Please login.' });
    }

    // Append new user to CSV (removing commas from inputs to avoid CSV breaking)
    const safeName = name.replace(/,/g, '');
    const safeEmail = email.replace(/,/g, '');
    const safePassword = password.replace(/,/g, '');
    
    const newLine = `${safeName},${safeEmail},${safePassword}\n`;
    fs.appendFileSync(CSV_FILE, newLine, 'utf8');
    
    res.json({ success: true, message: 'Signup successful!' });
});

// LOGIN ROUTE
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const users = getUsers();

    // Check if email exists
    const user = users.find(u => u.email === email);
    if (!user) {
        return res.status(400).json({ success: false, message: "Email doesn't exist, please sign up." });
    }

    // Check if password matches
    if (user.password !== password) {
        return res.status(400).json({ success: false, message: "Wrong password." });
    }

    // Success
    res.json({ success: true, message: 'Login successful!' });
});


// =========================================
// FLIGHT SEARCH ENDPOINT
// =========================================
app.post('/api/search-flights', async (req, res) => {
    const { from, to, date } = req.body;
    console.log(`Searching flights from ${from} to ${to} on ${date}`);

    try {
        setTimeout(() => {
            const mockFlights = [
                { airline: "IndiGo", flightNumber: "6E-101", departure: "05:30 AM", duration: "2h 10m", price: "₹4,200", logo: "✈️" },
                { airline: "Vistara", flightNumber: "UK-801", departure: "06:45 AM", duration: "2h 20m", price: "₹6,500", logo: "🛫" },
                { airline: "Air India", flightNumber: "AI-302", departure: "08:00 AM", duration: "2h 25m", price: "₹5,100", logo: "🛬" },
                { airline: "IndiGo", flightNumber: "6E-205", departure: "09:15 AM", duration: "2h 15m", price: "₹4,800", logo: "✈️" },
                { airline: "Akasa Air", flightNumber: "QP-112", departure: "11:00 AM", duration: "2h 15m", price: "₹3,900", logo: "🌤️" },
                { airline: "Air India", flightNumber: "AI-404", departure: "01:30 PM", duration: "2h 20m", price: "₹5,800", logo: "🛬" },
                { airline: "IndiGo", flightNumber: "6E-318", departure: "03:45 PM", duration: "2h 10m", price: "₹5,200", logo: "✈️" },
                { airline: "Vistara", flightNumber: "UK-899", departure: "05:00 PM", duration: "2h 30m", price: "₹7,200", logo: "🛫" },
                { airline: "IndiGo", flightNumber: "6E-412", departure: "07:30 PM", duration: "2h 15m", price: "₹5,400", logo: "✈️" },
                { airline: "Akasa Air", flightNumber: "QP-224", departure: "08:45 PM", duration: "2h 10m", price: "₹4,100", logo: "🌤️" },
                { airline: "Air India", flightNumber: "AI-505", departure: "10:30 PM", duration: "2h 15m", price: "₹4,900", logo: "🛬" }
            ];
            res.json({ success: true, data: mockFlights });
        }, 1200); 
    } catch (error) {
        console.error("Error fetching flights:", error);
        res.status(500).json({ success: false, message: "Failed to fetch flights" });
    }
});

app.listen(PORT, () => {
    console.log(`Flight Server running smoothly on http://localhost:${PORT}`);
});