import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext'; 

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { isAdmin } = useAuth(); 

  useEffect(() => {
    const fetchStudentDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api(`/students/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setStudent(data);
      } catch (err) {
        console.error("StudentDetail: Failed to fetch student details:", err);
        setError(`Failed to load student details: ${err.message}`);
        Swal.fire({
          icon: 'error',
          title: 'Load Error',
          text: `Could not load student details: ${err.message}`,
          confirmButtonColor: '#3085d6'
        }).then(() => navigate('/students')); 
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchStudentDetails();
    } else {
      setError("No Student ID provided for details.");
      setLoading(false);
    }
  }, [id, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="button-spinner"></div>
        <p>Loading student details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="message-box error">
        <strong>Error!</strong>
        <span> {error}</span>
        <button onClick={() => navigate('/students')} className="action-button edit">Back to Students</button>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="message-box info">
        <strong>Info!</strong>
        <span> Student not found.</span>
        <button onClick={() => navigate('/students')} className="action-button edit">Back to Students</button>
      </div>
    );
  }

  return (
    <>
      <h2 className="detail-title">{student.name} Details</h2>
      <div className="detail-card">
        <p><strong>Roll Number:</strong> {student.rollNumber}</p>
        <p><strong>Gender:</strong> {student.gender}</p>
        <p><strong>Date of Birth:</strong> {formatDate(student.dob)}</p>
        <p><strong>Email:</strong> {student.email}</p>
        <p><strong>Contact No:</strong> {student.contactNo || 'N/A'}</p>
        <p><strong>Address:</strong> {student.address || 'N/A'}</p>
        <p>
          <strong>Allocation Status:</strong>{' '}
          <span className={`status-tag ${student.isAllocated ? 'allocated' : 'unallocated'}`}>
            {student.isAllocated ? 'Allocated' : 'Unallocated'}
          </span>
        </p>
        {student.room ? (
          <p>
            <strong>Allocated Room:</strong> {student.room.roomNumber}
            <button
              onClick={() => navigate(`/rooms/${student.room._id}/details`)}
              className="action-button view-details-link"
            >
              View Room Details
            </button>
          </p>
        ) : (
          <p><strong>Allocated Room:</strong> Not allocated to any room.</p>
        )}

        <div className="detail-actions">
          <button onClick={() => navigate('/students')} className="form-button secondary">Back to Students</button>
          {isAdmin && ( 
            <button onClick={() => navigate(`/students/edit/${student._id}`)} className="form-button primary">Edit Student</button>
          )}
        </div>
      </div>
    </>
  );
};

export default StudentDetail;
