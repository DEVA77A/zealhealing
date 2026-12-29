const express = require('express');
const { getQuote, createOrder, verifyPayment } = require('../controllers/paymentController');

const router = express.Router();

router.post('/quote', getQuote);
router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);

module.exports = router;
