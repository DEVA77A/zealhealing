const { createHmac, timingSafeEqual } = require('crypto');

const accessSecret = () => {
  const secret = process.env.BOOKING_ACCESS_SECRET || process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET or BOOKING_ACCESS_SECRET must be set');
  return secret;
};

const createBookingAccessToken = (bookingId) =>
  createHmac('sha256', accessSecret())
    .update('booking-access:' + String(bookingId))
    .digest('base64url')
    .slice(0, 32);

const verifyBookingAccessToken = (bookingId, candidate) => {
  if (!bookingId || typeof candidate !== 'string' || !candidate) return false;
  const expected = Buffer.from(createBookingAccessToken(bookingId));
  const actual = Buffer.from(candidate.trim());
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
};

const readBookingToken = (req) => {
  const headerToken = req.get('x-booking-token');
  if (typeof headerToken === 'string' && headerToken.trim()) return headerToken.trim();
  if (typeof req.query?.token === 'string' && req.query.token.trim()) return req.query.token.trim();
  return '';
};

const getPublicAppUrl = () =>
  (process.env.APP_URL || process.env.PUBLIC_APP_URL || 'https://zealhealing.com').replace(/\/+$/, '');

const buildTrackingUrl = (bookingId) =>
  `${getPublicAppUrl()}/success/${bookingId}?token=${encodeURIComponent(createBookingAccessToken(bookingId))}`;

module.exports = {
  createBookingAccessToken,
  verifyBookingAccessToken,
  readBookingToken,
  getPublicAppUrl,
  buildTrackingUrl,
};
