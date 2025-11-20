import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext'; 

const RoomDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { isAdmin } = useAuth(); 

  useEffect(() => {
    const fetchRoomDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api(`/rooms/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setRoom(data);
      } catch (err) {
        console.error("RoomDetail: Failed to fetch room details:", err);
        setError(`Failed to load room details: ${err.message}`);
        Swal.fire({
          icon: 'error',
          title: 'Load Error',
          text: `Could not load room details: ${err.message}`,
          confirmButtonColor: '#3085d6'
        }).then(() => navigate('/rooms')); 
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchRoomDetails();
    } else {
      setError("No Room ID provided for details.");
      setLoading(false);
    }
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="button-spinner"></div>
        <p>Loading room details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="message-box error">
        <strong>Error!</strong>
        <span> {error}</span>
        <button onClick={() => navigate('/rooms')} className="action-button edit">Back to Rooms</button>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="message-box info">
        <strong>Info!</strong>
        <span> Room not found.</span>
        <button onClick={() => navigate('/rooms')} className="action-button edit">Back to Rooms</button>
      </div>
    );
  }

  return (
    <>
      <h2 className="detail-title">Room {room.roomNumber} Details</h2>
      <div className="detail-card">
        <p><strong>Capacity:</strong> {room.capacity}</p>
        <p><strong>Current Occupancy:</strong> {room.currentOccupancy}</p>
        <p><strong>Gender Type:</strong> {room.genderType}</p>
        <p><strong>Available:</strong> <span className={`status-tag ${room.isAvailable ? 'available' : 'occupied'}`}>{room.isAvailable ? 'Yes' : 'No'}</span></p>
        <p><strong>Amenities:</strong> {room.amenities && room.amenities.length > 0 ? room.amenities.join(', ') : 'None'}</p>

        <h3 className="detail-subtitle">Allocated Students:</h3>
        {room.allocatedStudents && room.allocatedStudents.length > 0 ? (
          <ul className="allocated-students-list">
            {room.allocatedStudents.map(student => (
              <li key={student._id}>
                {student.name} (Roll No: {student.rollNumber})
                <button
                    onClick={() => navigate(`/students/${student._id}/details`)}
                    className="action-button view-details-link"
                >
                    View Details
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-data-message">No students allocated to this room.</p>
        )}

        <div className="detail-actions">
          <button onClick={() => navigate('/rooms')} className="form-button secondary">Back to Rooms</button>
          {isAdmin && ( 
            <button onClick={() => navigate(`/rooms/edit/${room._id}`)} className="form-button primary">Edit Room</button>
          )}
        </div>
      </div>
    </>
  );
};

export default RoomDetail;
