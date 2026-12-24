// Product list: load, search, render. Admins see Edit/Delete, customers see "Add to cart".
import { listEl, countEl, editIdInput, searchInput } from './dom.js';
import { API_BASE, getProducts, searchProducts, deleteProduct, isAdmin, logout } from './api.js';
import { showStatus } from './UI.js';
import { openEditForm, closeForm } from './form.js';
import { addToCart } from './cart.js';
import { showLogin } from './auth.js';

// Remembers when a product's image was replaced so the browser refetches it.
export const imageVersions = {};

// The backend may name the flag differently (available / isAvailable / productAvailable)
// or send it as a string. If it is missing entirely, fall back to the stock quantity.
export function isProductAvailable(p) {
  //No stock always means unavailable even if the checkbox is ticked
  if (!(Number(p.quantity) > 0)) return false;
  const raw = p.available ?? p.isAvailable ?? p.productAvailable;
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'string') return raw.toLowerCase() === 'true';
  if (typeof raw === 'number') return raw !== 0;
  return true;
}

export async function loadProducts(keyword) {
  try {
    const products = keyword
      ? await searchProducts(keyword)
      : await getProducts();
    renderProducts(products);
  } catch (err) {
    if (err.status === 401) {
      // The login token is missing or expired: go back to the login box.
      logout();
      showLogin();
      return;
    }
    showStatus(
      'Could not load products. Is the backend running at ' + API_BASE + '?',
      true,
    );
  }
}

// ----- buttons on each card -----
function createEditButton(p) {
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'edit-btn';
  edit.title = 'Edit product';
  edit.setAttribute('aria-label', 'Edit ' + p.name);

  const editIcon = document.createElement('i');
  editIcon.className = 'fa-solid fa-pen-to-square';

  edit.appendChild(editIcon);
  edit.append('Edit');

  edit.addEventListener('click', () => {
    openEditForm(p);
  });
  return edit;
}

function createDeleteButton(p) {
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'delete-btn';
  const icon = document.createElement('i');
  icon.className = 'fa-solid fa-trash';
  del.append(icon, 'Delete');
  del.addEventListener('click', async () => {
    if (!confirm('Delete ' + p.name + '?')) return;
    try {
      await deleteProduct(p.id);
      if (editIdInput.value === String(p.id)) closeForm();
      showStatus('Product deleted.', false);
      loadProducts(searchInput.value.trim());
    } catch (err) {
      showStatus('Could not delete: ' + err.message, true);
    }
  });
  return del;
}

function createCartButton(p) {
  const cartButton = document.createElement('button');
  cartButton.type = 'button';
  cartButton.className = 'cart-btn';
  const icon = document.createElement('i');
  icon.className = 'fa-solid fa-cart-plus';
  cartButton.append(icon, 'Add to cart');

  // Cannot buy something that is unavailable or sold out
  if (!isProductAvailable(p) || Number(p.quantity) < 1) cartButton.disabled = true;

  cartButton.addEventListener('click', () => addToCart(p));
  return cartButton;
}

function renderProducts(products) {
  listEl.innerHTML = '';
  countEl.textContent =
    products.length + (products.length === 1 ? ' product' : ' products');
  if (products.length === 0) {
    listEl.textContent = 'No products found.';
    return;
  }

  products.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'product-card';

    if (p.imageName) {
      const img = document.createElement('img');
      const version = imageVersions[p.id] ? '?v=' + imageVersions[p.id] : '';
      img.src = API_BASE + '/product/' + p.id + '/image' + version;
      img.alt = p.name;
      img.addEventListener('error', () => img.remove());
      card.appendChild(img);
    }

    const badge = document.createElement('span');
    badge.className = isProductAvailable(p) ? 'badge' : 'badge out';
    badge.textContent = isProductAvailable(p) ? 'In stock' : 'Unavailable';

    const title = document.createElement('h3');
    title.textContent = p.name;
    const meta = document.createElement('p');
    meta.textContent = p.brand + ' · ' + p.category;
    const desc = document.createElement('p');
    desc.textContent = p.description || '';
    const price = document.createElement('p');
    price.className = 'price';
    price.textContent = 'GMD ' + Number(p.price).toFixed(2);
    const stock = document.createElement('p');
    stock.className = 'stock';
    stock.textContent = p.quantity + ' in stock';

    const actions = document.createElement('div');
    actions.className = 'card-actions';
    if (isAdmin()) {
      actions.append(createEditButton(p), createDeleteButton(p));
    } else {
      actions.append(createCartButton(p));
    }
    card.append(badge, title, meta, desc, price, stock, actions);
    listEl.appendChild(card);
  });
}
