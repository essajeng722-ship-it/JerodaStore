// References to the elements the other files work with.
export const form = document.getElementById('add-product-form');
export const addBtn = document.getElementById('add-item-btn');
export const cancelBtn = document.getElementById('cancel-form');
export const saveBtn = document.getElementById('save-btn');
export const messages = document.getElementById('messages');
export const statusEl = document.getElementById('status');
export const countEl = document.getElementById('product-count');
export const listEl = document.getElementById('product-list');
export const searchInput = document.getElementById('search-input');
export const searchBtn = document.getElementById('search-btn');
export const editIdInput = document.getElementById('edit-id');
export const formTitle = document.getElementById('formTitle');
export const stock= document.getElementById('stock');
export const available = document.getElementById('available');
// Login
export const loginBox = document.getElementById('login-box');
export const usernameInput = document.getElementById('login-username');
export const passwordInput = document.getElementById('login-password');
export const loginBtn = document.getElementById('login-btn');
export const registerBtn = document.getElementById('register-btn');
export const loginMsg = document.getElementById('login-msg');

// Shop (everything shown after login) and the bar in the header
export const shop = document.getElementById('shop');
export const userBar = document.getElementById('user-bar');
export const userName = document.getElementById('user-name');
export const logoutBtn = document.getElementById('logout-btn');
export const cartBtn = document.getElementById('cart-btn');
export const cartCount = document.getElementById('cart-count');

// Cart
export const cartSection = document.getElementById('cart');
export const cartItems = document.getElementById('cart-items');
export const cartTotal = document.getElementById('cart-total');
export const deliveryInput = document.getElementById('delivery');
export const orderBtn = document.getElementById('order-btn');
export const closeCartBtn = document.getElementById('close-cart');
export const cartMsg = document.getElementById('cart-msg');

// Form inputs by id, in the order they appear on the page.
export const FIELD_IDS = [
  'name',
  'brand',
  'description',
  'price',
  'category',
  'stock',
  'releasedate',
  'image',
];
