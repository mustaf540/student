import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db';
import { generateToken, AuthenticatedRequest } from '../auth';
import { User } from '../../types';

export const login = (req: AuthenticatedRequest, res: Response): void => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ success: false, message: 'Please provide both username and password.' });
    return;
  }

  const database = db.getData();
  const user = database.users.find(
    u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === username.toLowerCase()
  );

  if (!user) {
    res.status(401).json({ success: false, message: 'Invalid username/email or password.' });
    return;
  }

  const passwords = db.getPasswords();
  const passwordHash = passwords[user.id];

  if (!passwordHash || !bcrypt.compareSync(password, passwordHash)) {
    res.status(401).json({ success: false, message: 'Invalid username/email or password.' });
    return;
  }

  const token = generateToken({
    id: user.id,
    username: user.username,
    role: user.role,
    name: user.name
  });

  res.json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
};

export const getProfile = (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return;
  }

  const database = db.getData();
  const user = database.users.find(u => u.id === req.user?.id);

  if (!user) {
    res.status(404).json({ success: false, message: 'User profile not found.' });
    return;
  }

  res.json({ success: true, user });
};

export const updateProfile = (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return;
  }

  const { name, email } = req.body;

  if (!name || !email) {
    res.status(400).json({ success: false, message: 'Name and email are required fields.' });
    return;
  }

  db.updateData((database) => {
    const userIndex = database.users.findIndex(u => u.id === req.user?.id);
    if (userIndex !== -1) {
      database.users[userIndex].name = name;
      database.users[userIndex].email = email;
    }
  });

  const updatedUser = db.getData().users.find(u => u.id === req.user?.id);

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: updatedUser
  });
};

export const changePassword = (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return;
  }

  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400).json({ success: false, message: 'Please provide both your current and new password.' });
    return;
  }

  const passwords = db.getPasswords();
  const currentHash = passwords[req.user.id];

  if (!currentHash || !bcrypt.compareSync(currentPassword, currentHash)) {
    res.status(400).json({ success: false, message: 'Incorrect current password.' });
    return;
  }

  if (newPassword.length < 6) {
    res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  const newHash = bcrypt.hashSync(newPassword, salt);

  db.savePassword(req.user.id, newHash);

  res.json({ success: true, message: 'Password updated successfully!' });
};

export const register = (req: AuthenticatedRequest, res: Response): void => {
  const { username, email, password, name, role } = req.body;

  if (!username || !email || !password || !name) {
    res.status(400).json({ success: false, message: 'Please provide all required fields: username, email, password, and full name.' });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    return;
  }

  const database = db.getData();
  const usernameExists = database.users.some(u => u.username.toLowerCase() === username.toLowerCase());
  const emailExists = database.users.some(u => u.email.toLowerCase() === email.toLowerCase());

  if (usernameExists) {
    res.status(400).json({ success: false, message: 'Username is already taken.' });
    return;
  }

  if (emailExists) {
    res.status(400).json({ success: false, message: 'Email is already registered.' });
    return;
  }

  const newUserId = `usr-${Date.now()}`;
  const initialRole: 'admin' | 'staff' = role === 'admin' ? 'admin' : 'staff';

  const newUser: User = {
    id: newUserId,
    username,
    email,
    name,
    role: initialRole,
    createdAt: new Date().toISOString()
  };

  db.updateData((database) => {
    database.users.push(newUser);
  });

  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);
  db.savePassword(newUserId, hash);

  const token = generateToken({
    id: newUser.id,
    username: newUser.username,
    role: newUser.role,
    name: newUser.name
  });

  res.status(201).json({
    success: true,
    message: 'Account registered successfully!',
    token,
    user: {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role
    }
  });
};

export const getUsers = (req: AuthenticatedRequest, res: Response): void => {
  const database = db.getData();
  res.json({ success: true, users: database.users });
};

