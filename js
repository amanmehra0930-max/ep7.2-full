import React from 'react';
import { createRoot } from 'react-dom/client';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { Provider, useSelector, useDispatch } from 'react-redux';

const initialState = { items: [], totalQuantity: 0, totalPrice: 0 };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const item = action.payload;
      const existing = state.items.find(i => i.id === item.id);
      if (existing) existing.quantity += 1;
      else state.items.push({ ...item, quantity: 1 });
      state.totalQuantity += 1;
      state.totalPrice += item.price;
    },
    removeItem: (state, action) => {
      const id = action.payload;
      const existing = state.items.find(i => i.id === id);
      if (existing) {
        state.totalQuantity -= existing.quantity;
        state.totalPrice -= existing.price * existing.quantity;
        state.items = state.items.filter(i => i.id !== id);
      }
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find(i => i.id === id);
      if (item) {
        state.totalQuantity += quantity - item.quantity;
        state.totalPrice += (quantity - item.quantity) * item.price;
        item.quantity = quantity;
      }
    },
    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalPrice = 0;
    },
  },
});

const { addItem, removeItem, updateQuantity, clearCart } = cartSlice.actions;

const store = configureStore({ reducer: { cart: cartSlice.reducer } });

const products = [
  { id: 1, name: 'Laptop', price: 50000 },
  { id: 2, name: 'Headphones', price: 2000 },
  { id: 3, name: 'Keyboard', price: 1500 },
];

const ProductList = () => {
  const dispatch = useDispatch();
  return (
    <div>
      <h2>Products</h2>
      {products.map(p => (
        <div key={p.id} style={{ marginBottom: '10px' }}>
          <span>{p.name} - ₹{p.price}</span>
          <button style={{ marginLeft: '10px' }} onClick={() => dispatch(addItem(p))}>
            Add to Cart
          </button>
        </div>
      ))}
    </div>
  );
};

const Cart = () => {
  const { items, totalQuantity, totalPrice } = useSelector(state => state.cart);
  const dispatch = useDispatch();

  return (
    <div>
      <h2>Shopping Cart</h2>
      {items.length === 0 ? (
        <p>Cart is empty</p>
      ) : (
        <div>
          {items.map(item => (
            <div key={item.id} style={{ marginBottom: '10px' }}>
              <span>{item.name} - ₹{item.price} x </span>
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) =>
                  dispatch(updateQuantity({ id: item.id, quantity: Number(e.target.value) }))
                }
                style={{ width: '50px', marginRight: '10px' }}
              />
              <button onClick={() => dispatch(removeItem(item.id))}>Remove</button>
            </div>
          ))}
          <hr />
          <p>Total Items: {totalQuantity}</p>
          <p>Total Price: ₹{totalPrice}</p>
          <button onClick={() => dispatch(clearCart())}>Clear Cart</button>
        </div>
      )}
    </div>
  );
};

const App = () => (
  <div style={{ display: 'flex', justifyContent: 'space-around', padding: '20px' }}>
    <ProductList />
    <Cart />
  </div>
);

const root = createRoot(document.getElementById('root'));
root.render(
  <Provider store={store}>
    <App />
  </Provider>
);
