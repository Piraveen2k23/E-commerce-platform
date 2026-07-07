import React from 'react';
import { Link } from 'react-router-dom';
import SearchBar from './SearchBar';
import './Navbar.css';

const Navbar = ({ cartItemCount }) => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <h2>E-Shop</h2>
        </Link>
        <div className="navbar-search">
          <SearchBar onSearch={(query) => console.log(query)} />
        </div>
        <ul className="navbar-menu">
          <li><Link to="/products" className="navbar-link">Products</Link></li>
          <li><Link to="/cart" className="navbar-link">Cart <span className="cart-badge">{cartItemCount || 0}</span></Link></li>
          <li><Link to="/profile" className="navbar-link">Profile</Link></li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
