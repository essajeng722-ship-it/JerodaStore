// Entry point: connects the buttons and starts the page.
import {
  addBtn,
  cancelBtn,
  form,
  searchBtn,
  searchInput,
  loginBtn,
  registerBtn,
  passwordInput,
  logoutBtn,
  cartBtn,
  cartSection,
  closeCartBtn,
  orderBtn,
} from './dom.js';
import { getToken, getUser } from './api.js';
import { enableLiveInvalidReset } from './UI.js';
import { openAddForm, closeForm, handleSubmit } from './form.js';
import { loadProducts } from './products.js';
import { submitOrder } from './cart.js';
import {
  showLogin,
  showShop,
  handleLogin,
  handleRegister,
  handleLogout,
} from './auth.js';

// products
addBtn.addEventListener('click', openAddForm);
cancelBtn.addEventListener('click', closeForm);
form.addEventListener('submit', handleSubmit);

searchBtn.addEventListener('click', () =>
  loadProducts(searchInput.value.trim()),
);

// searchInput.addEventListener('keydown', (e) => {
//   if (e.key === 'Enter') loadProducts(searchInput.value.trim());
//   if (e.key === 'Escape') {
//     searchInput.value = '';
//     loadProducts();
//   }
// });
// Search while typing. We wait 300 ms after the last key so the server
// is not called on every single letter. An empty box loads all products.
let searchTimer;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadProducts(searchInput.value.trim()), 300);
});
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    searchInput.value = '';
    loadProducts();
  }
});

// login
loginBtn.addEventListener('click', handleLogin);
registerBtn.addEventListener('click', handleRegister);
passwordInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleLogin();
});
logoutBtn.addEventListener('click', handleLogout);

// cart
cartBtn.addEventListener('click', () => cartSection.classList.toggle('hidden'));
closeCartBtn.addEventListener('click', () =>
  cartSection.classList.add('hidden'),
);
orderBtn.addEventListener('click', submitOrder);

enableLiveInvalidReset();

// If the person is already logged in, show the shop. Otherwise show the login box.
if (getToken() && getUser()) showShop();
else showLogin();
