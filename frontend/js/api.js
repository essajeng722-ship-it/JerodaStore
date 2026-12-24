// Talks to the Node.js backend.
// When you deploy the backend, change this to its public URL (e.g. https://my-app.up.railway.app/api).
export const API_BASE = 'https://jerodastore-production.up.railway.app/api';

// ----- login helpers (the token is remembered in the browser) -----
export function getToken() {
  return localStorage.getItem('token');
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch (e) {
    return null;
  }
}

export function isAdmin() {
  const user = getUser();
  return !!user && user.role === 'admin';
}

// Every protected request sends the token like this.
function authHeaders() {
  const token = getToken();
  return token ? { Authorization: 'Bearer ' + token } : {};
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// Turns a failed response into an Error. The backend sends { error: "message" }.
async function readError(res) {
  let message = 'Server error ' + res.status;
  try {
    const body = await res.json();
    if (body.error) message = body.error;
  } catch (e) {}
  const err = new Error(message);
  err.status = res.status;
  return err;
}

export async function login(username, password) {
  const res = await fetch(API_BASE + '/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw await readError(res);
  const data = await res.json();
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
}

export async function register(username, password) {
  const res = await fetch(API_BASE + '/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw await readError(res);
}

// The backend expects multipart: a JSON part named "product" + an optional file part named "image".
function buildProductFormData(product, imageFile) {
  const formData = new FormData();
  formData.append(
    'product',
    new Blob([JSON.stringify(product)], { type: 'application/json' }),
  );
  if (imageFile) formData.append('image', imageFile);
  return formData;
}

// ----- products -----
export async function getProducts() {
  const res = await fetch(API_BASE + '/product', { headers: authHeaders() });
  if (!res.ok) throw await readError(res);
  return res.json();
}

export async function searchProducts(keyword) {
  const res = await fetch(
    API_BASE + '/product/search?keyword=' + encodeURIComponent(keyword),
    { headers: authHeaders() },
  );
  if (!res.ok) throw await readError(res);
  return res.json();
}

// Admin only. No ID is sent: the database generates it.
export async function createProduct(product, imageFile) {
  const res = await fetch(API_BASE + '/product', {
    method: 'POST',
    headers: authHeaders(), // no Content-Type here: the browser sets it for FormData
    body: buildProductFormData(product, imageFile),
  });
  if (!res.ok) throw await readError(res);
  return res.json();
}

// Admin only. An image is sent only when the user selects a replacement.
export async function updateProduct(id, product, imageFile) {
  const res = await fetch(API_BASE + '/product/' + id, {
    method: 'PUT',
    headers: authHeaders(),
    body: buildProductFormData(product, imageFile),
  });
  if (!res.ok) throw await readError(res);
  return res.json();
}

// Admin only.
export async function deleteProduct(id) {
  const res = await fetch(API_BASE + '/product/' + id, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw await readError(res);
}

// ----- orders -----
// items = [{ id, quantity }]. The backend emails the order to the shop owner.
export async function placeOrder(items, delivery) {
  const res = await fetch(API_BASE + '/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ items, delivery }),
  });
  if (!res.ok) throw await readError(res);
  return res.json();
}
