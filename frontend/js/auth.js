// Login screen: log in, create account, log out, and switching between the two views.
import {
  loginBox, shop, userBar, userName, addBtn, cartBtn, cartSection, listEl, statusEl,
  usernameInput, passwordInput, loginMsg,
} from './dom.js';
import { API_BASE, login, register, logout, getUser, isAdmin } from './api.js';
import { loadProducts } from './products.js';
import { renderCart, clearCart } from './cart.js';

export function showLogin() {
  loginBox.classList.remove('hidden');
  shop.classList.add('hidden');
  userBar.classList.add('hidden');
}

export function showShop() {
  const user = getUser();
  loginBox.classList.add('hidden');
  shop.classList.remove('hidden');
  userBar.classList.remove('hidden');
  userName.textContent = user.username + ' (' + user.role + ')';

  // Admins manage products. Customers use the cart.
  addBtn.classList.toggle('hidden', !isAdmin());
  cartBtn.classList.toggle('hidden', isAdmin());

  renderCart();
  loadProducts();
}

// err.status exists only when the server answered. Otherwise it was not reachable.
function loginMessage(err) {
  return err.status ? err.message : 'Could not reach the backend at ' + API_BASE;
}

export async function handleLogin() {
  loginMsg.textContent = '';
  try {
    await login(usernameInput.value.trim(), passwordInput.value);
    passwordInput.value = '';
    showShop();
  } catch (err) {
    loginMsg.textContent = loginMessage(err);
  }
}

// "Create account" makes a normal customer (never an admin), then logs in.
export async function handleRegister() {
  loginMsg.textContent = '';
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  try {
    await register(username, password);
    await login(username, password);
    passwordInput.value = '';
    showShop();
  } catch (err) {
    loginMsg.textContent = loginMessage(err);
  }
}

export function handleLogout() {
  logout();
  clearCart(); // do not leave one person's cart for the next person
  cartSection.classList.add('hidden');
  listEl.innerHTML = '';
  statusEl.textContent = '';
  showLogin();
}
