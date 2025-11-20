import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext'; 

const StudentForm = ({ onStudentSaved }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isLoading: authLoading } = useAuth(); 

  const [formData, setFormData] = useState({
    rollNumber: '',
    name: '',
    gender: 'Male',
    dob: '', 
    contactNo: '',
    email: '',
    address: '',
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
        text: 'You do not have permission to register or edit students.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    if (id) {
      const fetchStudent = async () => {
        try {
          const response = await api(`/students/${id}`);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const studentData = await response.json();
          setFormData({
            rollNumber: studentData.rollNumber,
            name: studentData.name,
            gender: studentData.gender,
            dob: studentData.dob ? new Date(studentData.dob).toISOString().split('T')[0] : '',
            contactNo: studentData.contactNo || '',
            email: studentData.email,
            address: studentData.address || '',
          });
        } catch (err) {
          console.error("StudentForm: Failed to fetch student data for edit:", err);
          setDataError(`Failed to load student data for editing: ${err.message}`);
          Swal.fire({
            icon: 'error',
            title: 'Load Error',
            text: `Failed to load student data: ${err.message}`,
            confirmButtonColor: '#3085d6'
          }).then(() => navigate('/students'));
        } finally {
          setInitialDataLoading(false);
        }
      };
      fetchStudent();
    } else {
      setFormData({ 
        rollNumber: '',
        name: '',
        gender: 'Male',
        dob: '',
        contactNo: '',
        email: '',
        address: '',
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.rollNumber || !formData.name || !formData.gender || !formData.dob || !formData.email) {
      setLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please fill in all required fields (Roll Number, Name, Gender, DOB, Email).',
        confirmButtonColor: '#3085d6'
      });
      return;
    }
    if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      setLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please enter a valid email address.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }


    const endpoint = id
      ? `/students/${id}`
      : '/students';
    const httpMethod = id ? 'PUT' : 'POST';
    const successTitle = id ? 'Student Updated!' : 'Student Registered!';
    const successText = id ? 'updated successfully!' : 'registered successfully!';
    const errorTitle = id ? 'Failed to Update Student' : 'Failed to Register Student';

    try {
      const payload = {
        rollNumber: formData.rollNumber,
        name: formData.name,
        gender: formData.gender,
        dob: formData.dob, 
        contactNo: formData.contactNo,
        email: formData.email,
        address: formData.address,
      };

      const response = await api(endpoint, {
        method: httpMethod,
        body: payload,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
      }

      const studentData = await response.json();
      Swal.fire({
        icon: 'success',
        title: successTitle,
        text: `${studentData.name} ${successText}`,
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
        confirmButtonColor: '#3085d6'
      }).then(() => {
        if (onStudentSaved) {
          onStudentSaved();
        }
        navigate('/students');
      });
    } catch (err) {
      console.error("Error saving student:", err);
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

  const actionText = id ? 'Updating...' : 'Registering...';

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
        <p>Loading student data...</p>
      </div>
    );
  }

  if (dataError) {
    return (
      <div className="message-box error">
        <strong>Error!</strong>
        <span> {dataError}</span>
        <button onClick={() => navigate('/students')} className="action-button edit">Go to Students List</button>
      </div>
    );
  }

  return (
    <>
      <h2 className="form-title">{id ? 'Edit Student Details' : 'Register New Student'}</h2>

      <form onSubmit={handleSubmit} className="form-layout">
        <div className="form-group">
          <label htmlFor="rollNumber" className="form-label">
            Roll Number <span className="required-star">*</span>
          </label>
          <input
            type="text"
            id="rollNumber"
            name="rollNumber"
            value={formData.rollNumber}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g., 2023CSE001"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="name" className="form-label">
            Full Name <span className="required-star">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g., Jane Doe"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="gender" className="form-label">
            Gender <span className="required-star">*</span>
          </label>
          <select
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="form-select"
            required
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="dob" className="form-label">
            Date of Birth <span className="required-star">*</span>
          </label>
          <input
            type="date"
            id="dob"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="contactNo" className="form-label">
            Contact Number
          </label>
          <input
            type="text"
            id="contactNo"
            name="contactNo"
            value={formData.contactNo}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g., +919876543210"
          />
        </div>

        <div className="form-group">
          <label htmlFor="email" className="form-label">
            Email <span className="required-star">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g., student@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="address" className="form-label">
            Address
          </label>
          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="form-textarea"
            rows="3"
            placeholder="Full address"
          ></textarea>
        </div>

        <div className="form-buttons-group">
          <button
            type="button"
            onClick={() => navigate('/students')}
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
            <span>{loading ? actionText : (id ? 'Update Student' : 'Register Student')}</span>
          </button>
        </div>
      </form>
    </>
  );
};

export default StudentForm;