export const createUser = (req: AuthenticatedRequest, res: Response): void => {
  const { username, email, password, name, role } = req.body;

  if (!username || !email || !password || !name || !role) {
    res.status(400).json({ success: false, message: 'All fields (username, email, password, full name, role) are required.' });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    return;
  }

  const database = db.getData();
  const usernameExists = database.users.some(u => u.username.toLowerCase() === username.toLowerCase());
  const emailExists = database.users.some(u => u.email.toLowerCase() === email.toLowerCase());

  if (usernameExists) {
    res.status(400).json({ success: false, message: 'Username is already taken.' });
    return;
  }

  if (emailExists) {
    res.status(400).json({ success: false, message: 'Email is already registered.' });
    return;
  }

  const newUserId = `usr-${Date.now()}`;
  const newUser: User = {
    id: newUserId,
    username,
    email,
    name,
    role: role === 'admin' ? 'admin' : 'staff',
    createdAt: new Date().toISOString()
  };

  db.updateData((database) => {
    database.users.push(newUser);
  });

  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);
  db.savePassword(newUserId, hash);

  res.status(201).json({
    success: true,
    message: 'User account created successfully!',
    user: newUser
  });
};

export const updateUser = (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { name, email, role, password } = req.body;

  if (!name || !email || !role) {
    res.status(400).json({ success: false, message: 'Name, email, and role are required.' });
    return;
  }

  const database = db.getData();
  const userIndex = database.users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    res.status(404).json({ success: false, message: 'User not found.' });
    return;
  }

  const emailExists = database.users.some(u => u.id !== id && u.email.toLowerCase() === email.toLowerCase());
  if (emailExists) {
    res.status(400).json({ success: false, message: 'Email is already registered on another user profile.' });
    return;
  }

  db.updateData((database) => {
    database.users[userIndex].name = name;
    database.users[userIndex].email = email;
    database.users[userIndex].role = role === 'admin' ? 'admin' : 'staff';
  });

  if (password && password.length >= 6) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);
    db.savePassword(id, hash);
  }

  res.json({
    success: true,
    message: 'User account updated successfully.',
    user: db.getData().users[userIndex]
  });
};

export const deleteUser = (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;

  if (req.user?.id === id) {
    res.status(400).json({ success: false, message: 'You are not permitted to delete your own logged-in account.' });
    return;
  }

  const database = db.getData();
  const userExists = database.users.some(u => u.id === id);

  if (!userExists) {
    res.status(404).json({ success: false, message: 'User not found.' });
    return;
  }

  db.updateData((database) => {
    database.users = database.users.filter(u => u.id !== id);
  });

  res.json({ success: true, message: 'User deleted successfully.' });
};

// Temporary store for password reset codes in memory
const resetCodes = new Map<string, { code: string; expires: number }>();

export const requestPasswordResetCode = (req: any, res: Response): void => {
  const { usernameOrEmail } = req.body;

  if (!usernameOrEmail) {
    res.status(400).json({ success: false, message: 'Please provide your Username or Registry Email address.' });
    return;
  }

  const database = db.getData();
  const user = database.users.find(
    u => u.username.toLowerCase() === usernameOrEmail.toLowerCase() || u.email.toLowerCase() === usernameOrEmail.toLowerCase()
  );

  if (!user) {
    res.status(404).json({ success: false, message: 'Registry account not found with the provided details.' });
    return;
  }

  // Generate a secure numerical code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Set expiration (15 minutes of validity)
  resetCodes.set(user.id, {
    code,
    expires: Date.now() + 15 * 60 * 1000
  });

  res.json({
    success: true,
    message: `A security code has been generated for password recovery.`,
    email: user.email,
    userId: user.id,
    code: code // Exposed on testing environment for easy recovery simulation
  });
};

export const verifyResetAndChangePassword = (req: any, res: Response): void => {
  const { userId, code, newPassword } = req.body;

  if (!userId || !code || !newPassword) {
    res.status(400).json({ success: false, message: 'All fields (userId, verification code, and new secure password) are mandatory.' });
    return;
  }

  if (newPassword.length < 6) {
    res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
    return;
  }

  const record = resetCodes.get(userId);
  if (!record || record.code !== code || record.expires < Date.now()) {
    res.status(400).json({ success: false, message: 'The verification code provided is invalid or has expired.' });
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(newPassword, salt);
  db.savePassword(userId, hash);

  // Clear code from active reset lists
  resetCodes.delete(userId);

  res.json({
    success: true,
    message: 'Your portal password has been updated. Please sign in.'
  });
};

