import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, ArrowRight, ShieldCheck, BookOpen } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext';
import { usePaystackPayment } from 'react-paystack';
import apiService from '../services/api';
import { useState } from 'react';
const CartDrawer = () => {
  const { cartItems, isCartOpen, setIsCartOpen, removeFromCart, cartTotal, clearCart } = useCart();
  const { user, token } = useAuth();
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const config = {
    reference: (new Date()).getTime().toString(),
    email: user?.email || 'guest@example.com',
    amount: cartTotal * 100,
    publicKey: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_dummy_key_1234567890',
  };

  const initializePayment = usePaystackPayment(config);

  const onSuccess = async (reference) => {
    setCheckoutLoading(true);
    try {
      for (const item of cartItems) {
        await apiService.enrollInCourse(item._id || item.id, token);
      }
      clearCart();
      setIsCartOpen(false);
      alert("Payment successful! You are now enrolled.");
      window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'dashboard' }));
    } catch (err) {
      console.error("Enrollment error:", err);
      alert("Payment processed, but enrollment encountered an error. Please contact support.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const onClose = () => {
    console.log('Payment modal closed');
  };

  const handleCheckout = () => {
    if (!user) {
      alert("Please login or sign up to complete your purchase.");
      setIsCartOpen(false);
      window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'login' }));
      return;
    }
    initializePayment(onSuccess, onClose);
  };
  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="cart-backdrop"
            onClick={() => setIsCartOpen(false)}
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="cart-drawer-premium"
          >
            {/* Header */}
            <div className="cart-header-premium">
              <div className="header-title">
                <ShoppingBag size={22} />
                <h2>My Cart</h2>
                {cartItems.length > 0 && (
                  <span className="cart-count">{cartItems.length}</span>
                )}
              </div>
              <button className="close-cart-btn" onClick={() => setIsCartOpen(false)} aria-label="Close cart">
                <X size={22} />
              </button>
            </div>

            {/* Body */}
            <div className="cart-body-premium">
              {cartItems.length === 0 ? (
                <div className="empty-cart-state">
                  <div className="empty-icon-wrap">
                    <BookOpen size={44} className="empty-icon" />
                  </div>
                  <h3>Your cart is empty</h3>
                  <p>Browse our courses and add one to get started.</p>
                  <button
                    className="btn-browse-academy"
                    onClick={() => {
                      setIsCartOpen(false);
                      window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'courses' }));
                    }}
                  >
                    Browse Courses
                  </button>
                </div>
              ) : (
                <div className="cart-items-list">
                  {cartItems.map((item) => (
                    <div key={item._id} className="cart-item-premium">
                      <div className="item-image">
                        <img src={item.image} alt={item.title} />
                      </div>
                      <div className="item-details">
                        <h4>{item.title}</h4>
                        <p>{item.level} Level</p>
                        <div className="item-price-row">
                          <span className="price">₦{item.price?.toLocaleString()}</span>
                          <button
                            className="remove-item-btn"
                            onClick={() => removeFromCart(item._id)}
                            aria-label="Remove item"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer — only shown when cart has items */}
            {cartItems.length > 0 && (
              <div className="cart-footer-premium">
                <div className="footer-summary">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>₦{cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="summary-row">
                    <span>Service Fee</span>
                    <span className="fee-waived">Free</span>
                  </div>
                  <div className="summary-total">
                    <span>Total</span>
                    <span>₦{cartTotal.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  className="btn-checkout-premium"
                  onClick={handleCheckout}
                  disabled={checkoutLoading}
                >
                  <span>{checkoutLoading ? 'Processing...' : 'Pay Now'}</span>
                  {!checkoutLoading && <ArrowRight size={18} />}
                </button>

                <p className="checkout-trust-note">
                  <ShieldCheck size={13} />
                  Safe & secure payment via Paystack
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
