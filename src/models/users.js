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

// Find user by email
const findUserByEmail = async (email) => {
  const query = `
    SELECT *
    FROM users
    WHERE user_email = $1;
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

export {
  registerUser,
  findUserByEmail,
  verifyPassword,
  authenticateUser
};