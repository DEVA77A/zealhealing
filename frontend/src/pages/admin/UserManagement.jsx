import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const formatAddress = (client) =>
  [client.address, [client.district, client.state].filter(Boolean).join(', '), client.pincode, client.country]
    .filter(Boolean)
    .join(', ');

const clientBookingsQuery = (client) => {
  if (client.email) return `clientEmail=${encodeURIComponent(client.email)}`;
  if (client.phone) return `clientPhone=${encodeURIComponent(client.phone)}`;
  return '';
};

const UserManagement = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sessionModal, setSessionModal] = useState(null);
  const [clientDetailsModal, setClientDetailsModal] = useState(null);
  const { getToken } = useAuth();

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const { data } = await axios.get('/api/admin/clients', {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        setClients(data);
        setLoading(false);
      } catch {
        toast.error('Failed to fetch clients');
        setLoading(false);
      }
    };
    fetchClients();
  }, [getToken]);

  const fetchClientBookings = async (client) => {
    const qs = clientBookingsQuery(client);
    const { data } = await axios.get(`/api/admin/bookings${qs ? `?${qs}` : ''}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    return data;
  };

  const openSessionModal = async (client) => {
    try {
      const data = await fetchClientBookings(client);
      setSessionModal({ client, bookings: data });
    } catch {
      toast.error('Failed to fetch client sessions');
    }
  };

  const openClientDetails = async (client) => {
    try {
      const data = await fetchClientBookings(client);
      setClientDetailsModal({ client, bookings: data });
    } catch {
      toast.error('Failed to fetch client details');
    }
  };

  const updateSessionDetails = async (bookingId, details) => {
    try {
      const { data } = await axios.put(
        `/api/admin/bookings/${bookingId}`,
        details,
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      setSessionModal(prev => ({
        ...prev,
        bookings: prev.bookings.map(b => b._id === bookingId ? data : b),
      }));
      toast.success('Protocol updated');
    } catch {
      toast.error('Update failed');
    }
  };

  const q = searchQuery.toLowerCase();
  const filteredClients = clients.filter(c =>
    c.name?.toLowerCase().includes(q) ||
    c.email?.toLowerCase().includes(q) ||
    c.phone?.toLowerCase().includes(q) ||
    c.district?.toLowerCase().includes(q) ||
    c.country?.toLowerCase().includes(q)
  );

  const getStatusBadge = (status) => {
    const styles = {
      padding: '3px 8px',
      borderRadius: '99px',
      fontSize: '0.625rem',
      fontWeight: 700,
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      display: 'inline-flex',
    };
    if (status === 'Accepted' || status === 'Completed') {
      return <span style={{ ...styles, background: 'var(--clr-forest-50)', color: 'var(--clr-forest-700)' }}>{status}</span>;
    }
    if (status === 'Rejected' || status === 'Cancelled') {
      return <span style={{ ...styles, background: '#fef2f2', color: '#b91c1c' }}>{status}</span>;
    }
    return <span style={{ ...styles, background: '#fffbeb', color: '#b45309' }}>{status}</span>;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '120px 0' }}>
        <div className="spinner" style={{ width: 28, height: 28 }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', paddingBottom: '80px' }}>

      {/* Title block */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 500, color: 'var(--clr-ink)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            Clients Directory
          </h2>
          <p style={{ fontSize: '0.9375rem', color: 'var(--clr-warm-gray)' }}>
            Automatically grouped from guest bookings by email and phone number. No accounts required.
          </p>
        </div>
        <div style={{
          background: 'var(--clr-forest-700)', color: '#fff', padding: '6px 14px',
          borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em',
        }}>
          {clients.length} Unique {clients.length === 1 ? 'Client' : 'Clients'}
        </div>
      </div>

      {/* Filter search */}
      <div style={{ display: 'flex', gap: '16px' }}>
        <div style={{ flexGrow: 1, maxWidth: '600px', position: 'relative' }}>
          <input
            type="text"
            placeholder="Search clients by name, email, phone, city, or country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%', padding: '12px 16px', background: '#fff',
              border: '1.5px solid var(--clr-border)', borderRadius: 'var(--r-md)',
              fontSize: '0.875rem', outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Table grid */}
      <div style={{
        background: '#fff', border: '1px solid var(--clr-border)', borderRadius: 'var(--r-xl)',
        boxShadow: 'var(--shadow-sm)', overflow: 'hidden',
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
            <thead>
              <tr style={{ background: 'var(--clr-forest-50)', borderBottom: '1px solid var(--clr-border)' }}>
                <th style={{ padding: '16px 24px', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)' }}>Client</th>
                <th style={{ padding: '16px 24px', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)' }}>Phone / Location</th>
                <th style={{ padding: '16px 24px', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', textAlign: 'center' }}>Bookings</th>
                <th style={{ padding: '16px 24px', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', textAlign: 'right' }}>Total Spent</th>
                <th style={{ padding: '16px 24px', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)' }}>Last Booking</th>
                <th style={{ padding: '16px 24px', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '0.875rem', color: 'var(--clr-ink)' }}>
              {filteredClients.map((client) => (
                <tr
                  key={client._id}
                  style={{ borderBottom: '1px solid var(--clr-border)', transition: 'background 150ms ease' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--clr-forest-50)'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '20px 24px' }}>
                    <button
                      onClick={() => openClientDetails(client)}
                      style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', padding: 0, display: 'block' }}
                    >
                      <span style={{ fontWeight: 600, color: 'var(--clr-forest-750)', fontSize: '0.9375rem' }}>
                        {client.name}
                      </span>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--clr-warm-gray)', marginTop: '2px' }}>
                        {client.email}
                      </span>
                    </button>
                  </td>
                  <td style={{ padding: '20px 24px' }}>
                    <span style={{ display: 'block', fontWeight: 500 }}>{client.phone || '—'}</span>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--clr-warm-gray)', marginTop: '2px' }}>
                      {[client.district, client.country].filter(Boolean).join(', ') || '—'}
                    </span>
                  </td>
                  <td style={{ padding: '20px 24px', textAlign: 'center', fontWeight: 700 }}>
                    {client.totalBookings || 0}
                  </td>
                  <td style={{ padding: '20px 24px', textAlign: 'right', fontWeight: 700 }}>
                    ₹{(client.totalSpending || 0).toLocaleString()}
                  </td>
                  <td style={{ padding: '20px 24px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--clr-warm-gray)' }}>
                      {client.lastBookingDate ? new Date(client.lastBookingDate).toLocaleDateString() : '—'}
                    </span>
                  </td>
                  <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button
                        onClick={() => openClientDetails(client)}
                        style={{ background: '#fff', border: '1px solid var(--clr-border)', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--clr-ink)' }}
                      >
                        History
                      </button>
                      <button
                        onClick={() => openSessionModal(client)}
                        style={{ background: '#fff', border: '1px solid var(--clr-border)', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--clr-ink)' }}
                      >
                        Protocols
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredClients.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--clr-warm-gray)' }}>
                    No matching clients found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Session Protocol Modal */}
      {sessionModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px', background: 'rgba(13,26,14,0.4)', backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            background: '#fff', border: '1px solid var(--clr-border)', width: '100%', maxWidth: '680px',
            maxHeight: '85vh', borderRadius: 'var(--r-2xl)', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-xl)',
          }}>
            <div style={{ padding: '24px', borderBottom: '1px solid var(--clr-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 500, margin: 0 }}>Session Protocols</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--clr-warm-gray)', marginTop: '4px' }}>Client: {sessionModal.client.name}</p>
              </div>
              <button onClick={() => setSessionModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem', color: 'var(--clr-warm-gray)' }}>✕</button>
            </div>

            <div style={{ flexGrow: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', background: 'var(--clr-forest-50)' }}>
              {sessionModal.bookings.length === 0 ? (
                <p style={{ textAlign: 'center', fontStyle: 'italic', padding: '40px 0', color: 'var(--clr-warm-gray)' }}>No recorded sessions.</p>
              ) : (
                sessionModal.bookings.map((booking) => (
                  <div key={booking._id} style={{ border: '1px solid var(--clr-border)', borderRadius: 'var(--r-xl)', padding: '24px', background: '#fff', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                      <div>
                        <p style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', margin: 0 }}>Schedule Details</p>
                        <p style={{ fontWeight: 600, color: 'var(--clr-ink)', margin: '2px 0 0', fontSize: '0.875rem' }}>
                          {booking.appointmentDate ? `${new Date(booking.appointmentDate).toLocaleDateString()} @ ${booking.appointmentTime}` : 'Awaiting schedule'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--clr-ink-muted)' }}>Confirmed</span>
                        <input
                          type="checkbox"
                          defaultChecked={booking.isManuallyConfirmed}
                          onChange={(e) => updateSessionDetails(booking._id, { isManuallyConfirmed: e.target.checked })}
                          style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)' }}>Crystals Assigned</label>
                        <textarea
                          className="input-field"
                          style={{ minHeight: '60px', resize: 'none', padding: '8px' }}
                          placeholder="Crystals prescribed..."
                          defaultValue={booking.crystals}
                          onBlur={(e) => updateSessionDetails(booking._id, { crystals: e.target.value })}
                        />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)' }}>Essence & Remedies</label>
                        <textarea
                          className="input-field"
                          style={{ minHeight: '60px', resize: 'none', padding: '8px' }}
                          placeholder="Essence / remedies..."
                          defaultValue={booking.medicine}
                          onBlur={(e) => updateSessionDetails(booking._id, { medicine: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ padding: '20px', borderTop: '1px solid var(--clr-border)' }}>
              <button onClick={() => setSessionModal(null)} className="btn-primary" style={{ width: '100%', padding: '12px' }}>
                Close protocols
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Client Details Modal */}
      {clientDetailsModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px', background: 'rgba(13,26,14,0.4)', backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            background: '#fff', border: '1px solid var(--clr-border)', width: '100%', maxWidth: '800px',
            maxHeight: '85vh', borderRadius: 'var(--r-2xl)', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-xl)',
          }}>
            <div style={{ padding: '24px', borderBottom: '1px solid var(--clr-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 500, margin: 0 }}>Client Profile Summary</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--clr-warm-gray)', marginTop: '4px' }}>{clientDetailsModal.client.name}</p>
              </div>
              <button onClick={() => setClientDetailsModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem', color: 'var(--clr-warm-gray)' }}>✕</button>
            </div>

            <div style={{ flexGrow: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                background: 'var(--clr-forest-50)', border: '1px solid var(--clr-border)', borderRadius: 'var(--r-xl)',
                padding: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '20px',
              }}>
                <div>
                  <span style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', display: 'block' }}>Email</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-ink)', marginTop: '2px', display: 'block', overflowWrap: 'anywhere' }}>{clientDetailsModal.client.email}</span>
                </div>
                <div>
                  <span style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', display: 'block' }}>Phone / WhatsApp</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-ink)', marginTop: '2px', display: 'block' }}>{clientDetailsModal.client.phone || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', display: 'block' }}>Total Spent</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--clr-forest-750)', marginTop: '2px', display: 'block' }}>₹{(clientDetailsModal.client.totalSpending || 0).toLocaleString()}</span>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', display: 'block' }}>Latest Address</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--clr-ink)', marginTop: '2px', display: 'block' }}>{formatAddress(clientDetailsModal.client) || 'N/A'}</span>
                </div>
              </div>

              <div>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 500, color: 'var(--clr-ink)', marginBottom: '16px' }}>Booking History</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {clientDetailsModal.bookings.length === 0 ? (
                    <p style={{ textAlign: 'center', fontStyle: 'italic', padding: '24px', color: 'var(--clr-warm-gray)' }}>No booking history recorded.</p>
                  ) : (
                    clientDetailsModal.bookings.map((booking) => (
                      <div
                        key={booking._id}
                        style={{
                          background: '#fff', border: '1px solid var(--clr-border)', borderRadius: 'var(--r-lg)',
                          padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--clr-ink)' }}>
                            {booking.appointmentDate ? `${new Date(booking.appointmentDate).toLocaleDateString()} @ ${booking.appointmentTime}` : 'Awaiting schedule'}
                          </span>
                          <span style={{ fontSize: '0.8125rem', color: 'var(--clr-warm-gray)' }}>
                            {booking.appointmentType} • {booking.callType} • {booking.duration} mins
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                          {getStatusBadge(booking.bookingStatus)}
                          <span style={{ fontSize: '0.5625rem', fontWeight: 700, textTransform: 'uppercase', padding: '3px 8px', borderRadius: '4px', background: booking.paymentStatus === 'Completed' ? 'rgba(46,125,50,0.1)' : '#fffbeb', color: booking.paymentStatus === 'Completed' ? '#2e7d32' : '#b45309' }}>
                            Pay: {booking.paymentStatus}
                          </span>
                          <span style={{ fontSize: '1rem', fontWeight: 750, color: 'var(--clr-ink)' }}>
                            {booking.currencySymbol || '₹'} {booking.totalAmount?.toLocaleString() || booking.price?.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div style={{ padding: '20px', borderTop: '1px solid var(--clr-border)' }}>
              <button onClick={() => setClientDetailsModal(null)} className="btn-secondary" style={{ width: '100%', padding: '12px' }}>
                Close details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
