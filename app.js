// ============================================================
//  app.js — Main Server File
//  Framework: Express.js
//  Template Engine: EJS
//  Database: MySQL
// ============================================================

// ── 1. IMPORTS ──────────────────────────────────────────────
// Yeh sab "packages" hain jo humne npm se install kiye hain
const express    = require('express');      // Web server banane ke liye
const bcrypt     = require('bcrypt');       // Password encrypt karne ke liye
const path       = require('path');         // File paths handle karne ke liye
const util       = require('util');         // Callback ko Promise mein convert karne ke liye
const connection = require('./utils/connection.js'); // MySQL database connection

// ── 2. APP SETUP ─────────────────────────────────────────────
const app = express();

// MySQL query ko async/await ke saath use karne ke liye promisify karna zaroori hai
// Bina iske sirf callbacks chalte hain
connection.query = util.promisify(connection.query).bind(connection);

// EJS ko template engine set karo — res.render('file.ejs') isse kaam karta hai
app.set('view engine', 'ejs');

// ── 3. MIDDLEWARE ─────────────────────────────────────────────
// Middleware = har request aane se pehle jo code chalta hai

// Static files serve karo (CSS, images, JS) — public folder se
app.use(express.static('public'));

// Request body parse karo — form data aur JSON dono ke liye
app.use(express.urlencoded({ extended: true })); // HTML form data
app.use(express.json());                          // JSON data (fetch/axios se)


// ============================================================
//  PAGE ROUTES — Browser se aane wale GET requests
//  GET = user koi page open karta hai
// ============================================================

app.get("/", (req, res) => {
    res.render('home.ejs');
});

app.get("/about", (req, res) => {
    res.render('about.ejs');
});

app.get("/contact", (req, res) => {
    res.render('contact.ejs');
});

app.get("/joker", (req, res) => {
    res.render('joker.ejs');
});

app.get("/ackerman", (req, res) => {
    res.render('ackerman.ejs');
});

app.get("/page1", (req, res) => res.render('page1.ejs'));
app.get("/page2", (req, res) => res.render('page2.ejs'));
app.get("/page3", (req, res) => res.render('page3.ejs'));
app.get("/page4", (req, res) => res.render('page4.ejs'));


// ── Hector route — products database se nahi, directly yahan defined hain ──
// Interview tip: "Products ko database mein dalna better practice hoti"
app.get("/hector", (req, res) => {
    const products = [
        { id: 1, name: "Kabuto ThunderPro",  image: "/css/images/4part4.webp", price: 3999, description: "High-fidelity sound, punchy bass, 30hr battery." },
        { id: 2, name: "Kabuto BoomMax",     image: "/css/images/4part5.png",  price: 5499, description: "Deep bass, noise-isolation, ultra-soft ear cushions." },
        { id: 3, name: "Kabuto LiteX",       image: "/css/images/4part6.png",  price: 2749, description: "Wireless, sweat-resistant, featherlight." },
        { id: 4, name: "Kabuto UrbanPods",   image: "/css/images/4part3.webp", price: 4499, description: "Chic design, crystal-clear mic, long battery." },
        { id: 5, name: "Kabuto StudioX",     image: "/css/images/4part2.webp", price: 6299, description: "Studio-level clarity, ergonomic fit, fast charging." },
        { id: 6, name: "Kabuto MiniBeat",    image: "/css/images/4part1.webp", price: 1899, description: "Compact, fun colors, kid-safe volume." }
    ];
    res.render("hector", { products });
});


// ============================================================
//  POST ROUTES — Form submit hone par jo data aata hai
//  POST = user data bhejta hai (form, purchase, login etc.)
// ============================================================

// ── Purchase Route ───────────────────────────────────────────
// Jab user "BUY NOW" karta hai toh yeh route call hota hai
app.post("/purchase", (req, res) => {
    const { email, product_name, price } = req.body;

    // Validation — koi field empty nahi honi chahiye
    if (!email || !product_name || !price) {
        return res.status(400).send("Missing required fields.");
    }

    // ✅ SAFE SQL — ? (placeholders) use karo, directly string mein mat daalo
    // SQL Injection attack: agar directly daalo toh hacker malicious SQL inject kar sakta hai
    // Example attack: email = "' OR 1=1; DROP TABLE purchases; --"
    // Placeholders ke saath yeh impossible hai
    const sql = "INSERT INTO purchases (email, product_name, price) VALUES (?, ?, ?)";

    connection.query(sql, [email, product_name, price], (err, result) => {
        if (err) {
            console.error("DB insert error:", err);
            return res.status(500).send("Database error");
        }
        console.log("Purchase added, ID:", result.insertId);
        res.send("Purchase recorded successfully!");
    });
});


