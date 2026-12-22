// Shopping cart. It is kept in the browser (localStorage) until the order is placed.
import {
  cartCount, cartItems, cartTotal, cartSection, cartMsg, deliveryInput, orderBtn,
} from './dom.js';
import { placeOrder } from './api.js';
import { showStatus } from './UI.js';

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem('cart')) || [];
  } catch (e) {
    return [];
  }
}

let cart = loadCart(); // [{ id, name, price, quantity }]

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

export function addToCart(product) {
  const item = cart.find((i) => i.id === product.id);

  if (item) {
    if (item.quantity >= Number(product.quantity)) {
      showStatus('Only ' + product.quantity + ' of ' + product.name + ' in stock.', true);
      return;
    }
    item.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1,
    });
  }

  showStatus(product.name + ' added to cart.', false);
  saveCart();
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
}

export function clearCart() {
  cart = [];
  saveCart();
}

export function renderCart() {
  cartItems.innerHTML = '';
  let total = 0;
  let count = 0;

  cart.forEach((item) => {
    const lineTotal = item.price * item.quantity;
    total += lineTotal;
    count += item.quantity;

    const li = document.createElement('li');
    const text = document.createElement('span');
    text.textContent = item.quantity + ' x ' + item.name + ' - GMD ' + lineTotal.toFixed(2);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-btn';
    remove.textContent = 'Remove';
    remove.addEventListener('click', () => removeFromCart(item.id));

    li.append(text, remove);
    cartItems.appendChild(li);
  });

  cartCount.textContent = count;
  cartTotal.textContent = cart.length ? 'Total: GMD ' + total.toFixed(2) : 'Your cart is empty.';
  orderBtn.disabled = cart.length === 0;
}

// Sends the cart to the backend, which emails the order to the shop owner.
export async function submitOrder() {
  cartMsg.textContent = '';
  const delivery = deliveryInput.value.trim();
  if (!delivery) {
    cartMsg.textContent = 'Please enter your delivery details.';
    return;
  }

  orderBtn.disabled = true;
  try {
    const items = cart.map((i) => ({ id: i.id, quantity: i.quantity }));
    await placeOrder(items, delivery);
    clearCart();
    deliveryInput.value = '';
    cartSection.classList.add('hidden');
    showStatus('Order sent! The shop will contact you soon.', false);
  } catch (err) {
    cartMsg.textContent = err.message;
  } finally {
    orderBtn.disabled = cart.length === 0;
  }
}
