import React from 'react';

const Home = ({ message, loading, error }) => {
  return (
    <>
      <div className="home-logo-section">
        <img
          src="src\assets\Logo.png" 
          alt="Hostel Management Logo"
          className="logo-img animate-fade-in"
          onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/120x120/E0E7FF/4338CA?text=LOGO"; }}
        />
        <h1 className="main-title">Hostel Allocation</h1>
        <p className="subtitle">Connecting Students to Environment</p>
      </div>
      <div className="message-box success animate-pulse-fade text-xxl">
            <span>🏘️Hostel For the student!</span>
          </div>
      

      <p className="tagline">A Place where the Partners are made.</p>

      <style>{`
        .home-logo-section {
          margin-bottom: 30px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .logo-img {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
          border: 3px solid #6B46C1;
          margin-bottom: 20px;
        }
        .main-title {
          font-size: 3.5em; /* Larger title */
          font-weight: 900; /* Extra bold */
          color: #2D3748; /* Dark gray */
          line-height: 1.1;
          margin-bottom: 10px;
        }
        .subtitle {
          font-size: 1.5em;
          color: #718096; /* Medium gray */
          font-weight: 500;
        }
        .backend-status-section {
          margin-top: 40px;
          padding: 25px;
          background-color: #F7FAFC; /* Light background */
          border-radius: 16px;
          border: 1px solid #E2E8F0;
          box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.05);
          width: 100%;
          max-width: 450px; /* Constrain width */
        }
        .status-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #4299E1;
          font-size: 1.1em;
          font-weight: 500;
        }
        .spinner {
          border: 4px solid #f3f3f3;
          border-top: 4px solid #4299E1;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          animation: spin 1s linear infinite;
        }
        .backend-message-text {
            color: #4A5568;
            font-size: 1em;
            margin-top: 10px;
            font-style: italic;
        }
        .tagline {
          color: #718096;
          font-size: 1em;
          margin-top: 40px;
          font-weight: 500;
        }

        @media (max-width: 768px) {
            .main-title {
                font-size: 2.5em;
            }
            .subtitle {
                font-size: 1.2em;
            }
            .backend-status-section {
                padding: 15px;
            }
        }
      `}</style>
    </>
  );
};

export default Home;
