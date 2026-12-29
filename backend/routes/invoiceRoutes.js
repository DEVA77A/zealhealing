const express = require('express');
const { generateInvoice } = require('../controllers/invoiceController');

const router = express.Router();

router.get('/:bookingId', generateInvoice);

module.exports = router;
