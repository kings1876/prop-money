import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CartItem } from '../types';
import { DirectOrderForm } from '../components/DirectOrderForm';
import { Check, ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';

interface CheckoutPageProps {
  items: CartItem[];
  onOrderSuccess: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ items, onOrderSuccess }) => {
  const [searchParams] = useSearchParams();
  const returnStatus = searchParams.get('status');
  // Items of the order just placed: the cart is cleared, but the payment screen must stay up.
  const [placedItems, setPlacedItems] = useState<CartItem[] | null>(null);

  // Clear the cart once Stripe redirects back after a successful card payment.
  useEffect(() => {
    if (returnStatus === 'success') onOrderSuccess();
  }, [returnStatus]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (returnStatus === 'success') {
    return (
      <div className="py-16 px-4 bg-[#0B132B] min-h-screen text-slate-200">
        <div className="bg-[#0E162F] border border-slate-800 rounded-2xl p-8 sm:p-12 text-center space-y-6 max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8" />
          </div>
          <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Payment Successful</span>
          <h1 className="font-display text-3xl font-extrabold text-white">Thank you for your order</h1>
          <p className="text-sm text-slate-300">Your payment went through. A receipt is on its way to your email, and we will send tracking details once your order ships.</p>
          <Link to="/shop" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs">
            Continue Browsing Shop <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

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
        {returnStatus === 'cancelled' && (
          <p className="rounded-xl border border-amber-500/30 bg-amber-950/40 p-3 text-xs text-amber-200">Card payment was cancelled. Your order bag is still saved, so you can try again.</p>
        )}
        <h1 className="font-display text-3xl font-extrabold text-white">Checkout</h1>
        <DirectOrderForm
          items={orderItems}
          allowCard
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
