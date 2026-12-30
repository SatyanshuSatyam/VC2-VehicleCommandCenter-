const { User } = require('../models');

const publicUser = (user) => {
  const data = typeof user?.toJSON === 'function' ? user.toJSON() : { ...(user || {}) };
  delete data.password;
  return data;
};

exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    if (await User.findOne({ where: { email } }))
      return res.status(400).json({ success: false, message: 'Email already registered' });
    const user  = await User.create({ username, email, password });
    const token = user.generateJWT();
    res.status(201).json({ success: true, token, user: publicUser(user) });
  } catch (e) { next(e); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password, portal } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const mode = portal === 'admin' || portal === 'user' ? portal : null;

    const user = await User.scope('withPassword').findOne({ where: { email: normalizedEmail } });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    if (mode === 'admin' && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'This account does not have admin access. Please use the User Login tab.',
      });
    }
    if (mode === 'user' && user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'This is an admin account. Please use the Admin Login tab.',
      });
    }

    res.json({ success: true, token: user.generateJWT(), user: publicUser(user) });
  } catch (e) { next(e); }
};

exports.getMe = (req, res) => res.json({ success: true, user: publicUser(req.user) });
