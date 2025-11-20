import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext'; 

const RoomList = ({ refreshTrigger }) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchRoomNumber, setSearchRoomNumber] = useState('');
  const [filterGenderType, setFilterGenderType] = useState('');
  const [filterIsAvailable, setFilterIsAvailable] = useState('');

  const navigate = useNavigate();
  const { isAdmin } = useAuth(); 

  const fetchRooms = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (searchRoomNumber) {
        queryParams.append('roomNumber', searchRoomNumber);
      }
      if (filterGenderType) {
        queryParams.append('genderType', filterGenderType);
      }
      if (filterIsAvailable !== '') {
        queryParams.append('isAvailable', filterIsAvailable);
      }

      const queryString = queryParams.toString();
      const endpoint = `/rooms${queryString ? `?${queryString}` : ''}`;

      const response = await api(endpoint);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setRooms(data);
    } catch (err) {
      console.error("RoomList: Failed to fetch rooms:", err);
      setError(`Failed to load rooms: ${err.message}. You might need to log in.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [refreshTrigger, searchRoomNumber, filterGenderType, filterIsAvailable]);

  const handleDeleteRoom = async (roomId) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You are about to delete this room. This cannot be undone if it has students.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await api(`/rooms/${roomId}`, {
            method: 'DELETE',
          });
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
          }
          Swal.fire(
            'Deleted!',
            'The room has been deleted.',
            'success'
          );
          fetchRooms(); 
        } catch (err) {
          console.error("RoomList: Failed to delete room:", err);
          Swal.fire(
            'Error!',
            `Error deleting room: ${err.message}`,
            'error'
          );
        }
      }
    });
  };

  const handleClearFilters = () => {
    setSearchRoomNumber('');
    setFilterGenderType('');
    setFilterIsAvailable('');
  };

  return (
    <>
      <div className="list-header">
        <h2 className="list-title">Available Rooms</h2>
        {isAdmin && ( 
          <button
            onClick={() => navigate('/rooms/add')}
            className="form-button primary"
          >
            <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
            <span>Add New Room</span>
          </button>
        )}
      </div>

      <div className="filters-container">
        <input
          type="text"
          placeholder="Search by Room No."
          className="form-input filter-input"
          value={searchRoomNumber}
          onChange={(e) => setSearchRoomNumber(e.target.value)}
        />
        <select
          className="form-select filter-select"
          value={filterGenderType}
          onChange={(e) => setFilterGenderType(e.target.value)}
        >
          <option value="">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Mixed">Mixed</option>
        </select>
        <select
          className="form-select filter-select"
          value={filterIsAvailable}
          onChange={(e) => setFilterIsAvailable(e.target.value)}
        >
          <option value="">All Availability</option>
          <option value="true">Available</option>
          <option value="false">Occupied</option>
        </select>
        <button onClick={handleClearFilters} className="form-button secondary clear-filters-button">Clear Filters</button>
      </div>

      {error && (
        <div className="message-box error">
          <strong>Error!</strong>
          <span> {error}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="button-spinner"></div>
          <p>Loading rooms...</p>
        </div>
      ) : rooms.length === 0 ? (
        <p className="no-data-message">No rooms found matching your criteria. Please add some or adjust filters!</p>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Room No.</th>
                <th>Capacity</th>
                <th>Occupancy</th>
                <th>Gender Type</th>
                <th>Available</th>
                <th>Amenities</th>
                {isAdmin && <th className="text-center">Actions</th>} 
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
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
                    <span className={`status-tag ${room.isAvailable ? 'available' : 'occupied'}`}>
                      {room.isAvailable ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    {room.amenities && room.amenities.length > 0 ? room.amenities.join(', ') : 'None'}
                  </td>
                  {isAdmin && ( 
                    <td className="text-center">
                      <button
                        onClick={() => navigate(`/rooms/edit/${room._id}`)}
                        className="action-button edit"
                        title="Edit Room"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteRoom(room._id)}
                        className="action-button delete"
                        title="Delete Room"
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default RoomList;
