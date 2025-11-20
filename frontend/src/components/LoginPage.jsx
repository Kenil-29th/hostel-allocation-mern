import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2'; 
import { useAuth } from '../context/AuthContext'; 

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false); 
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading } = useAuth(); 

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/dashboard'); 
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true); 

    const success = await login(username, password);

    setIsLoggingIn(false); 

    if (success) {
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="button-spinner"></div>
        <p>Loading authentication...</p>
        <style>{`
          .loading-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%; /* Take full height of parent card-container */
            gap: 20px;
          }
          .button-spinner {
            border-color: #f3f3f3;
            border-top-color: #4299E1;
            width: 40px;
            height: 40px;
          }
          .loading-container p {
            font-size: 1.2em;
            color: #4A5568;
          }
        `}</style>
      </div>
    );
  }

  if (isAuthenticated && !isLoading) {
    return (
      <div className="message-box info">
        You are already logged in. Redirecting...
        <style>{` .message-box { max-width: 400px; margin: 20px auto; } `}</style>
      </div>
    );
  }

  return (
    <>
      <h2 className="form-title">Login to Hostel</h2>
      <form onSubmit={handleSubmit} className="form-layout login-form">
        <div className="form-group">
          <label htmlFor="username" className="form-label">Username</label>
          <input
            type="text"
            id="username"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="form-input"
            placeholder="Enter your username"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="password" className="form-label">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="form-input"
            placeholder="Enter your password"
            required
          />
        </div>
        <div className="form-buttons-group login-buttons">
          <button
            type="submit"
            className="form-button primary"
            disabled={isLoggingIn}
          >
            {isLoggingIn ? (
              <div className="button-spinner"></div>
            ) : (
              <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path></svg>
            )}
            <span>{isLoggingIn ? 'Logging In...' : 'Login'}</span>
          </button>
        </div>
      </form>
      <style>{`
        .login-form {
          max-width: 450px; /* Slightly narrower form for login */
          padding: 20px;
          border: 1px solid #E2E8F0;
          border-radius: 12px;
          background-color: #F7FAFC;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
          margin-top: 20px;
        }
        .login-buttons {
          justify-content: center; /* Center the login button */
        }
        .login-buttons .form-button {
          width: 100%; /* Make login button full width */
          max-width: 250px; /* Max width for button itself */
        }
        @media (max-width: 768px) {
            .login-form {
                padding: 15px;
            }
        }
      `}</style>
    </>
  );
};

export default LoginPage;
