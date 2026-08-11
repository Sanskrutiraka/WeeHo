import React, { useState } from 'react';
import './EnrollPerformer.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const EnrollPerformer = () => {
  const [formdata, setFormdata] = useState({
    name: '',
    email: '',
    talent: '',
    bio: '',
    portfolioLink: ''
  });

  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const handlechange = (e) => {
    setFormdata((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));

    // If user changes email after OTP was verified,
    // OTP verification should be reset.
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
        'http://localhost:5000/performer/send-otp',
        {
          email: formdata.email
        }
      );

      setOtpSent(true);
      setOtpVerified(false);

      setMessage(res?.data?.message || 'OTP sent successfully.');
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
        'http://localhost:5000/performer/verify-otp',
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
    try {
      setLoading(true);
      setMessage('');

      const res = await axios.post(
        'http://localhost:5000/performer/resend-otp',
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
  // SUBMIT APPLICATION
  // ==========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Don't allow submission before email verification
    if (!otpVerified) {
      setMessage('Please verify your email before submitting.');
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      const res = await axios.post(
        'http://localhost:5000/performer/createPerformers',
        formdata
      );

      alert('Your request has been submitted');

      setMessage(res?.data?.message);

      navigate('/');
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          'Something went wrong'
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

            <h1 className="page-title">
              Enroll as <span className="highlight-gold">Performer</span>
            </h1>

            <p className="page-subtitle">
              Join our global roster of talent and perform at premier online
              events worldwide.
            </p>

            <form className="custom-form" onSubmit={handleSubmit}>

              {/* NAME */}

              <div className="form-group">
                <label htmlFor="fullName">
                  Full Name / Stage Name
                </label>

                <input
                  type="text"
                  id="fullName"
                  name="name"
                  placeholder="Enter your name"
                  value={formdata.name}
                  onChange={handlechange}
                  required
                />
              </div>


              {/* EMAIL */}

              <div className="form-group">
                <label htmlFor="email">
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
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formdata.email}
                    onChange={handlechange}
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
                      {loading ? 'Sending...' : 'Send OTP'}
                    </button>
                  )}
                </div>

                {/* OTP SECTION */}

                {otpSent && !otpVerified && (
                  <div
                    style={{
                      marginTop: '15px',
                      padding: '20px',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.05)'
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
                      onChange={(e) => setOtp(e.target.value)}
                      maxLength={6}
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
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleVerifyOtp}
                        disabled={loading}
                      >
                        {loading ? 'Verifying...' : 'Verify OTP'}
                      </button>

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

                {/* VERIFIED MESSAGE */}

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


              {/* TALENT */}

              <div className="form-group">
                <label htmlFor="talent">
                  Primary Talent / Act
                </label>

                <select
                  id="talent"
                  name="talent"
                  value={formdata.talent}
                  onChange={handlechange}
                  required
                >
                  <option value="">
                    Select your act type
                  </option>

                  <option value="musician">
                    Musician / Band
                  </option>

                  <option value="comedian">
                    Standup Comedian
                  </option>

                  <option value="speaker">
                    Motivational Speaker
                  </option>

                  <option value="magician">
                    Magician / Illusionist
                  </option>

                  <option value="other">
                    Other
                  </option>
                </select>
              </div>


              {/* PORTFOLIO */}

              <div className="form-group">
                <label htmlFor="portfolio">
                  Portfolio / Video Link
                </label>

                <input
                  type="url"
                  id="portfolio"
                  name="portfolioLink"
                  placeholder="https://youtube.com/..."
                  value={formdata.portfolioLink}
                  onChange={handlechange}
                />
              </div>


              {/* BIO */}

              <div className="form-group">
                <label htmlFor="bio">
                  Short Bio
                </label>

                <textarea
                  id="bio"
                  name="bio"
                  rows="4"
                  placeholder="Tell us a little about yourself and your experience..."
                  value={formdata.bio}
                  onChange={handlechange}
                ></textarea>
              </div>


              {/* SUBMIT */}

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
                  : 'Submit Application'}
              </button>


              {/* MESSAGE */}

              {message && (
                <p
                  style={{
                    marginTop: '15px',
                    textAlign: 'center',
                    color: '#fff'
                  }}
                >
                  {message}
                </p>
              )}

            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EnrollPerformer;
