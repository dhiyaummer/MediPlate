import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, AlertCircle, CheckCircle, Clock, MapPin, CreditCard, Loader2, ShieldCheck } from 'lucide-react';
import { getFoods } from '../api/foods';
import { createOrder, validateCheckout } from '../api/orders';

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [validation, setValidation] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState('123 Wellness Ave, Bangalore');
  const [notes, setNotes] = useState('');

  // Get food ID from URL query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const foodId = params.get('food');
    
    fetchFoods(foodId);
  }, [location.search]);

  const fetchFoods = async (selectedFoodId = null) => {
    setLoading(true);
    try {
      const data = await getFoods({ page: 1, page_size: 100 });
      setFoods(data.foods);
      
      // If a food ID is provided, add it to cart
      if (selectedFoodId) {
        const food = data.foods.find(f => f.id === selectedFoodId);
        if (food) {
          setCart([{ ...food, quantity: 1 }]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch foods:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + (item.price || 150) * item.quantity, 0);
  const deliveryFee = 40;
  const total = subtotal + deliveryFee;

  // Validate checkout when cart changes
  useEffect(() => {
    if (cart.length > 0) {
      validateCart();
    }
  }, [cart]);

  const validateCart = async () => {
    const payload = {
      restaurant_id: '64b0f9e3c3a1e2b3d4e5f601', // Default restaurant
      items: cart.map(item => ({ food_id: item.id, quantity: item.quantity })),
      delivery_address: deliveryAddress,
      notes: notes,
    };
    
    try {
      const result = await validateCheckout(payload);
      setValidation(result);
    } catch (err) {
      console.error('Validation failed:', err);
    }
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    
    const payload = {
      restaurant_id: '64b0f9e3c3a1e2b3d4e5f601', // Default restaurant
      items: cart.map(item => ({ food_id: item.id, quantity: item.quantity })),
      delivery_address: deliveryAddress,
      notes: notes,
    };
    
    try {
      const result = await createOrder(payload);
      if (result.success) {
        navigate('/orders');
      }
    } catch (err) {
      console.error('Failed to place order:', err);
    } finally {
      setPlacing(false);
    }
  };

  const getRiskBadgeColor = (status) => {
    if (status === 'Healthy') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400';
    if (status === 'Moderate Risk') return 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400';
    return 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400';
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto px-1">
        <div className="glass-panel p-6 rounded-3xl">
          <div className="h-8 w-48 skeleton-shimmer rounded mb-2"></div>
          <div className="h-4 w-64 skeleton-shimmer rounded"></div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 w-full skeleton-shimmer rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto px-1">
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl">
        <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg sm:text-xl">
          Checkout
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Review your order and complete checkout
        </p>
      </div>

      {/* Cart Items */}
      <div className="glass-panel p-6 rounded-3xl">
        <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-rose-500" />
          Your Cart
        </h4>
        
        {cart.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 text-sm">Your cart is empty. Add items from the menu.</p>
        ) : (
          <div className="space-y-3">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-white/30 dark:bg-slate-800/30">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.category}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-rose-600 dark:text-rose-400">
                    ₹{(item.price || 150) * item.quantity}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCart(cart.map(i => 
                        i.id === item.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i
                      ))}
                      className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => setCart(cart.map(i => 
                        i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                      ))}
                      className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delivery Address */}
      <div className="glass-panel p-6 rounded-3xl">
        <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-rose-500" />
          Delivery Address
        </h4>
        <textarea
          value={deliveryAddress}
          onChange={(e) => setDeliveryAddress(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 transition-all text-sm"
          rows={2}
        />
      </div>

      {/* Order Notes */}
      <div className="glass-panel p-6 rounded-3xl">
        <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-rose-500" />
          Order Notes
        </h4>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Special instructions (e.g., no onions, extra spicy)"
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 transition-all text-sm"
          rows={2}
        />
      </div>

      {/* Health Validation */}
      {validation && (
        <div className="glass-panel p-6 rounded-3xl">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-rose-500" />
            Health Analysis
          </h4>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600 dark:text-slate-400">Health Score</span>
              <span className={`px-3 py-1 text-xs font-bold rounded-full ${getRiskBadgeColor(validation.health_score >= 70 ? 'Healthy' : validation.health_score >= 40 ? 'Moderate Risk' : 'High Risk')}`}>
                {validation.health_score} / 100
              </span>
            </div>
            
            {validation.warnings && validation.warnings.length > 0 && (
              <div className="p-3 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/30 dark:border-rose-900/30">
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 mb-2">Warnings:</p>
                <ul className="text-xs text-slate-500 space-y-1">
                  {validation.warnings.map((w, idx) => (
                    <li key={idx}>• {w.food}: {w.reason}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {validation.ai_recommendations && validation.ai_recommendations.length > 0 && (
              <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/30 dark:border-emerald-900/30">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-2">AI Recommendations:</p>
                <ul className="text-xs text-slate-500 space-y-1">
                  {validation.ai_recommendations.map((r, idx) => (
                    <li key={idx}>• {r.food}: {r.benefit}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Summary */}
      <div className="glass-panel p-6 rounded-3xl">
        <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Order Summary</h4>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">₹{subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600 dark:text-slate-400">Delivery Fee</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">₹{deliveryFee}</span>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-2 mt-2">
            <div className="flex justify-between">
              <span className="font-bold text-slate-800 dark:text-slate-100">Total</span>
              <span className="font-bold text-rose-600 dark:text-rose-400">₹{total}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Place Order Button */}
      <button
        onClick={handlePlaceOrder}
        disabled={placing || cart.length === 0}
        className="w-full py-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {placing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Placing Order...
          </>
        ) : (
          <>
            <ShoppingCart className="w-4 h-4" />
            Place Order
          </>
        )}
      </button>
    </div>
  );
};

export default Checkout;