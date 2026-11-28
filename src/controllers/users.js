import bcrypt from 'bcrypt';
import {
  registerUser,
  authenticateUser
} from '../models/users.js';

// Show registration page
const showRegister = async (req, res) => {
  res.render('register', {
    title: 'Register'
  });
};

// Process registration
const register = async (req, res) => {
  const { firstname, lastname, email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await registerUser(
      firstname,
      lastname,
      email,
      hashedPassword
    );

    if (result) {
      req.flash('notice', 'Registration successful. Please log in.');
      res.redirect('/login');
    } else {
      req.flash('notice', 'Registration failed. Please try again.');
      res.redirect('/register');
    }
  } catch (error) {
    console.error(error);
    req.flash('notice', 'Registration failed. Please try again.');
    res.redirect('/register');
  }
};

// Show login page
const showLogin = async (req, res) => {
  res.render('login', {
    title: 'Login'
  });
};

// Process login
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await authenticateUser(email, password);

    if (user) {
      req.session.user = user;
      req.flash('notice', 'Login successful.');
      res.redirect('/');
    } else {
      req.flash('notice', 'Email or password is incorrect.');
      res.redirect('/login');
    }
  } catch (error) {
    console.error(error);
    req.flash('notice', 'Login failed. Please try again.');
    res.redirect('/login');
  }
};

// Logout
const logout = async (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error('Logout error:', error);
      return res.redirect('/');
    }

    res.redirect('/');
  });
};
// Middleware to protect routes that require login
const requireLogin = (req, res, next) => {
  if (!req.session || !req.session.user) {
    req.flash('error', 'You must be logged in to access that page.');
    return res.redirect('/login');
  }

  next();
};
// Show user dashboard
const showDashboard = (req, res) => {
  const user = req.session.user;

  const name = `${user.user_firstname} ${user.user_lastname}`;
  const email = user.user_email;

  res.render('dashboard', {
    title: 'Dashboard',
    name,
    email
  });
};
export {
  showRegister,
  register,
  showLogin,
  login,
  logout,
  requireLogin,
  showDashboard
};