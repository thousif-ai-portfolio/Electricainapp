import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import { useToast } from '../components/ToastContext.jsx';
import StarRating from '../components/StarRating.jsx';
import Icon from '../components/Icon.jsx';
import { exactDate, friendlyDate, imageUrl, money, shortTime } from '../utils/format.js';
import { SkeletonList } from '../components/Skeleton.jsx';

// Booking wizard: /book/:serviceId
//   Step 1 — Address & contact (address, phone, email, date & time)
//   Step 2 — Payment method (UPI / Pay after service / Card)
//   Step 3 — Confirm booking (summary → confirm)

const PAYMENT_OPTIONS = [
  { value: 'UPI', label: 'UPI', hint: 'Pay via any UPI app' },
  { value: 'PAY_AFTER_SERVICE', label: 'Pay after service', hint: 'Pay in cash/UPI once the job is done' },
  { value: 'CARD', label: 'Card', hint: 'Credit or debit card' },
];

const EMPTY_ADDRESS = {
  title: '', addressLine1: '', addressLine2: '', landmark: '',
  city: '', state: '', pincode: '',
};

const STEPS = ['Address & contact', 'Payment method', 'Confirm booking'];

export default function NewBooking() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [service, setService] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [electricians, setElectricians] = useState([]);

  // Step 1 fields
  const [addressId, setAddressId] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [problemPhoto, setProblemPhoto] = useState('');   // /uploads/... path
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [electricianId, setElectricianId] = useState('');
  const [electricianHours, setElectricianHours] = useState([]);

  // Inline "add new address" form
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  // Step 2
  const [paymentMethod, setPaymentMethod] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load everything the wizard needs. The profile pre-fills phone + email.
  useEffect(() => {
    Promise.all([
      api.get('/api/services'),
      api.get('/api/addresses'),
      // Filtered by this service, so each electrician comes back with THEIR
      // price for it — the customer sees the cost before booking, not after.
      api.get(`/api/electricians?serviceId=${serviceId}`),
      api.get('/api/users/me'),
    ])
      .then(([svc, addr, elec, me]) => {
        const found = svc.data.find((s) => String(s.id) === String(serviceId));
        if (!found) {
          setError('Service not found.');
          return;
        }
        setService(found);
        setAddresses(addr.data);
        setElectricians(elec.data);
        setContactPhone(me.data.phone || '');
        setContactEmail(me.data.email || '');
        // Pre-select the default (or only) address.
        const def = addr.data.find((a) => a.isDefault) || addr.data[0];
        if (def) setAddressId(String(def.id));
        else setShowAddressForm(true); // no saved addresses -> show the add form
      })
      .catch((err) => setError(errorMessage(err)));
  }, [serviceId]);

  // When a specific electrician is chosen, show their working hours.
  useEffect(() => {
    if (!electricianId) {
      setElectricianHours([]);
      return;
    }
    api.get(`/api/electricians/${electricianId}/availability`)
      .then((res) => setElectricianHours(res.data))
      .catch(() => setElectricianHours([]));
  }, [electricianId]);

  async function uploadProblemPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/api/files', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProblemPhoto(data.url);
      toast.success('Photo attached ✓');
    } catch (err) {
      toast.error(errorMessage(err, 'Upload failed.'));
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function saveNewAddress() {
    setSavingAddress(true);
    setError('');
    try {
      const { data } = await api.post('/api/addresses', newAddress);
      const next = [...addresses, data];
      setAddresses(next);
      setAddressId(String(data.id));
      setNewAddress(EMPTY_ADDRESS);
      setShowAddressForm(false);
      toast.success('Address saved ✓');
    } catch (err) {
      setError(errorMessage(err, 'Could not save address.'));
    } finally {
      setSavingAddress(false);
    }
  }

  function next() {
    setError('');
    if (step === 1) {
      if (!addressId) return setError('Please select or add an address.');
      if (!contactPhone.trim()) return setError('Please enter a phone number.');
      if (!contactEmail.trim()) return setError('Please enter an email address.');
      if (!bookingDate) return setError('Please choose a date and time.');
    }
    if (step === 2 && !paymentMethod) return setError('Please choose a payment method.');
    setStep(step + 1);
  }

  async function confirmBooking() {
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        serviceId: Number(serviceId),
        addressId: Number(addressId),
        bookingDate,
        contactPhone,
        contactEmail,
        paymentMethod,
      };
      if (electricianId) payload.electricianId = Number(electricianId);
      if (problemDescription) payload.problemDescription = problemDescription;
      if (problemPhoto) payload.problemPhoto = problemPhoto;

      const { data } = await api.post('/api/bookings', payload);
      toast.success('Booking confirmed ✓');
      // Straight to a confirmation screen rather than dropping them in a list.
      navigate(`/booking-confirmed/${data.id}`);
    } catch (err) {
      setError(errorMessage(err, 'Could not create booking.'));
      setSubmitting(false);
    }
  }

  if (!service) {
    return (
      <div>
        {error ? <p className="error">{error}</p> : <SkeletonList count={2} />}
        <Link to="/services">← Back to services</Link>
      </div>
    );
  }

  const selectedAddress = addresses.find((a) => String(a.id) === String(addressId));
  const selectedElectrician = electricians.find((e) => String(e.id) === String(electricianId));
  const paymentLabel = PAYMENT_OPTIONS.find((p) => p.value === paymentMethod)?.label;

  return (
    <div className="wizard">
      {/* Service being booked */}
      <div className="card wizard-service">
        <div>
          <h2>{service.serviceName}</h2>
          <p className="muted">{service.description}</p>
        </div>
        <div className="wizard-service-price">
          <span className="price">
            {money(selectedElectrician?.priceForService ?? service.basePrice)}
          </span>
          {service.durationMinutes != null && (
            <span className="muted small">~{service.durationMinutes} min</span>
          )}
        </div>
      </div>

      {/* Step indicator */}
      <div className="wizard-progress">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const state = n < step ? 'done' : n === step ? 'current' : '';
          return (
            <div key={label} className={`wizard-step ${state}`}>
              <span className="wizard-step-num">{n < step ? '✓' : n}</span>
              <span className="wizard-step-label">{label}</span>
            </div>
          );
        })}
      </div>

      {error && <p className="error">{error}</p>}

      {/* ---------- Step 1: Address & contact ---------- */}
      {step === 1 && (
        <div className="card form-card wizard-body">
          <h3>Where and when?</h3>

          {addresses.length > 0 && (
            <label>Service address *
              <select value={addressId} onChange={(e) => setAddressId(e.target.value)}>
                <option value="">Select an address…</option>
                {addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {(a.title ? a.title + ' — ' : '') + a.addressLine1}, {a.city} {a.pincode}
                  </option>
                ))}
              </select>
            </label>
          )}

          {!showAddressForm ? (
            <button type="button" className="btn-link" onClick={() => setShowAddressForm(true)}>
              + Add a new address
            </button>
          ) : (
            <div className="inline-address">
              <h4>New address</h4>
              <label>Title (e.g. Home)
                <input value={newAddress.title}
                       onChange={(e) => setNewAddress({ ...newAddress, title: e.target.value })} />
              </label>
              <label>Address line 1 *
                <input value={newAddress.addressLine1}
                       onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })} />
              </label>
              <label>Address line 2
                <input value={newAddress.addressLine2}
                       onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })} />
              </label>
              <label>Landmark
                <input value={newAddress.landmark}
                       onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })} />
              </label>
              <label>City *
                <input value={newAddress.city}
                       onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
              </label>
              <label>State *
                <input value={newAddress.state}
                       onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
              </label>
              <label>Pincode *
                <input value={newAddress.pincode}
                       onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} />
              </label>
              <div className="actions">
                <button type="button" className="btn btn-small" disabled={savingAddress}
                        onClick={saveNewAddress}>
                  {savingAddress ? 'Saving…' : 'Save address'}
                </button>
                {addresses.length > 0 && (
                  <button type="button" className="btn btn-small btn-secondary"
                          onClick={() => setShowAddressForm(false)}>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          )}

          <label>Phone number *
            <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
          </label>
          <label>Email *
            <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          </label>
          <label>Date &amp; time *
            <input type="datetime-local" value={bookingDate}
                   min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                     .toISOString().slice(0, 16)}
                   onChange={(e) => setBookingDate(e.target.value)} />
          </label>
          <fieldset className="picker-group">
            <legend>Preferred electrician (optional)</legend>
            <div className="picker-grid">
              <button
                type="button"
                className={`picker-card ${electricianId === '' ? 'picker-selected' : ''}`}
                onClick={() => setElectricianId('')}
              >
                <div className="avatar avatar-placeholder"><Icon name="bolt" /></div>
                <div className="picker-body">
                  <strong>No preference</strong>
                  <span className="muted small">
                    Any available electrician · {money(service.basePrice)}
                  </span>
                </div>
              </button>

              {electricians.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={`picker-card ${String(electricianId) === String(e.id) ? 'picker-selected' : ''}`}
                  onClick={() => setElectricianId(String(e.id))}
                >
                  {imageUrl(e.profileImage)
                    ? <img className="avatar" src={imageUrl(e.profileImage)} alt={e.name} />
                    : <div className="avatar avatar-placeholder"><Icon name="user" /></div>}
                  <div className="picker-body">
                    <strong>{e.name}</strong>
                    <span className="picker-meta">
                      <StarRating value={e.averageRating || 0} />
                      <span className="muted small">
                        {e.reviewCount > 0 ? `${e.averageRating.toFixed(1)} (${e.reviewCount})` : 'New'}
                      </span>
                    </span>
                    <span className="muted small">
                      {e.experienceYears != null && `${e.experienceYears} yrs · `}
                      <strong className="price-inline">
                        {money(e.priceForService ?? service.basePrice)}
                      </strong>
                    </span>
                  </div>
                </button>
              ))}
            </div>
            {electricians.length === 0 && (
              <p className="muted small">
                No electricians have listed this service yet — book with no preference and
                we'll assign someone.
              </p>
            )}
          </fieldset>

          {electricianId && electricianHours.length > 0 && (
            <p className="notice small">
              Working hours: {electricianHours.map((s) =>
                `${s.dayOfWeek.slice(0, 3)} ${shortTime(s.startTime)}–${shortTime(s.endTime)}`
              ).join(', ')}
            </p>
          )}
          <label>Describe the problem (optional)
            <textarea rows={3} value={problemDescription}
                      onChange={(e) => setProblemDescription(e.target.value)}
                      placeholder="e.g. Old fan needs to be replaced with a new one." />
          </label>
          <div>
            <label className="btn btn-small btn-secondary upload-btn">
              <Icon name="camera" />
              {uploadingPhoto ? 'Uploading…' : problemPhoto ? 'Change photo' : 'Add a photo of the problem'}
              <input type="file" accept="image/*" hidden
                     onChange={uploadProblemPhoto} disabled={uploadingPhoto} />
            </label>
            {problemPhoto && (
              <img
                className="photo-thumb"
                src={imageUrl(problemPhoto)}
                alt="Problem"
              />
            )}
          </div>

          <div className="actions">
            <button className="btn" onClick={next}>Continue to payment</button>
          </div>
        </div>
      )}

      {/* ---------- Step 2: Payment method ---------- */}
      {step === 2 && (
        <div className="card form-card wizard-body">
          <h3>How would you like to pay?</h3>
          <div className="pay-options">
            {PAYMENT_OPTIONS.map((opt) => (
              <label key={opt.value}
                     className={`pay-option ${paymentMethod === opt.value ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value={opt.value}
                  checked={paymentMethod === opt.value}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span className="pay-option-label">{opt.label}</span>
                <span className="muted small">{opt.hint}</span>
              </label>
            ))}
          </div>
          <p className="muted small">
            You'll only be charged after the job is completed.
          </p>
          <div className="actions">
            <button className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
            <button className="btn" onClick={next}>Continue</button>
          </div>
        </div>
      )}

      {/* ---------- Step 3: Confirm ---------- */}
      {step === 3 && (
        <div className="card form-card wizard-body">
          <h3>Confirm your booking</h3>
          <dl className="summary">
            <dt>Service</dt>
            <dd>{service.serviceName} — {money(selectedElectrician?.priceForService ?? service.basePrice)}</dd>
            <dt>Address</dt>
            <dd>
              {selectedAddress
                ? `${selectedAddress.addressLine1}, ${selectedAddress.city} ${selectedAddress.pincode}`
                : '—'}
            </dd>
            <dt>Phone</dt>
            <dd>{contactPhone}</dd>
            <dt>Email</dt>
            <dd>{contactEmail}</dd>
            <dt>Date &amp; time</dt>
            <dd title={exactDate(bookingDate)}>{friendlyDate(bookingDate)}</dd>
            <dt>Electrician</dt>
            <dd>{selectedElectrician ? selectedElectrician.name : 'No preference'}</dd>
            <dt>Payment</dt>
            <dd>{paymentLabel}</dd>
            {problemDescription && (
              <>
                <dt>Problem</dt>
                <dd>{problemDescription}</dd>
              </>
            )}
          </dl>
          <div className="actions">
            <button className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
            <button className="btn" disabled={submitting} onClick={confirmBooking}>
              {submitting ? 'Booking…' : 'Confirm booking'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
