import express from 'express';
import * as usersController from '../controllers/users.js';

const router = express.Router();

// Registration
router.get('/register', usersController.showRegister);
router.post('/register', usersController.register);

// Login
router.get('/login', usersController.showLogin);
router.post('/login', usersController.login);

// Logout
router.get('/logout', usersController.logout);

export default router;