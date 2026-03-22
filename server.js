// Importing essential modules
const express = require('express');
const path = require('path');
// Import routes from our routes folder
const indexRouter = require('./routes/index');

const app = express();
const PORT = process.env.PORT || 3000;

// ----- CONFIGURATION -----
// Set EJS as our templating engine
app.set('view engine', 'ejs');
// Define where our EJS view files are stored
app.set('views', path.join(__dirname, 'views'));

// ----- MIDDLEWARE -----
// Serve static files (like style.css) from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));
// Middleware to parse JSON bodies (essential for Fetch/AJAX requests)
app.use(express.json());
// Middleware to parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// ----- ROUTING -----
// Use our defined router for the root path
app.use('/', indexRouter);

// ----- SERVER START -----
app.listen(PORT, () => {
    console.log(`\n🚀 Server is up and running!`);
    console.log(`📍 Access your project at: http://localhost:${PORT}\n`);
});
