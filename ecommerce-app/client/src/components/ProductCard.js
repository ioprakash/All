import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaShoppingCart, FaHeart } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please login to add items to cart');
      return;
    }
    try {
      await addToCart(product._id, 1);
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const discountPercentage = product.discount || 0;
  const imageUrl = product.images?.[0]?.url || 'https://via.placeholder.com/300';

  return (
    <Link to={`/products/${product._id}`} className="product-card">
      <div className="product-image">
        <img src={imageUrl} alt={product.name} />
        {discountPercentage > 0 && (
          <span className="discount-badge">-{discountPercentage}%</span>
        )}
        <button className="wishlist-btn" onClick={(e) => e.preventDefault()}>
          <FaHeart />
        </button>
      </div>

      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-brand">{product.brand}</p>

        <div className="product-rating">
          <FaStar className="star-icon" />
          <span>{product.ratings || 0}</span>
          <span className="review-count">({product.numReviews || 0})</span>
        </div>

        <div className="product-price">
          <span className="current-price">Rs. {product.price.toLocaleString()}</span>
          {product.originalPrice > product.price && (
            <span className="original-price">Rs. {product.originalPrice.toLocaleString()}</span>
          )}
        </div>

        <button className="add-to-cart-btn" onClick={handleAddToCart}>
          <FaShoppingCart />
          Add to Cart
        </button>
      </div>
    </Link>
  );
};

export default ProductCard;
