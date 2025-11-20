import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext'; 

const AllocationManager = ({ refreshData }) => {
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const { isAdmin, isLoading: authLoading } = useAuth(); 

  const fetchStudentsAndRooms = async () => {
    setLoading(true);
    setError(null);
    try {
      const studentsResponse = await api('/students');
      if (!studentsResponse.ok) throw new Error('Failed to fetch students.');
      const studentsData = await studentsResponse.json();
      setStudents(studentsData);

      const roomsResponse = await api('/rooms');
      if (!roomsResponse.ok) throw new Error('Failed to fetch rooms.');
      const roomsData = await roomsResponse.json();
      setRooms(roomsData);

    } catch (err) {
      console.error("AllocationManager: Error fetching data for allocation:", err);
      setError(`Failed to load data: ${err.message}`);
      Swal.fire({
        icon: 'error',
        title: 'Data Load Error',
        text: `Failed to load students or rooms: ${err.message}`,
        confirmButtonColor: '#3085d6'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && isAdmin) {
      fetchStudentsAndRooms();
    } else if (!authLoading && !isAdmin) {
      navigate('/user-dashboard');
      Swal.fire({
        icon: 'error',
        title: 'Access Denied',
        text: 'You do not have permission to manage allocations.',
        confirmButtonColor: '#3085d6'
      });
    }
  }, [refreshData, isAdmin, authLoading, navigate]); 

  const handleAllocate = async () => {
    if (!selectedStudentId || !selectedRoomId) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Selection',
        text: 'Please select both a student and a room for allocation.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    const studentToAllocate = students.find(s => s._id === selectedStudentId);
    const roomToAllocate = rooms.find(r => r._id === selectedRoomId);

    if (studentToAllocate?.isAllocated) {
      Swal.fire({
        icon: 'info',
        title: 'Already Allocated',
        text: `${studentToAllocate.name} is already allocated to a room. Please deallocate them first.`,
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    Swal.fire({
      title: `Allocate ${studentToAllocate.name} to Room ${roomToAllocate.roomNumber}?`,
      text: "This action will assign the student to the selected room.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, allocate!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const endpoint = '/students/allocate';
          const payload = { studentId: selectedStudentId, roomId: selectedRoomId };

          const response = await api(endpoint, {
            method: 'POST',
            body: payload,
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.msg || 'Allocation failed.');
          }

          Swal.fire({
            icon: 'success',
            title: 'Allocated!',
            text: 'Student successfully allocated to the room.',
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false
          });
          setSelectedStudentId('');
          setSelectedRoomId('');
          refreshData();
        } catch (err) {
          console.error("AllocationManager: Allocation error:", err);
          Swal.fire({
            icon: 'error',
            title: 'Allocation Failed',
            text: `Error: ${err.message}`,
            confirmButtonColor: '#3085d6'
          });
        }
      }
    });
  };

  const handleDeallocate = async () => {
    if (!selectedStudentId) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Selection',
        text: 'Please select a student to deallocate.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    const studentToDeallocate = students.find(s => s._id === selectedStudentId);
    if (!studentToDeallocate || !studentToDeallocate.isAllocated) {
      Swal.fire({
        icon: 'info',
        title: 'Not Allocated',
        text: `${studentToDeallocate ? studentToDeallocate.name : 'Selected student'} is not currently allocated to a room.`,
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    Swal.fire({
      title: `Deallocate ${studentToDeallocate.name} from Room ${studentToDeallocate.room ? studentToDeallocate.room.roomNumber : 'Unknown'}?`,
      text: "This action will remove the student from their current room.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, deallocate!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const endpoint = '/students/deallocate';
          const payload = { studentId: selectedStudentId };

          const response = await api(endpoint, {
            method: 'POST',
            body: payload,
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.msg || 'Deallocation failed.');
          }

          Swal.fire({
            icon: 'success',
            title: 'Deallocated!',
            text: 'Student successfully deallocated from the room.',
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false
          });
          setSelectedStudentId('');
          setSelectedRoomId('');
          refreshData();
        } catch (err) {
          console.error("AllocationManager: Deallocation error:", err);
          Swal.fire({
            icon: 'error',
            title: 'Deallocation Failed',
            text: `Error: ${err.message}`,
            confirmButtonColor: '#3085d6'
          });
        }
      }
    });
  };

  const unallocatedStudents = students.filter(s => !s.isAllocated);
  const availableRooms = rooms.filter(r => r.isAvailable);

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

  return (
    <>
      <h2 className="allocation-title">Room Allocation Manager</h2>

      {error && (
        <div className="message-box error">
          <strong>Error!</strong>
          <span> {error}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="button-spinner"></div>
          <p>Loading allocation data...</p>
        </div>
      ) : (
        <div className="allocation-grid">
          {/* Allocate Section */}
          <div className="allocation-card allocate-card">
            <h3 className="card-heading">Allocate Student to Room</h3>
            <div className="form-group">
              <label htmlFor="selectStudent" className="form-label">
                Select Student:
              </label>
              <select
                id="selectStudent"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="form-select"
              >
                <option value="">-- Select an unallocated student --</option>
                {unallocatedStudents.map(student => (
                  <option key={student._id} value={student._id}>
                    {student.name} (Roll No: {student.rollNumber}) - {student.gender}
                  </option>
                ))}
              </select>
              {unallocatedStudents.length === 0 && !loading && (
                 <p className="no-options-message">No unallocated students available.</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="selectRoom" className="form-label">
                Select Room:
              </label>
              <select
                id="selectRoom"
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="form-select"
              >
                <option value="">-- Select an available room --</option>
                {availableRooms.map(room => (
                  <option key={room._id} value={room._id}>
                    {room.roomNumber} ({room.currentOccupancy}/{room.capacity} - {room.genderType})
                  </option>
                ))}
              </select>
              {availableRooms.length === 0 && !loading && (
                  <p className="no-options-message">No available rooms found.</p>
              )}
            </div>

            <button
              onClick={handleAllocate}
              className="form-button primary full-width-button"
            >
              <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
              <span>Allocate Room</span>
            </button>
          </div>

          {/* Deallocate Section */}
          <div className="allocation-card deallocate-card">
            <h3 className="card-heading">Deallocate Student</h3>
            <div className="form-group">
              <label htmlFor="deallocateStudent" className="form-label">
                Select Allocated Student:
              </label>
              <select
                id="deallocateStudent"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="form-select"
              >
                <option value="">-- Select an allocated student --</option>
                {students.filter(s => s.isAllocated).map(student => (
                  <option key={student._id} value={student._id}>
                    {student.name} (Room: {student.room ? student.room.roomNumber : 'N/A'})
                  </option>
                ))}
              </select>
              {students.filter(s => s.isAllocated).length === 0 && !loading && (
                <p className="no-options-message">No allocated students available.</p>
              )}
            </div>
            <button
              onClick={handleDeallocate}
              className="form-button delete-button full-width-button"
            >
              <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              <span>Deallocate Room</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AllocationManager;
