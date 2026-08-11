import React, { useState } from 'react';
import '../EnrollPerformer/EnrollPerformer.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const OrganizeEvent = () => {

  const [formdata, setFormdata] = useState({
    organization: '',
    email: '',
    eventType: '',
    activityType: '',
    targetAudience: 'Global',
    date: ''
  });

  // ==========================
  // OTP STATES
  // ==========================

  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();


  // ==========================
  // HANDLE INPUT CHANGE
  // ==========================

  const handleChange = (e) => {

    setFormdata((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));

    // If email changes, OTP verification becomes invalid
    if (e.target.name === 'email') {
      setOtpSent(false);
      setOtpVerified(false);
      setOtp('');
    }
  };


  // ==========================
  // SEND OTP
  // ==========================

  const handleSendOtp = async () => {

    if (!formdata.email) {
      setMessage('Please enter your email first.');
      return;
    }

    try {

      setLoading(true);
      setMessage('');

      const res = await axios.post(
        'http://localhost:5000/events/sendEventOtp',
        {
          email: formdata.email
        }
      );

      setOtpSent(true);
      setOtpVerified(false);

      setMessage(
        res?.data?.message || 'OTP sent successfully.'
      );

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
        'Something went wrong while sending OTP.'
      );

    } finally {
      setLoading(false);
    }
  };


  // ==========================
  // VERIFY OTP
  // ==========================

  const handleVerifyOtp = async () => {

    if (!otp) {
      setMessage('Please enter the OTP.');
      return;
    }

    try {

      setLoading(true);
      setMessage('');

      const res = await axios.post(
        'http://localhost:5000/events/verifyEventOtp',
        {
          email: formdata.email,
          otp: otp
        }
      );

      setOtpVerified(true);

      setMessage(
        res?.data?.message || 'OTP verified successfully.'
      );

    } catch (error) {

      setOtpVerified(false);

      setMessage(
        error.response?.data?.message ||
        'Invalid OTP.'
      );

    } finally {
      setLoading(false);
    }
  };


  // ==========================
  // RESEND OTP
  // ==========================

  const handleResendOtp = async () => {

    if (!formdata.email) {
      setMessage('Please enter your email first.');
      return;
    }

    try {

      setLoading(true);
      setMessage('');

      const res = await axios.post(
        'http://localhost:5000/events/resendEventOtp',
        {
          email: formdata.email
        }
      );

      setOtp('');
      setOtpVerified(false);

      setMessage(
        res?.data?.message || 'OTP resent successfully.'
      );

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
        'Unable to resend OTP.'
      );

    } finally {
      setLoading(false);
    }
  };


  // ==========================
  // SUBMIT EVENT
  // ==========================

  const handleSubmit = async (e) => {

    e.preventDefault();

    // OTP verification required
    if (!otpVerified) {
      setMessage(
        'Please verify your email before submitting the event request.'
      );
      return;
    }

    try {

      setLoading(true);
      setMessage('');

      const res = await axios.post(
        'http://localhost:5000/events/createEvent',
        formdata
      );

      setMessage(
        res?.data?.message || 'Event created successfully.'
      );

      alert('Your event request has been submitted.');

      navigate(-1);

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
        'Something went wrong while submitting the event.'
      );

    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="page-wrapper">

      <section className="enroll-section">

        <div className="container">

          <div className="form-container">

            {/* ==========================
                TITLE
            ========================== */}

            <h1 className="page-title">
              Organize an Event
            </h1>

            <p className="page-subtitle">
              Let us manage and stream your global online event with
              top-tier talent.
            </p>


            {/* ==========================
                MESSAGE
            ========================== */}

            {message && (
              <p
                className="success-message"
                style={{
                  marginBottom: '15px'
                }}
              >
                {message}
              </p>
            )}


            <form
              className="custom-form"
              onSubmit={handleSubmit}
            >

              {/* ==========================
                  ORGANIZATION
              ========================== */}

              <div className="form-group">

                <label>
                  Your Name / Organization
                </label>

                <input
                  type="text"
                  name="organization"
                  placeholder="Enter your name or organization"
                  value={formdata.organization}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* ==========================
                  EMAIL + SEND OTP
              ========================== */}

              <div className="form-group">

                <label>
                  Email Address
                </label>

                <div
                  style={{
                    display: 'flex',
                    gap: '10px'
                  }}
                >

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formdata.email}
                    onChange={handleChange}
                    required
                    disabled={otpVerified}
                    style={{
                      flex: 1
                    }}
                  />

                  {!otpVerified && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleSendOtp}
                      disabled={loading}
                      style={{
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {loading
                        ? 'Sending...'
                        : 'Send OTP'}
                    </button>
                  )}

                </div>


                {/* ==========================
                    OTP SECTION
                ========================== */}

                {otpSent && !otpVerified && (

                  <div
                    style={{
                      marginTop: '15px',
                      padding: '20px',
                      border:
                        '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '10px',
                      background:
                        'rgba(255,255,255,0.05)'
                    }}
                  >

                    <label htmlFor="otp">
                      Enter OTP
                    </label>

                    <input
                      type="text"
                      id="otp"
                      placeholder="Enter 6 digit OTP"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value)
                      }
                      maxLength={6}
                      inputMode="numeric"
                      style={{
                        width: '100%',
                        marginTop: '8px'
                      }}
                    />


                    <div
                      style={{
                        display: 'flex',
                        gap: '10px',
                        marginTop: '12px'
                      }}
                    >

                      {/* VERIFY */}

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleVerifyOtp}
                        disabled={loading}
                      >
                        {loading
                          ? 'Verifying...'
                          : 'Verify OTP'}
                      </button>


                      {/* RESEND */}

                      <button
                        type="button"
                        className="btn"
                        onClick={handleResendOtp}
                        disabled={loading}
                      >
                        Resend OTP
                      </button>

                    </div>

                  </div>
                )}


                {/* ==========================
                    VERIFIED MESSAGE
                ========================== */}

                {otpVerified && (

                  <p
                    style={{
                      marginTop: '10px',
                      color: '#4ade80',
                      fontWeight: '600'
                    }}
                  >
                    ✓ Email verified successfully
                  </p>

                )}

              </div>


              {/* ==========================
                  EVENT TYPE
              ========================== */}

              <div className="form-group">

                <label>
                  Occasion / Event Type
                </label>

                <select
                  name="eventType"
                  value={formdata.eventType}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select event type
                  </option>

                  <option value="Birthday">
                    Birthday
                  </option>

                  <option value="Corporate Event">
                    Corporate Event
                  </option>

                  <option value="Memorial Service">
                    Memorial Service
                  </option>

                  <option value="Standup Comedy">
                    Standup Comedy
                  </option>

                  <option value="Special Day">
                    Special Day
                  </option>

                  <option value="Family Get-Together">
                    Family Get-Together
                  </option>

                </select>

              </div>


              {/* ==========================
                  ACTIVITY TYPE
              ========================== */}

              <div className="form-group">

                <label>
                  Activity Type
                </label>

                <input
                  type="text"
                  name="activityType"
                  placeholder="E.g. Musical performance, Keynote speaking..."
                  value={formdata.activityType}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* ==========================
                  TARGET AUDIENCE
              ========================== */}

              <div className="form-group">

                <label>
                  Location / Target Audience Scope
                </label>

                <select
                  name="targetAudience"
                  value={formdata.targetAudience}
                  onChange={handleChange}
                  required
                >

                  <option value="Global">
                    Global / All over the world
                  </option>

                  <option value="Regional">
                    Regional / Specific Country
                  </option>

                </select>

              </div>


              {/* ==========================
                  DATE
              ========================== */}

              <div className="form-group">

                <label>
                  Estimated Date
                </label>

                <input
                  type="date"
                  name="date"
                  value={formdata.date}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* ==========================
                  SUBMIT
              ========================== */}

              <button
                type="submit"
                className="btn btn-primary form-submit-btn"
                disabled={!otpVerified || loading}
                style={{
                  opacity: !otpVerified ? 0.5 : 1,
                  cursor: !otpVerified
                    ? 'not-allowed'
                    : 'pointer'
                }}
              >

                {loading
                  ? 'Submitting...'
                  : 'Request Consultation'}

              </button>

            </form>

          </div>

        </div>

      </section>

    </div>
  );
};

export default OrganizeEvent;
