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
    const { email, password } = req.body;
    const user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    res.json({ success: true, token: user.generateJWT(), user: publicUser(user) });
  } catch (e) { next(e); }
};

exports.getMe = (req, res) => res.json({ success: true, user: req.user });
