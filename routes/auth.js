const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const isAuth = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/register', (req, res) => {
    res.render('register', { error: null });
});

router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.render('register', {
                error: 'ყველა ველი სავალდებულოა',
            });
        }

        if (password.length < 6) {
            return res.render('register', {
                error: 'პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო',
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.render('register', {
                error: 'Email უკვე გამოყენებულია',
            });
        }

        await User.create({
            email,
            password,
        });

        res.redirect('/login');
    } catch (error) {
        res.render('register', {
            error: error.message,
        });
    }
});

router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.render('login', {
                error: 'არასწორი მონაცემები',
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.render('login', {
                error: 'არასწორი მონაცემები',
            });
        }

        req.session.userId = user._id;

        res.redirect('/dashboard');
    } catch (error) {
        res.render('login', {
            error: error.message,
        });
    }
});

router.get('/dashboard', isAuth, (req, res) => {
    res.render('dashboard');
});


router.get('/profile', isAuth, (req, res) => {
    res.render('profile', {
        email: req.user.email,
        userId: req.user._id,
    });
});

router.get('/change-password', isAuth, (req, res) => {
    res.render('change-password', {
        error: null,
        success: null,
    });
});

router.post('/change-password', isAuth, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.session.userId);

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.render('change-password', {
                error: 'Current password is incorrect',
                success: null,
            });
        }

        if (newPassword.length < 6) {
            return res.render('change-password', {
                error: 'Password must be at least 6 characters',
                success: null,
            });
        }

        user.password = newPassword;

        await user.save();

        res.render('change-password', {
            error: null,
            success: 'Password updated successfully',
        });

    } catch (error) {
        res.render('change-password', {
            error: error.message,
            success: null,
        });
    }
});

router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

module.exports = router;