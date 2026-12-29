const express = require('express');
const { authAdmin, logoutUser, logoutAdmin, getUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const accountsDisabled = (req, res) =>
  res.status(410).json({ message: 'Customer accounts are no longer required. Please book directly as a guest.' });

router.post('/register', accountsDisabled);
router.post('/login', accountsDisabled);
router.post('/session', accountsDisabled);
router.post('/forgot-password', accountsDisabled);
router.post('/reset-password', accountsDisabled);
router.post('/admin/login', authAdmin);
router.post('/admin/logout', logoutAdmin);
router.post('/logout', logoutUser);
router.get('/me', protect, getUserProfile);

module.exports = router;
