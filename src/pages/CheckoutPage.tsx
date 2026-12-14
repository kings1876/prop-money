import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CartItem } from '../types';
import { DirectOrderForm } from '../components/DirectOrderForm';
import { ArrowLeft, ShoppingBag } from 'lucide-react';

interface CheckoutPageProps {
  items: CartItem[];
  onOrderSuccess: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ items, onOrderSuccess }) => {
  // Items of the order just placed: the cart is cleared, but the payment screen must stay up.
  const [placedItems, setPlacedItems] = useState<CartItem[] | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const orderItems = placedItems ?? items;

  if (orderItems.length === 0) {
    return (
      <div className="py-20 px-4 text-center bg-[#0B132B] min-h-screen text-slate-200">
        <div className="max-w-md mx-auto space-y-4">
          <ShoppingBag className="w-12 h-12 text-slate-500 mx-auto" />
          <h1 className="font-display font-bold text-2xl text-white">Your Order Bag is Empty</h1>
          <p className="text-xs text-slate-400">Please add prop money stacks to your bag before proceeding to checkout.</p>
          <Link to="/shop" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 bg-[#0B132B] min-h-screen text-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <nav className="flex items-center gap-2 text-xs text-slate-400">
          <Link to="/" className="hover:text-amber-400 transition-colors">Home</Link>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <Link to="/shop" className="hover:text-amber-400 transition-colors">Shop</Link>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <span className="text-slate-200 font-medium">Checkout</span>
        </nav>
        <h1 className="font-display text-3xl font-extrabold text-white">Checkout</h1>
        <DirectOrderForm
          items={orderItems}
          heading="Delivery & Payment"
          onPlaced={() => {
            setPlacedItems(items);
            onOrderSuccess();
          }}
        />
      </div>
    </div>
  );
};