// ── Contact Form Route ───────────────────────────────────────
// Jab user contact form submit karta hai
app.post("/contactForm", (req, res) => {
    const { Email, Message } = req.body;

    // Validation
    if (!Email || !Message) {
        return res.status(400).send("Email aur Message dono required hain.");
    }

    // ✅ FIXED — pehle yahan SQL Injection vulnerability thi
    // Pehle aisa tha: `INSERT INTO contact VALUES ('${Email}', '${Message}')`
    // Yeh dangerous hai — hacker Email field mein SQL likh ke database attack kar sakta tha
    // Ab placeholders (?) use kar rahe hain — yeh safe hai
    const sql = "INSERT INTO contact (Email, Message) VALUES (?, ?)";

    connection.query(sql, [Email, Message], (error) => {
        if (error) {
            console.error("Contact form DB error:", error);
            return res.status(500).send("Database error. Please try again.");
        }
        res.send("Thanks for your message!");
    });
});


// ============================================================
//  USER AUTH ROUTES — Signup aur Login
// ============================================================

// ── Signup Page ──────────────────────────────────────────────
app.get('/user/signup', (req, res) => {
    res.render('user/signup.ejs');
});

// ── Signup Form Handler ──────────────────────────────────────
// async/await use kar rahe hain kyunki database operations time lagte hain
app.post('/user/signup', async (req, res) => {
    const { name, email, password } = req.body;

    // Step 1: Validation
    if (!name || !email || !password) {
        return res.json({ success: false, message: "All fields required." });
    }

    try {
        // Step 2: Check karo email pehle se registered toh nahi
        const existing = await connection.query(
            "SELECT * FROM users WHERE email = ?", [email]
        );

        if (existing.length > 0) {
            return res.json({ success: false, message: "Email already registered!" });
        }

        // Step 3: Password encrypt karo — kabhi bhi plain text password save mat karo
        // bcrypt.hash(password, 10) — 10 = salt rounds (jitna zyada, utna secure lekin slow)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Step 4: Database mein save karo
        await connection.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword]
        );

        return res.json({ success: true, message: "Signup successful!" });

    } catch (err) {
        console.error("Signup error:", err);
        return res.json({ success: false, message: "Database error" });
    }
});


// ── Login Page ───────────────────────────────────────────────
app.get('/user/login', (req, res) => {
    res.render('user/login.ejs');
});

// ── Login Form Handler ───────────────────────────────────────
// ⚠️ IMPORTANT: Login ke liye bcrypt.compare() use karna chahiye
// Abhi plain password check ho raha hai — yeh tab kaam karega jab password hashed nahi tha
// Future improvement: bcrypt.compare(inputPassword, hashedPasswordFromDB)
app.post("/user/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.json({ success: false, message: "Email aur password required hai." });
    }

    try {
        // Email se user dhundo
        const results = await connection.query(
            "SELECT * FROM users WHERE email = ?", [email]
        );

        if (results.length === 0) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

        const user = results[0];

        // bcrypt.compare — entered password ko hashed password se compare karta hai
        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            return res.json({ success: true, message: "Login successful" });
        } else {
            return res.json({ success: false, message: "Invalid credentials" });
        }

    } catch (err) {
        console.error("Login error:", err);
        return res.json({ success: false, message: "Server error" });
    }
});


// ============================================================
//  ERROR HANDLING MIDDLEWARE
//  Yeh tab chalta hai jab koi unhandled error aata hai
//  next(err) call karne par yeh trigger hota hai
// ============================================================
app.use((err, req, res, next) => {
    console.error("Server Error:", err.stack);
    res.status(500).send('Something went wrong. Please try again.');
});


// ============================================================
//  SERVER START
// ============================================================
app.listen(3000, (error) => {
    if (error) {
        console.error("Error starting server:", error.message);
    } else {
        console.log("Server running on http://localhost:3000");
    }
});