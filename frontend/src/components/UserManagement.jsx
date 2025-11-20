import React, { useState, useEffect, memo } from 'react';
import ReactDOM from 'react-dom'; 
import Swal from 'sweetalert2';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const UserEditModal = memo(({ user, onClose, onSave }) => {
  const [editUsername, setEditUsername] = useState(user.username);
  const [editRole, setEditRole] = useState(user.role);
  const [editPassword, setEditPassword] = useState('');

  const handleSave = () => {
    onSave({
      id: user._id,
      username: editUsername,
      role: editRole,
      password: editPassword
    });
  };

  const handleOverlayClick = (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      onClose();
    }
  };

  return ReactDOM.createPortal(
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">Edit User</h3>
        <div className="form-group">
          <label className="form-label">Username:</label>
          <input
            type="text"
            id="editUsername" 
            className="form-input"
            value={editUsername}
            onChange={(e) => setEditUsername(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Role:</label>
          <select
            id="editRole" // Added ID
            className="form-select"
            value={editRole}
            onChange={(e) => setEditRole(e.target.value)}
          >
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">New Password (optional):</label>
          <input
            type="password"
            id="editPassword" // Added ID
            className="form-input"
            value={editPassword}
            onChange={(e) => setEditPassword(e.target.value)}
            placeholder="Leave blank to keep current password"
          />
        </div>
        <div className="modal-actions">
          <button onClick={onClose} className="form-button secondary">Cancel</button>
          <button onClick={handleSave} className="form-button primary">Save Changes</button>
        </div>
      </div>
    </div>,
    document.getElementById('modal-root') 
  );
}); 

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentUserToEdit, setCurrentUserToEdit] = useState(null);

  const { user: loggedInUser } = useAuth();

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api('/users');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      console.error("UserManagement: Failed to fetch users:", err);
      setError(`Failed to load users: ${err.message}. Ensure you are logged in as an administrator.`);
      Swal.fire({
        icon: 'error',
        title: 'Access Denied',
        text: `Failed to load user data: ${err.message}`,
        confirmButtonColor: '#3085d6'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (showEditModal) {
      document.body.style.overflow = 'hidden'; // Prevent body scroll when modal is open
    } else {
      document.body.style.overflow = ''; // Reset to default when modal is closed
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showEditModal]);


  const handleEditClick = (user) => {
    setCurrentUserToEdit({ ...user });
    setShowEditModal(true);
  };

  const handleUpdateUser = async (updatedUserData) => {
    try {
      const response = await api(`/users/${updatedUserData.id}`, {
        method: 'PUT',
        body: {
          username: updatedUserData.username,
          role: updatedUserData.role,
          ...(updatedUserData.password && { password: updatedUserData.password })
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
      }

      Swal.fire(
        'Updated!',
        `User ${updatedUserData.username} has been updated.`,
        'success'
      );
      setShowEditModal(false);
      fetchUsers();
    } catch (err) {
      console.error("UserManagement: Failed to update user:", err);
      Swal.fire(
        'Error!',
        `Error updating user: ${err.message}`,
        'error'
      );
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (loggedInUser && loggedInUser.id === userId) {
      Swal.fire({
        icon: 'error',
        title: 'Action Forbidden',
        text: 'You cannot delete your own user account from here.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: `You are about to delete user "${username}". This cannot be undone!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await api(`/users/${userId}`, {
            method: 'DELETE',
          });
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
          }
          Swal.fire(
            'Deleted!',
            `User "${username}" has been deleted.`,
            'success'
          );
          fetchUsers();
        } catch (err) {
          console.error("UserManagement: Failed to delete user:", err);
          Swal.fire(
            'Error!',
            `Error deleting user: ${err.message}`,
            'error'
          );
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="button-spinner"></div>
        <p>Loading users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="message-box error">
        <strong>Error!</strong>
        <span> {error}</span>
        <button onClick={fetchUsers} className="action-button edit">Try Again</button>
      </div>
    );
  }

  return (
    <>
      <div className="list-header">
        <h2 className="list-title">User Management</h2>
      </div>

      {users.length === 0 ? (
        <p className="no-data-message">No users found. Create one through the login/register page if needed.</p>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Role</th>
                <th>Created At</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.username} {loggedInUser?.id === user._id && '(You)'}</td>
                  <td><span className={`status-tag ${user.role === 'admin' ? 'occupied' : 'allocated'}`}>{user.role}</span></td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="text-center">
                    <button
                      onClick={() => handleEditClick(user)}
                      className="action-button edit"
                      title="Edit User"
                      disabled={loggedInUser && loggedInUser.id === user._id}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user._id, user.username)}
                      className="action-button delete"
                      title="Delete User"
                      disabled={loggedInUser && loggedInUser.id === user._id}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showEditModal && currentUserToEdit && (
        <UserEditModal
          user={currentUserToEdit}
          onClose={() => setShowEditModal(false)}
          onSave={handleUpdateUser}
        />
      )}
    </>
  );
};

export default UserManagement;
