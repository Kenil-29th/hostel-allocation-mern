import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext'; 

const RoomForm = ({ onRoomSaved }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isLoading: authLoading } = useAuth(); 
  const [formData, setFormData] = useState({
    roomNumber: '',
    capacity: '',
    genderType: 'Male',
    amenities: [],
    newAmenity: '',
  });
  const [loading, setLoading] = useState(false);
  const [initialDataLoading, setInitialDataLoading] = useState(!!id);
  const [dataError, setDataError] = useState(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/user-dashboard');
      Swal.fire({
        icon: 'error',
        title: 'Access Denied',
        text: 'You do not have permission to add or edit rooms.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    if (id) {
      const fetchRoom = async () => {
        try {
          const response = await api(`/rooms/${id}`);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const roomData = await response.json();
          setFormData({
            roomNumber: roomData.roomNumber,
            capacity: roomData.capacity.toString(),
            genderType: roomData.genderType,
            amenities: roomData.amenities || [],
            newAmenity: '',
          });
        } catch (err) {
          console.error("RoomForm: Failed to fetch room data for edit:", err);
          setDataError(`Failed to load room data for editing: ${err.message}`);
          Swal.fire({
            icon: 'error',
            title: 'Load Error',
            text: `Failed to load room data: ${err.message}`,
            confirmButtonColor: '#3085d6'
          }).then(() => navigate('/rooms'));
        } finally {
          setInitialDataLoading(false);
        }
      };
      fetchRoom();
    } else {
      setFormData({
        roomNumber: '',
        capacity: '',
        genderType: 'Male',
        amenities: [],
        newAmenity: '',
      });
      setInitialDataLoading(false);
    }
  }, [id, navigate, isAdmin, authLoading]); 

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAmenityInputChange = (e) => {
    setFormData({
      ...formData,
      newAmenity: e.target.value,
    });
  };

  const handleAddAmenity = () => {
    if (formData.newAmenity.trim() !== '') {
      setFormData({
        ...formData,
        amenities: [...formData.amenities, formData.newAmenity.trim()],
        newAmenity: '',
      });
    }
  };

  const handleRemoveAmenity = (index) => {
    setFormData({
      ...formData,
      amenities: formData.amenities.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.roomNumber || !formData.capacity || !formData.genderType) {
      setLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please fill in all required fields (Room Number, Capacity, Gender Type).',
        confirmButtonColor: '#3085d6'
      });
      return;
    }
    const parsedCapacity = parseInt(formData.capacity);
    if (isNaN(parsedCapacity) || parsedCapacity <= 0) {
      setLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Capacity must be a positive number.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    const endpoint = id
      ? `/rooms/${id}`
      : '/rooms';
    const httpMethod = id ? 'PUT' : 'POST';
    const successTitle = id ? 'Room Updated!' : 'Room Added!';
    const successText = id ? 'updated successfully!' : 'added successfully!';
    const errorTitle = id ? 'Failed to Update Room' : 'Failed to Add Room';


    try {
      const payload = {
        roomNumber: formData.roomNumber,
        capacity: parsedCapacity,
        genderType: formData.genderType,
        amenities: formData.amenities,
      };

      const response = await api(endpoint, {
        method: httpMethod,
        body: payload,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
      }

      const roomData = await response.json();
      Swal.fire({
        icon: 'success',
        title: successTitle,
        text: `${roomData.roomNumber} ${successText}`,
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
        confirmButtonColor: '#3085d6'
      }).then(() => {
        if (onRoomSaved) {
          onRoomSaved();
        }
        navigate('/rooms');
      });
    } catch (err) {
      console.error("Error saving room:", err);
      Swal.fire({
        icon: 'error',
        title: errorTitle,
        text: `Error: ${err.message}`,
        confirmButtonColor: '#3085d6'
      });
    } finally {
      setLoading(false);
    }
  };

  const actionText = id ? 'Updating...' : 'Adding...';

  if (authLoading) {
    return (
      <div className="loading-container">
        <div className="button-spinner"></div>
        <p>Loading user permissions...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return null; 
  }

  if (initialDataLoading) {
    return (
      <div className="loading-container">
        <div className="button-spinner"></div>
        <p>Loading room data...</p>
      </div>
    );
  }

  if (dataError) {
    return (
      <div className="message-box error">
        <strong>Error!</strong>
        <span> {dataError}</span>
        <button onClick={() => navigate('/rooms')} className="action-button edit">Go to Rooms List</button>
      </div>
    );
  }

  return (
    <>
      <h2 className="form-title">{id ? 'Edit Room Details' : 'Add New Room'}</h2>

      <form onSubmit={handleSubmit} className="form-layout">
        <div className="form-group">
          <label htmlFor="roomNumber" className="form-label">
            Room Number <span className="required-star">*</span>
          </label>
          <input
            type="text"
            id="roomNumber"
            name="roomNumber"
            value={formData.roomNumber}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g., A101, B205"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="capacity" className="form-label">
            Capacity <span className="required-star">*</span>
          </label>
          <input
            type="number"
            id="capacity"
            name="capacity"
            value={formData.capacity}
            onChange={handleChange}
            min="1"
            className="form-input"
            placeholder="e.g., 3"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="genderType" className="form-label">
            Gender Type <span className="required-star">*</span>
          </label>
          <select
            id="genderType"
            name="genderType"
            value={formData.genderType}
            onChange={handleChange}
            className="form-select"
            required
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Mixed">Mixed</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="amenities" className="form-label">
            Amenities
          </label>
          <div className="amenity-input-group">
            <input
              type="text"
              id="newAmenity"
              name="newAmenity"
              value={formData.newAmenity}
              onChange={handleAmenityInputChange}
              onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddAmenity(); } }}
              className="form-input"
              placeholder="Add amenity (e.g., AC, WiFi)"
            />
            <button
              type="button"
              onClick={handleAddAmenity}
              className="form-button primary amenity-add-button"
            >
              Add
            </button>
          </div>
          <div className="amenity-tags-container">
            {formData.amenities.map((amenity, index) => (
              <span key={index} className="amenity-tag">
                {amenity}
                <button
                  type="button"
                  onClick={() => handleRemoveAmenity(index)}
                  className="amenity-tag-remove-btn"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="form-buttons-group">
          <button
            type="button"
            onClick={() => navigate('/rooms')}
            className="form-button secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="form-button primary"
          >
            {loading ? (
              <div className="button-spinner"></div>
            ) : (
              <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            )}
            <span>{loading ? actionText : (id ? 'Update Room' : 'Add Room')}</span>
          </button>
        </div>
      </form>
    </>
  );
};

export default RoomForm;
