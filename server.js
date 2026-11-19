import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import session from 'express-session';
import flash from './src/middleware/flash.js';
import { testConnection } from './src/models/db.js';
import router from './src/routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// EJS configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views'));
// Middleware to parse form data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'cse340-development-secret',
    resave: false,
    saveUninitialized: false
}));

// Flash messages
app.use(flash);
// Routes
app.get('/', (req, res) => {
    res.render('home', { title: 'Home' });
});

app.use(router);

// Start server
app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
    await testConnection();
});