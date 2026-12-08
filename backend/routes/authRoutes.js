const express = require('express');
const { registerUser, authUser, authAdmin, logoutUser, logoutAdmin, restoreSession, getUserProfile, forgotPassword, resetPassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/admin/login', authAdmin);
router.post('/admin/logout', logoutAdmin);
router.post('/session', restoreSession);
router.post('/logout', logoutUser);
router.get('/me', protect, getUserProfile);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
