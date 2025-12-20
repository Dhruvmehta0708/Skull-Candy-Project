const util = require('util');
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');
const connection = require('./utils/connection.js'); // Your MySQL connection
const app = express();

const bodyParser = require("body-parser");

// Promisify connection query
connection.query = util.promisify(connection.query).bind(connection);

// Set EJS as template engine
app.set('view engine', 'ejs');

// Serve static files
app.use(express.static('public'));

// Parse data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


app.use(express.json());


// Home route
app.get("/", (req, res) => {
    res.render('home.ejs');
});

// About route
app.get("/about", (req, res) => {
    res.render('about.ejs');
});

// Contact route
app.get("/contact", (req, res) => {
    res.render('contact.ejs');
});

// Kabuto route
app.get("/kabuto", (req, res) => {
    res.render('kabuto.ejs');
});

// Luther route
app.get("/luther", (req, res) => {
    res.render('luther.ejs');
});

// Joker route
app.get("/joker", (req, res) => {
    res.render('joker.ejs');
});

// Page routes
app.get("/page1", (req, res) => {
    res.render('page1.ejs');
});

app.get("/page2", (req, res) => {
    res.render('page2.ejs');
});

app.get("/page3", (req, res) => {
    res.render('page3.ejs');
});

app.get("/page4", (req, res) => {
    res.render('page4.ejs');
});

// Ackerman
app.get("/ackerman", (req, res) => {
    res.render('ackerman.ejs');
});

// Hector products
app.get("/hector", (req, res) => {
    const products = [
        { id: 1, name: "Wireless Headphones", image: "/css/images/2PAGING1.png", price: 2999, description: "Experience crystal-clear sound with noise cancellation and 20 hours of battery life." },
        { id: 2, name: "Smartwatch", image: "/css/images/2paging2.png", price: 4999, description: "Track your health, fitness, and notifications with this sleek modern smartwatch." },
        { id: 3, name: "Gaming Mouse", image: "/css/images/2paging3.png", price: 1599, description: "High precision gaming mouse with customizable DPI and RGB lighting." },
        { id: 4, name: "Bluetooth Speaker", image: "/css/images/2paging4.webp", price: 2499, description: "Portable speaker with powerful bass and 10-hour battery backup." },
        { id: 5, name: "Laptop Backpack", image: "/css/images/2paging5.webp", price: 1999, description: "Water-resistant stylish backpack with multiple compartments for gadgets and accessories." },
        { id: 6, name: "Laptop Backpack", image: "/css/images/2paging6.webp", price: 1999, description: "Water-resistant stylish backpack with multiple compartments for gadgets and accessories." }
    ];
    res.render("hector", { products });
});

app.post("/purchase", (req, res) => {
  const { email, product_name, price } = req.body;

  if (!email || !product_name || !price) {
    return res.status(400).send("Missing required fields.");
  }

  const sql = "INSERT INTO purchases (email, product_name, price) VALUES (?, ?, ?)";
  connection.query(sql, [email, product_name, price], (err, result) => {
    if (err) {
      console.error(" DB insert error:", err);
      return res.status(500).send("Database error");
    }
    console.log(" Purchase added:", result.insertId);
    res.send(" Purchase recorded successfully!");
  });
});

// =================== USER ROUTES (EXISTING) ===================

// User signup
app.get('/user/signup', (req, res) => {
    res.render('user/signup.ejs');
});

// Handle signup form
app.post('/user/signup', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.json({ success: false, message: "All fields required." });
    } else {
        try {
           const existing = await connection.query("SELECT * FROM users WHERE email = ?", [email]);

            if (existing.length > 0) {
                return res.json({ success: false, message: "Email already registered!" });
            } else {
                const hashedPassword = await bcrypt.hash(password, 10);
                await connection.query(
                    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
                    [name, email, hashedPassword]
                );
                return res.json({ success: true, message: "Signup successful!" });
            }
        } catch (err) {
            console.error(err);
            return res.json({ success: false, message: "Database error" });
        }
    }
});

// User login page
app.get('/user/login', (req, res) => {
    res.render('user/login.ejs');
});

// Handle login form
app.post("/user/login", (req, res) => {
  const sql = "SELECT * FROM login WHERE email=? AND password=?";
  const values = [req.body.email, req.body.password];
  connection.query(sql, values, (error, results) => {
    if(error){
        res.json({ success: false, message: error.message });
    } else if(results.length > 0){
        res.json({ success: true, message: "Login successful" });
    } else {
        res.json({ success: false, message: "Invalid credentials" });
    }
  });
});

app.post("/contactForm", (req, res) => {
  const { Email, Message } = req.body;

  const sql = `INSERT INTO contact (Email, Message) VALUES ('${Email}', '${Message}')`;
  connection.query(sql, (error) => {
    if (error) {
      res.send(error.message);
    } else {
      res.send(" Thanks for your Message !");
    }
  });
});



// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

// Start server
app.listen(3000, (error) => {
    if (error) {
        console.error("Error starting server:", error.message);
    } else {
        console.log("Server is running on port 3000...");
        console.log("Admin panel: http://localhost:3000/admin/dashboardlogin");
    }
});