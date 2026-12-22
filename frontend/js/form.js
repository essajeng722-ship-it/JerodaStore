import { form, saveBtn, editIdInput, formTitle, searchInput } from './dom.js';
import { validateProduct } from './validation.js';
import { createProduct, updateProduct } from './api.js';
import { showStatus, showErrors, clearErrors } from './UI.js';
import { loadProducts, imageVersions, isProductAvailable } from './products.js';

// Add / edit form: open, close, fill, submit.

function setFormMode(isEdit) {
  formTitle.textContent = isEdit ? 'Edit Product' : 'Add Product';
  saveBtn.innerHTML = isEdit
    ? '<i class="fa-solid fa-pen-to-square"></i> Update Product'
    : '<i class="fa-solid fa-floppy-disk"></i> Save product';
}

function resetForm() {
  form.reset();
  editIdInput.value = '';
  clearErrors();
}

export function openAddForm() {
  resetForm();
  setFormMode(false);
  form.classList.remove('hidden');
  document.getElementById('name').focus();
}

export function closeForm() {
  resetForm();
  setFormMode(false);
  form.classList.add('hidden');
}

// The backend may send "2024-05-01", "2024-05-01T00:00:00.000+00:00" or a timestamp.
// <input type="date"> only accepts YYYY-MM-DD.
function toDateInputValue(value) {
  if (!value) return '';
  if (typeof value === 'string') return value.slice(0, 10);
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

export function openEditForm(p) {
  resetForm();
  editIdInput.value = p.id;

  document.getElementById('name').value = p.name || '';
  document.getElementById('brand').value = p.brand || '';
  document.getElementById('description').value = p.description || '';
  document.getElementById('price').value = p.price ?? 0;
  document.getElementById('category').value = p.category || '';
  document.getElementById('stock').value = p.quantity ?? 0;
  document.getElementById('releasedate').value = toDateInputValue(
    p.releaseDate,
  );
  document.getElementById('available').checked = isProductAvailable(p);

  // Browsers do not allow pre-filling a file input. Leaving it empty keeps the current image.
  document.getElementById('image').value = '';

  setFormMode(true);
  form.classList.remove('hidden');
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function readFormValues() {
  return {
    name: document.getElementById('name').value.trim(),
    brand: document.getElementById('brand').value.trim(),
    description: document.getElementById('description').value.trim(),
    price: document.getElementById('price').value,
    category: document.getElementById('category').value.trim(),
    stock: document.getElementById('stock').value,
    releaseDate: document.getElementById('releasedate').value,
    available: document.getElementById('available').checked,
  };
}

export async function handleSubmit(event) {
  event.preventDefault();
  clearErrors();

  const data = readFormValues();
  const imageFile = document.getElementById('image').files[0] || null;

  const errors = validateProduct(data, imageFile);
  if (errors.length > 0) {
    showErrors(errors);
    return;
  }

  // Field names match the backend Product class (stock -> quantity, no id).
  const product = {
    name: data.name,
    brand: data.brand,
    description: data.description,
    price: Number(data.price),
    category: data.category,
    quantity: Number(data.stock),
    releaseDate: data.releaseDate || null,
    available: data.available,
  };

  const id = editIdInput.value;

  saveBtn.disabled = true;
  try {
    if (id) {
      await updateProduct(id, product, imageFile);
      if (imageFile) imageVersions[id] = Date.now();
      showStatus('Product updated successfully!', false);
    } else {
      await createProduct(product, imageFile);
      showStatus('Product saved.', false);
    }
    closeForm();
    await loadProducts(searchInput.value.trim());
  } catch (err) {
    showErrors([
      'Could not save the product. Is the backend running? (' +
        err.message +
        ')',
    ]);
  } finally {
    saveBtn.disabled = false;
  }
}
