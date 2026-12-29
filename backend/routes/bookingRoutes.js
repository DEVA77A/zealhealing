const express = require('express');
const { getBookingById, lookupBooking } = require('../controllers/bookingController');
const { getAvailableSlots } = require('../services/slotService');

const router = express.Router();

// Get available slots for a date
router.get('/slots', async (req, res) => {
  try {
    const { date, duration } = req.query;
    if (!date || !duration) {
      return res.status(400).json({ message: 'Date and duration are required' });
    }
    const slots = await getAvailableSlots(date, parseInt(duration));
    res.json({ date, duration: parseInt(duration), slots });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/create', (req, res) => res.status(410).json({ message: 'Use online checkout to book a session.' }));
router.post('/lookup', lookupBooking);
router.get('/mybookings', (req, res) => res.status(410).json({ message: 'Customer accounts are no longer used. Use /track-booking to look up a booking.' }));
router.route('/:id').get(getBookingById);

module.exports = router;
