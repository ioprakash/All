import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import './OrderDetail.css';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const { data } = await axios.get(`/api/orders/${id}`);
      setOrder(data.order);
    } catch (error) {
      console.error('Error fetching order:', error);
      toast.error('Order not found');
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      await axios.put(`/api/orders/${id}/cancel`);
      toast.success('Order cancelled successfully');
      fetchOrder();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!order) {
    return <div>Order not found</div>;
  }

  const getStatusClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'status-delivered';
      case 'Shipped':
        return 'status-shipped';
      case 'Processing':
        return 'status-processing';
      case 'Cancelled':
        return 'status-cancelled';
      default:
        return 'status-pending';
    }
  };

  const canCancel = order.status === 'Pending' || order.status === 'Processing';

  return (
    <div className="order-detail-page">
      <div className="container">
        <div className="order-detail-header">
          <div>
            <h1>Order Details</h1>
            <p className="order-id">Order ID: {order._id}</p>
            <p className="order-date">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          <span className={`order-status ${getStatusClass(order.status)}`}>
            {order.status}
          </span>
        </div>

        <div className="order-detail-grid">
          <div className="order-main">
            <div className="detail-section">
              <h2>Order Items</h2>
              <div className="order-items-list">
                {order.orderItems.map((item, index) => (
                  <div key={index} className="order-item-detail">
                    <img src={item.image || 'https://via.placeholder.com/80'} alt={item.name} />
                    <div className="item-info">
                      <h3>{item.name}</h3>
                      <p className="item-quantity">Quantity: {item.quantity}</p>
                      <p className="item-price">Rs. {item.price.toLocaleString()} each</p>
                    </div>
                    <div className="item-total">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="detail-section">
              <h2>Shipping Address</h2>
              <div className="address-box">
                <p><strong>{order.shippingAddress.fullName}</strong></p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && (
                  <p>{order.shippingAddress.addressLine2}</p>
                )}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                </p>
                <p>{order.shippingAddress.country}</p>
              </div>
            </div>

            <div className="detail-section">
              <h2>Payment Information</h2>
              <div className="payment-box">
                <p><strong>Payment Method:</strong> {order.paymentMethod}</p>
                <p><strong>Payment Status:</strong> {order.isPaid ? 'Paid' : 'Not Paid'}</p>
                {order.isPaid && order.paidAt && (
                  <p><strong>Paid At:</strong> {new Date(order.paidAt).toLocaleDateString()}</p>
                )}
              </div>
            </div>
          </div>

          <div className="order-sidebar">
            <div className="detail-section">
              <h2>Order Summary</h2>
              <div className="summary-row">
                <span>Items Price:</span>
                <span>Rs. {order.itemsPrice.toFixed(0).toLocaleString()}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>Rs. {order.shippingPrice.toFixed(0)}</span>
              </div>
              <div className="summary-row">
                <span>Tax:</span>
                <span>Rs. {order.taxPrice.toFixed(0)}</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row summary-total">
                <span>Total:</span>
                <span>Rs. {order.totalPrice.toFixed(0).toLocaleString()}</span>
              </div>
            </div>

            {canCancel && (
              <button className="btn btn-secondary btn-block" onClick={handleCancelOrder}>
                Cancel Order
              </button>
            )}

            {order.trackingNumber && (
              <div className="tracking-info">
                <h3>Tracking Number</h3>
                <p>{order.trackingNumber}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
