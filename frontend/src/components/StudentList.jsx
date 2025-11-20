import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext'; 

const StudentList = ({ refreshTrigger }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchName, setSearchName] = useState('');
  const [searchRollNumber, setSearchRollNumber] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [filterIsAllocated, setFilterIsAllocated] = useState('');

  const navigate = useNavigate();
  const { isAdmin } = useAuth(); 

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (searchName) {
        queryParams.append('name', searchName);
      }
      if (searchRollNumber) {
        queryParams.append('rollNumber', searchRollNumber);
      }
      if (filterGender) {
        queryParams.append('gender', filterGender);
      }
      if (filterIsAllocated !== '') {
        queryParams.append('isAllocated', filterIsAllocated);
      }

      const queryString = queryParams.toString();
      const endpoint = `/students${queryString ? `?${queryString}` : ''}`;

      const response = await api(endpoint);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setStudents(data);
    } catch (err) {
      console.error("StudentList: Failed to fetch students:", err);
      setError("Failed to load students. Please check your backend server, or your authentication status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [refreshTrigger, searchName, searchRollNumber, filterGender, filterIsAllocated]);

  const handleDeleteStudent = async (studentId) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You are about to delete this student. This cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await api(`/students/${studentId}`, {
            method: 'DELETE',
          });
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
          }
          Swal.fire(
            'Deleted!',
            'The student has been deleted.',
            'success'
          );
          fetchStudents();
        } catch (err) {
          console.error("StudentList: Failed to delete student:", err);
          Swal.fire(
            'Error!',
            `Failed to delete student: ${err.message}`,
            'error'
          );
        }
      }
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const handleClearFilters = () => {
    setSearchName('');
    setSearchRollNumber('');
    setFilterGender('');
    setFilterIsAllocated('');
  };

  return (
    <>
      <div className="list-header">
        <h2 className="list-title">Registered Students</h2>
        {isAdmin && ( 
          <button
            onClick={() => navigate('/students/add')}
            className="form-button primary"
          >
            <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
            <span>Register New Student</span>
          </button>
        )}
      </div>

      <div className="filters-container">
        <input
          type="text"
          placeholder="Search by Name"
          className="form-input filter-input"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Search by Roll No."
          className="form-input filter-input"
          value={searchRollNumber}
          onChange={(e) => setSearchRollNumber(e.target.value)}
        />
        <select
          className="form-select filter-select"
          value={filterGender}
          onChange={(e) => setFilterGender(e.target.value)}
        >
          <option value="">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
        <select
          className="form-select filter-select"
          value={filterIsAllocated}
          onChange={(e) => setFilterIsAllocated(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="true">Allocated</option>
          <option value="false">Unallocated</option>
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
          <p>Loading students...</p>
        </div>
      ) : students.length === 0 ? (
        <p className="no-data-message">No students found matching your criteria. Please add some or adjust filters!</p>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll No.</th>
                <th>Name</th>
                <th>Gender</th>
                <th>DOB</th>
                <th>Email</th>
                <th>Room</th>
                <th>Status</th>
                {isAdmin && <th className="text-center">Actions</th>} 
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id}>
                  <td>
                    <button onClick={() => navigate(`/students/${student._id}/details`)} className="action-button view-details-link">
                        {student.rollNumber}
                    </button>
                  </td>
                  <td>{student.name}</td>
                  <td>{student.gender}</td>
                  <td>{formatDate(student.dob)}</td>
                  <td>{student.email}</td>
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
                  {isAdmin && ( 
                    <td className="text-center">
                      <button
                        onClick={() => navigate(`/students/edit/${student._id}`)}
                        className="action-button edit"
                        title="Edit Student"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteStudent(student._id)}
                        className="action-button delete"
                        title="Delete Student"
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

export default StudentList;
