// Simple validation. Returns a list of { field, message } (empty list = valid).
// `field` is the id of the input that failed, so the form can mark it .invalid.
export function validateProduct(data, imageFile) {
  const errors = [];
  const add = (field, message) => errors.push({ field, message });

  if (!data.name) add('name', 'Product name is required.');
  else if (data.name.length > 255)
    add('name', 'Product name must be 255 characters or less.');

  if (!data.brand) add('brand', 'Brand is required.');
  else if (data.brand.length > 255)
    add('brand', 'Brand must be 255 characters or less.');

  if (data.description.length > 255)
    add('description', 'Description must be 255 characters or less.');

  if (data.price === '' || isNaN(Number(data.price)) || Number(data.price) < 0) {
    add('price', 'Price must be a number of 0 or more.');
  }

  if (!data.category) add('category', 'Category is required.');

  const stock = Number(data.stock);
  if (data.stock === '' || !Number.isInteger(stock) || stock < 0) {
    add('stock', 'Stock quantity must be a whole number of 0 or more.');
  }

  if (imageFile) {
    if (!imageFile.type.startsWith('image/')) add('image', 'The file must be an image.');
    else if (imageFile.size > 10 * 1024 * 1024)
      add('image', 'The image must be smaller than 10MB.');
  }

  return errors;
}
