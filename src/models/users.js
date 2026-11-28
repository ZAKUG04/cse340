import db from './db.js';
import bcrypt from 'bcrypt';

const registerUser = async (firstname, lastname, email, password) => {
  const query = `
    INSERT INTO users (
      user_firstname,
      user_lastname,
      user_email,
      user_password,
      role_id
    )
    VALUES (
      $1, $2, $3, $4,
      (SELECT role_id FROM roles WHERE role_name = 'user')
    )
    RETURNING user_id;
  `;

  const result = await db.query(query, [
    firstname,
    lastname,
    email,
    password,
  ]);

  return result.rows[0];
};

// Find user by email, including role name
const findUserByEmail = async (email) => {
  const query = `
    SELECT
      u.*,
      r.role_name
    FROM users u
    JOIN roles r ON u.role_id = r.role_id
    WHERE u.user_email = $1;
  `;

  const result = await db.query(query, [email]);
  return result.rows[0];
};
// Verify password with bcrypt
const verifyPassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

// Authenticate user
const authenticateUser = async (email, password) => {
  const user = await findUserByEmail(email);

  if (!user) {
    return null;
  }

  const passwordMatch = await verifyPassword(
    password,
    user.user_password
  );

  if (!passwordMatch) {
    return null;
  }

  // Remove password from returned user object
  const { user_password, ...userWithoutPassword } = user;

  return userWithoutPassword;
};
// Get all registered users with their roles
const getAllUsers = async () => {
  const query = `
    SELECT
      u.user_id,
      u.user_firstname,
      u.user_lastname,
      u.user_email,
      r.role_name
    FROM users u
    JOIN roles r ON u.role_id = r.role_id
    ORDER BY u.user_lastname, u.user_firstname;
  `;

  const result = await db.query(query);
  return result.rows;
};
export {
  registerUser,
  findUserByEmail,
  verifyPassword,
  authenticateUser,
  getAllUsers
};