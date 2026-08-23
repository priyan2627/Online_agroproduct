const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, getOne, run } = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    // Check if email already registered
    const existingUser = await getOne(`SELECT * FROM users WHERE email = ?`, [email.toLowerCase().trim()]);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await run(`
      INSERT INTO users (name, email, phone, password_hash, role)
      VALUES (?, ?, ?, ?, 'customer')
    `, [name.trim(), email.toLowerCase().trim(), phone || '', password_hash]);

    const newUser = await getOne(`SELECT id, name, email, phone, role, profile_image, created_at FROM users WHERE id = ?`, [result.id]);

    const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to Agro Web.',
      token,
      user: newUser
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration. Please try again.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
    }

    const user = await getOne(`SELECT * FROM users WHERE email = ?`, [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.password_hash) {
      return res.status(400).json({ success: false, message: 'This account uses Google Sign-In. Please click "Continue with Google".' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profile_image: user.profile_image,
      created_at: user.created_at
    };

    return res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login. Please try again.' });
  }
};

exports.googleAuth = async (req, res) => {
  try {
    const { email, name, google_id, profile_image } = req.body;

    if (!email || !name) {
      return res.status(400).json({ success: false, message: 'Google authentication data is incomplete.' });
    }

    let user = await getOne(`SELECT * FROM users WHERE email = ?`, [email.toLowerCase().trim()]);

    if (user) {
      // Update google_id if missing
      if (!user.google_id && google_id) {
        await run(`UPDATE users SET google_id = ?, profile_image = COALESCE(profile_image, ?) WHERE id = ?`, [google_id, profile_image || null, user.id]);
      }
    } else {
      // Create new user for google signup
      const result = await run(`
        INSERT INTO users (name, email, phone, password_hash, google_id, profile_image, role)
        VALUES (?, ?, '', NULL, ?, ?, 'customer')
      `, [name.trim(), email.toLowerCase().trim(), google_id || null, profile_image || null]);

      user = await getOne(`SELECT * FROM users WHERE id = ?`, [result.id]);
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profile_image: user.profile_image,
      created_at: user.created_at
    };

    return res.json({
      success: true,
      message: 'Google Sign-In successful!',
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Google Auth error:', error);
    return res.status(500).json({ success: false, message: 'Google authentication processing failed.' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await getOne(`SELECT id, name, email, phone, role, profile_image, created_at FROM users WHERE id = ?`, [req.user.id]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }
    return res.json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error retrieving profile.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    await run(`UPDATE users SET name = ?, phone = ? WHERE id = ?`, [name, phone, req.user.id]);
    const updatedUser = await getOne(`SELECT id, name, email, phone, role, profile_image, created_at FROM users WHERE id = ?`, [req.user.id]);
    return res.json({ success: true, message: 'Profile updated successfully.', user: updatedUser });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error updating profile.' });
  }
};
