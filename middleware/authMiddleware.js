const User = require('../models/User');

const isAuth = async (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }

    const user = await User.findById(req.session.userId);

    if (!user) {
        return res.redirect('/login');
    }

    req.user = user;

    next();
};

module.exports = isAuth;