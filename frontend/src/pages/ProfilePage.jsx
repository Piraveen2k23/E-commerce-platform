import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './ProfilePage.css';

const ProfilePage = () => {
  const [user, setUser] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '123-456-7890',
    address: '123 Main St, Anytown, CA 12345'
  });
  const [isEditing, setIsEditing] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
  };

  const handleSave = () => {
    setIsEditing(false);
    alert('Profile updated successfully!');
  };

  return (
    <div className="profile-page">
      <div className="profile-sidebar">
        <div className="user-avatar">
          {user.name.charAt(0)}
        </div>
        <h2>{user.name}</h2>
        <p className="user-email">{user.email}</p>
        <div className="profile-nav">
          <Link to="/profile" className="active">My Profile</Link>
          <Link to="/order-history">Order History</Link>
          <button className="btn-logout">Logout</button>
        </div>
      </div>
      
      <div className="profile-content">
        <div className="content-header">
          <h1>My Profile</h1>
          {!isEditing && (
            <button className="btn-edit" onClick={() => setIsEditing(true)}>Edit Profile</button>
          )}
        </div>

        <div className="profile-details">
          <div className="detail-group">
            <label>Full Name</label>
            {isEditing ? (
              <input type="text" name="name" value={user.name} onChange={handleChange} />
            ) : (
              <p>{user.name}</p>
            )}
          </div>
          <div className="detail-group">
            <label>Email Address</label>
            <p>{user.email} <span className="badge">Verified</span></p>
          </div>
          <div className="detail-group">
            <label>Phone Number</label>
            {isEditing ? (
              <input type="text" name="phone" value={user.phone} onChange={handleChange} />
            ) : (
              <p>{user.phone}</p>
            )}
          </div>
          <div className="detail-group">
            <label>Shipping Address</label>
            {isEditing ? (
              <textarea name="address" value={user.address} onChange={handleChange} rows="3"></textarea>
            ) : (
              <p>{user.address}</p>
            )}
          </div>
          
          {isEditing && (
            <div className="edit-actions">
              <button className="btn-cancel" onClick={() => setIsEditing(false)}>Cancel</button>
              <button className="btn-save" onClick={handleSave}>Save Changes</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
