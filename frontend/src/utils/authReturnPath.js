export const buyerReturnPath = (from) => (
  typeof from === 'string' && /^\/(checkout\/[^/?#]+|payment|success\/[^/?#]+|profile|my-bookings)([?#].*)?$/.test(from)
    ? from
    : '/'
);

export const adminReturnPath = (from) => (
  typeof from === 'string' && /^\/admin(?:\/(?!login(?:[/?#]|$))[^?#]*)?(?:[?#].*)?$/.test(from)
    ? from
    : '/admin'
);
