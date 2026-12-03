import bcrypt from 'bcrypt';
import {
  registerUser,
  authenticateUser,
  getAllUsers
} from '../models/users.js';
import {
    getVolunteeredProjectsByUserId
} from '../models/volunteers.js';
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
// Middleware factory to require a specific role
const requireRole = (role) => {
  return (req, res, next) => {
    // Check if user is logged in
    if (!req.session || !req.session.user) {
      req.flash('error', 'You must be logged in to access this page.');
      return res.redirect('/login');
    }

    // Check if user has the required role
    if (req.session.user.role_name !== role) {
      req.flash('error', 'You do not have permission to access this page.');
      return res.redirect('/dashboard');
    } 

    // User has the required role
    next();
  };
};
// Show user dashboard
const showDashboard = async (req, res) => {
    try {
        const user = req.session.user;

        const name = `${user.user_firstname} ${user.user_lastname}`;
        const email = user.user_email;

        const volunteeredProjects =
            await getVolunteeredProjectsByUserId(user.user_id);

        res.render('dashboard', {
            title: 'Dashboard',
            name,
            email,
            volunteeredProjects
        });
    } catch (error) {
        console.error('Error loading dashboard:', error);
        req.flash('error', 'Unable to load your dashboard.');
        res.redirect('/');
    }
};
// Show all registered users (admin only)
const showUsers = async (req, res) => {
  try {
    const users = await getAllUsers();

    res.render('users', {
      title: 'Users',
      users
    });
  } catch (error) {
    console.error('Error retrieving users:', error);
    req.flash('error', 'Unable to retrieve users.');
    res.redirect('/dashboard');
  }
};
export {
  showRegister,
  register,
  showLogin,
  login,
  logout,
  requireLogin,
  showDashboard,
  showUsers,
  requireRole
};