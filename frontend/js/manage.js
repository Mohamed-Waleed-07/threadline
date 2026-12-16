const MANAGE_API = 'http://localhost:3000/api/products';

const manageForm = document.getElementById('manage-form');
const formHeading = document.getElementById('form-heading');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const statusEl = document.getElementById('manage-status');
const tableBody = document.getElementById('manage-table-body');

const idInput = document.getElementById('prod-id');
const nameInput = document.getElementById('prod-name');
const categoryInput = document.getElementById('prod-category');
const priceInput = document.getElementById('prod-price');
const sizesInput = document.getElementById('prod-sizes');
const colorsInput = document.getElementById('prod-colors');
const imageInput = document.getElementById('prod-image');
const stockInput = document.getElementById('prod-stock');
const descriptionInput = document.getElementById('prod-description');

let editingProductId = null;
let allProducts = [];

const showStatus = (msg) => {
  if (statusEl) statusEl.textContent = msg;
};

const resetFormMode = () => {
  editingProductId = null;
  manageForm.reset();
  idInput.disabled = false;
  formHeading.textContent = 'Add New Product';
  submitBtn.textContent = 'Add Product';
  cancelEditBtn.hidden = true;
};

const renderManageTable = (products) => {
  tableBody.innerHTML = '';
  products.forEach((p) => {
    const tr = document.createElement('tr');
    tr.style.borderBottom = '1px solid var(--line)';
    tr.innerHTML = `
      <td style="padding: 12px;"><img src="${p.image}" alt="${p.name}" width="48" height="58" style="object-fit: cover;"></td>
      <td style="padding: 12px;"><code>${p.id}</code></td>
      <td style="padding: 12px;">${p.name}</td>
      <td style="padding: 12px;">${p.category}</td>
      <td style="padding: 12px;">EGP ${Number(p.price).toLocaleString('en-US')}</td>
      <td style="padding: 12px;">${p.stock ?? 0}</td>
      <td style="padding: 12px; display: flex; gap: 8px;">
        <button type="button" class="btn btn--light edit-btn" data-id="${p.id}">Edit</button>
        <button type="button" class="btn btn--dark delete-btn" data-id="${p.id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
};

const fetchManageProducts = async () => {
  try {
    const res = await fetch(MANAGE_API);
    if (!res.ok) throw new Error('Failed to fetch products');
    allProducts = await res.json();
    renderManageTable(allProducts);
  } catch (err) {
    console.error(err);
    showStatus('Error loading products from server.');
  }
};

manageForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    id: idInput.value.trim(),
    name: nameInput.value.trim(),
    category: categoryInput.value,
    price: Number(priceInput.value),
    sizes: sizesInput.value.split(',').map((s) => s.trim()).filter(Boolean),
    colors: colorsInput.value.split(',').map((c) => c.trim()).filter(Boolean),
    image: imageInput.value.trim(),
    stock: Number(stockInput.value) || 0,
    description: descriptionInput.value.trim()
  };

  try {
    const isEditing = Boolean(editingProductId);
    const url = isEditing ? `${MANAGE_API}/${encodeURIComponent(editingProductId)}` : MANAGE_API;
    const method = isEditing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.errors ? data.errors.join(', ') : data.message || 'Request failed');
    }

    showStatus(isEditing ? `Updated "${payload.name}"!` : `Added "${payload.name}"!`);
    resetFormMode();
    await fetchManageProducts();
  } catch (err) {
    console.error(err);
    showStatus(`Error: ${err.message}`);
  }
});

tableBody.addEventListener('click', async (e) => {
  const editBtn = e.target.closest('.edit-btn');
  if (editBtn) {
    const product = allProducts.find((p) => p.id === editBtn.dataset.id);
    if (!product) return;

    editingProductId = product.id;
    idInput.value = product.id;
    idInput.disabled = true;
    nameInput.value = product.name;
    categoryInput.value = product.category;
    priceInput.value = product.price;
    sizesInput.value = (product.sizes || []).join(', ');
    colorsInput.value = (product.colors || []).join(', ');
    imageInput.value = product.image;
    stockInput.value = product.stock ?? 0;
    descriptionInput.value = product.description;

    formHeading.textContent = `Edit Product: ${product.name}`;
    submitBtn.textContent = 'Save Changes';
    cancelEditBtn.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const deleteBtn = e.target.closest('.delete-btn');
  if (deleteBtn) {
    const targetId = deleteBtn.dataset.id;
    if (!confirm(`Delete product "${targetId}"?`)) return;

    try {
      const res = await fetch(`${MANAGE_API}/${encodeURIComponent(targetId)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Delete failed');

      showStatus(`Deleted "${targetId}".`);
      if (editingProductId === targetId) resetFormMode();
      await fetchManageProducts();
    } catch (err) {
      console.error(err);
      showStatus(`Error: ${err.message}`);
    }
  }
});

cancelEditBtn.addEventListener('click', () => {
  resetFormMode();
  showStatus('');
});

fetchManageProducts();