import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaTrash, FaMinus, FaPlus, FaShoppingBag } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import './Cart.css';

const Cart = () => {
  const { cart, updateCartItem, removeFromCart, loading } = useCart();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="empty-cart">
        <div className="container">
          <FaShoppingBag className="empty-icon" />
          <h2>Your cart is empty</h2>
          <p>Add some products to get started!</p>
          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      await updateCartItem(itemId, newQuantity);
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeFromCart(itemId);
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const subtotal = cart.items.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);

  const shipping = subtotal > 1000 ? 0 : 100;
  const tax = subtotal * 0.13; // 13% VAT
  const total = subtotal + shipping + tax;

  return (
    <div className="cart-page">
      <div className="container">
        <h1>Shopping Cart</h1>

        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <div key={item._id} className="cart-item">
                <Link to={`/products/${item.product._id}`} className="item-image">
                  <img 
                    src={item.product.images?.[0]?.url || 'https://via.placeholder.com/150'} 
                    alt={item.product.name} 
                  />
                </Link>

                <div className="item-details">
                  <Link to={`/products/${item.product._id}`}>
                    <h3>{item.product.name}</h3>
                  </Link>
                  <p className="item-brand">{item.product.brand}</p>
                  <p className="item-price">Rs. {item.price.toLocaleString()}</p>
                  
                  {item.product.stock < item.quantity && (
                    <p className="stock-warning">Only {item.product.stock} left in stock</p>
                  )}
                </div>

                <div className="item-actions">
                  <div className="quantity-control">
                    <button 
                      onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      <FaMinus />
                    </button>
                    <span>{item.quantity}</span>
                    <button 
                      onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                    >
                      <FaPlus />
                    </button>
                  </div>

                  <p className="item-total">
                    Rs. {(item.price * item.quantity).toLocaleString()}
                  </p>

                  <button 
                    className="remove-btn"
                    onClick={() => handleRemove(item._id)}
                  >
                    <FaTrash /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            
            <div className="summary-row">
              <span>Subtotal ({cart.items.length} items)</span>
              <span>Rs. {subtotal.toLocaleString()}</span>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'FREE' : `Rs. ${shipping}`}</span>
            </div>

            <div className="summary-row">
              <span>Tax (13%)</span>
              <span>Rs. {tax.toFixed(0)}</span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row summary-total">
              <span>Total</span>
              <span>Rs. {total.toFixed(0).toLocaleString()}</span>
            </div>

            {shipping > 0 && (
              <p className="shipping-note">
                Add Rs. {(1000 - subtotal).toFixed(0)} more for FREE shipping!
              </p>
            )}

            <button 
              className="btn btn-primary btn-block"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>

            <Link to="/products" className="continue-shopping">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
