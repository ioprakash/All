import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaHeart, FaShoppingCart } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import './Wishlist.css';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const { data } = await axios.get('/api/wishlist');
      setWishlist(data.wishlist);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId) => {
    try {
      await axios.delete(`/api/wishlist/${productId}`);
      setWishlist(wishlist.filter(item => item._id !== productId));
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error('Failed to remove from wishlist');
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      await addToCart(productId, 1);
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="empty-wishlist">
        <div className="container">
          <FaHeart className="empty-icon" />
          <h2>Your wishlist is empty</h2>
          <p>Save items you love for later!</p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-page">
      <div className="container">
        <h1>My Wishlist ({wishlist.length})</h1>

        <div className="wishlist-grid">
          {wishlist.map((product) => (
            <div key={product._id} className="wishlist-card">
              <Link to={`/products/${product._id}`} className="wishlist-image">
                <img 
                  src={product.images?.[0]?.url || 'https://via.placeholder.com/300'} 
                  alt={product.name} 
                />
              </Link>

              <div className="wishlist-info">
                <Link to={`/products/${product._id}`}>
                  <h3>{product.name}</h3>
                </Link>
                <p className="wishlist-brand">{product.brand}</p>
                <p className="wishlist-price">Rs. {product.price.toLocaleString()}</p>

                <div className="wishlist-actions">
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => handleAddToCart(product._id)}
                  >
                    <FaShoppingCart /> Add to Cart
                  </button>
                  <button 
                    className="btn btn-outline btn-sm"
                    onClick={() => handleRemove(product._id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
