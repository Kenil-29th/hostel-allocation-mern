import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../utils/api'; 

const UserDashboard = () => {
  const [allocatedStudents, setAllocatedStudents] = useState([]);
  const [rooms, setRooms] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeView, setActiveView] = useState('overview'); 

  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const studentsResponse = await api('/students?isAllocated=true');
      if (!studentsResponse.ok) {
        throw new Error(`HTTP error! status: ${studentsResponse.status} - Failed to fetch allocated students.`);
      }
      const studentsData = await studentsResponse.json();
      setAllocatedStudents(studentsData);

      const roomsResponse = await api('/rooms');
      if (!roomsResponse.ok) {
        throw new Error(`HTTP error! status: ${roomsResponse.status} - Failed to fetch room data.`);
      }
      const roomsData = await roomsResponse.json();
      setRooms(roomsData);

    } catch (err) {
      console.error("UserDashboard: Failed to fetch data:", err);
      setError(`Failed to load data: ${err.message}`);
      Swal.fire({
        icon: 'error',
        title: 'Data Load Error',
        text: `Failed to load dashboard data: ${err.message}`,
        confirmButtonColor: '#3085d6'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const emptyRooms = rooms.filter(room => room.currentOccupancy === 0);
  const fullRooms = rooms.filter(room => room.currentOccupancy === room.capacity && room.capacity > 0);
  const partiallyOccupiedRooms = rooms.filter(room => room.currentOccupancy > 0 && room.currentOccupancy < room.capacity);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="button-spinner"></div>
        <p>Loading user dashboard data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="message-box error">
        <strong>Error!</strong>
        <span> {error}</span>
        <button onClick={fetchData} className="action-button edit">Try Again</button>
      </div>
    );
  }

  const renderCurrentView = () => {
    switch (activeView) {
      case 'overview':
        return (
          <>
            <div className="user-dashboard-grid">
              <div className="dashboard-card rooms" onClick={() => setActiveView('emptyRooms')} title="Click to view details">
                <p className="dashboard-card-title">Empty Rooms</p>
                <p className="dashboard-card-value">{emptyRooms.length}</p>
              </div>
              <div className="dashboard-card available" onClick={() => setActiveView('partiallyOccupiedRooms')} title="Click to view details">
                <p className="dashboard-card-title">Partially Occupied Rooms</p>
                <p className="dashboard-card-value">{partiallyOccupiedRooms.length}</p>
              </div>
              <div className="dashboard-card occupancy" onClick={() => setActiveView('fullRooms')} title="Click to view details">
                <p className="dashboard-card-title">Full Rooms</p>
                <p className="dashboard-card-value">{fullRooms.length}</p>
              </div>
              <div className="dashboard-card allocated" onClick={() => setActiveView('allocatedStudents')} title="Click to view details">
                <p className="dashboard-card-title">Allocated Students</p>
                <p className="dashboard-card-value">{allocatedStudents.length}</p>
              </div>
            </div>

            <div className="section-divider"></div>

            <h3 className="section-heading">All Rooms Overview</h3>
            {rooms.length === 0 ? (
              <p className="no-data-message">No room data available.</p>
            ) : (
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Room No.</th>
                      <th>Capacity</th>
                      <th>Occupancy</th>
                      <th>Gender Type</th>
                      <th>Status</th>
                      <th>Amenities</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rooms.map(room => (
                      <tr key={room._id}>
                        <td>
                          <button onClick={() => navigate(`/rooms/${room._id}/details`)} className="action-button view-details-link">
                            {room.roomNumber}
                          </button>
                        </td>
                        <td>{room.capacity}</td>
                        <td>{room.currentOccupancy}</td>
                        <td>{room.genderType}</td>
                        <td>
                          <span className={`status-tag ${room.currentOccupancy === 0 ? 'available' : room.currentOccupancy === room.capacity ? 'occupied' : 'allocated'}`}>
                            {room.currentOccupancy === 0 ? 'Empty' : room.currentOccupancy === room.capacity ? 'Full' : 'Occupied'}
                          </span>
                        </td>
                        <td>{room.amenities && room.amenities.length > 0 ? room.amenities.join(', ') : 'None'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="section-divider"></div>

            <h3 className="section-heading">All Allocated Students</h3>
            {allocatedStudents.length === 0 ? (
              <p className="no-data-message">No students are currently allocated.</p>
            ) : (
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Roll No.</th>
                      <th>Name</th>
                      <th>Gender</th>
                      <th>Room</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocatedStudents.map(student => (
                      <tr key={student._id}>
                        <td>{student.rollNumber}</td>
                        <td>{student.name}</td>
                        <td>{student.gender}</td>
                        <td>
                          {student.room ? (
                            <button onClick={() => navigate(`/rooms/${student.room._id}/details`)} className="action-button view-details-link">
                              {student.room.roomNumber}
                            </button>
                          ) : 'N/A'}
                        </td>
                        <td>
                          <span className={`status-tag ${student.isAllocated ? 'allocated' : 'unallocated'}`}>
                            {student.isAllocated ? 'Allocated' : 'Unallocated'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        );

      case 'emptyRooms':
      case 'partiallyOccupiedRooms':
      case 'fullRooms':
        const filteredRooms = activeView === 'emptyRooms' ? emptyRooms :
                              activeView === 'partiallyOccupiedRooms' ? partiallyOccupiedRooms :
                              fullRooms;
        const title = activeView === 'emptyRooms' ? 'Empty Rooms List' :
                      activeView === 'partiallyOccupiedRooms' ? 'Partially Occupied Rooms List' :
                      'Full Rooms List';
        return (
          <>
            <div className="list-header">
                <h3 className="section-heading">{title}</h3>
                <button onClick={() => setActiveView('overview')} className="form-button secondary">
                    <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z"></path></svg>
                    <span>Back to Overview</span>
                </button>
            </div>
            {filteredRooms.length === 0 ? (
              <p className="no-data-message">No {title.toLowerCase().replace(' list', '')} available.</p>
            ) : (
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Room No.</th>
                      <th>Capacity</th>
                      <th>Occupancy</th>
                      <th>Gender Type</th>
                      <th>Status</th>
                      <th>Amenities</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRooms.map(room => (
                      <tr key={room._id}>
                        <td>
                          <button onClick={() => navigate(`/rooms/${room._id}/details`)} className="action-button view-details-link">
                            {room.roomNumber}
                          </button>
                        </td>
                        <td>{room.capacity}</td>
                        <td>{room.currentOccupancy}</td>
                        <td>{room.genderType}</td>
                        <td>
                          <span className={`status-tag ${room.currentOccupancy === 0 ? 'available' : room.currentOccupancy === room.capacity ? 'occupied' : 'allocated'}`}>
                            {room.currentOccupancy === 0 ? 'Empty' : room.currentOccupancy === room.capacity ? 'Full' : 'Occupied'}
                          </span>
                        </td>
                        <td>{room.amenities && room.amenities.length > 0 ? room.amenities.join(', ') : 'None'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        );

      case 'allocatedStudents':
        return (
          <>
            <div className="list-header">
                <h3 className="section-heading">Allocated Students List</h3>
                <button onClick={() => setActiveView('overview')} className="form-button secondary">
                    <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z"></path></svg>
                    <span>Back to Overview</span>
                </button>
            </div>
            {allocatedStudents.length === 0 ? (
              <p className="no-data-message">No students are currently allocated.</p>
            ) : (
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Roll No.</th>
                      <th>Name</th>
                      <th>Gender</th>
                      <th>Room</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocatedStudents.map(student => (
                      <tr key={student._id}>
                        <td>{student.rollNumber}</td>
                        <td>{student.name}</td>
                        <td>{student.gender}</td>
                        <td>
                          {student.room ? (
                            <button onClick={() => navigate(`/rooms/${student.room._id}/details`)} className="action-button view-details-link">
                              {student.room.roomNumber}
                            </button>
                          ) : 'N/A'}
                        </td>
                        <td>
                          <span className={`status-tag ${student.isAllocated ? 'allocated' : 'unallocated'}`}>
                            {student.isAllocated ? 'Allocated' : 'Unallocated'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        );

      default:
        return null;
    }
  };


  return (
    <>
      <h2 className="user-dashboard-title">Hostel Status Overview</h2>

      {renderCurrentView()}

      <style>{`
        .user-dashboard-title {
          font-size: 2.2em;
          font-weight: 800;
          color: #2D3748;
          margin-bottom: 30px;
          text-align: center;
        }

        .user-dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          width: 100%;
          margin-bottom: 40px;
        }

        .section-divider {
          border-top: 1px solid #E2E8F0;
          margin: 40px auto; /* Centered */
          width: 80%;
          max-width: 600px;
        }

        .section-heading {
          font-size: 1.8em;
          font-weight: 700;
          color: #4299E1;
          margin-bottom: 25px;
          text-align: center;
        }

        .dashboard-card {
            cursor: pointer; /* Indicate clickable */
            transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out; /* Smooth hover effects */
        }
        .dashboard-card:hover {
            transform: translateY(-5px); /* Lift effect */
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1); /* Stronger shadow */
        }

        /* Added for the 'Back to Overview' button styling */
        .list-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
            gap: 15px; /* Space between title and button */
            flex-wrap: wrap; /* Allow wrapping on smaller screens */
        }
        .list-header .section-heading {
            margin-bottom: 0; /* Remove bottom margin if part of header */
            flex-grow: 1; /* Allow heading to take available space */
            text-align: left; /* Align heading left in header */
        }
        .list-header .form-button {
            margin-left: auto; /* Push button to the right */
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .user-dashboard-title {
            font-size: 1.8em;
          }
          .user-dashboard-grid {
            grid-template-columns: 1fr;
          }
          .section-heading {
            font-size: 1.5em;
          }
          .list-header {
            flex-direction: column; /* Stack header items vertically */
            align-items: center;
          }
          .list-header .section-heading {
            text-align: center;
          }
        }
      `}</style>
    </>
  );
};

export default UserDashboard;
