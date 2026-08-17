const modal = document.getElementById('product-modal');
const form = document.getElementById('product-form');
const formError = document.getElementById('form-error');
const addProductBtn = document.getElementById('add-product-btn');
const okBtn = document.getElementById('product-ok-btn');

async function loadProducts() {
  const status = document.getElementById('status');
  const grid = document.getElementById('grid');

  status.hidden = false;
  status.textContent = 'Loading products…';
  status.classList.remove('is-error');

  try {
    const response = await fetch('/products');
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }

    const products = await response.json();

    if (!Array.isArray(products) || products.length === 0) {
      grid.hidden = true;
      grid.innerHTML = '';
      status.textContent = 'No products on the shelf yet.';
      return;
    }

    grid.innerHTML = products.map(renderCard).join('');
    status.hidden = true;
    grid.hidden = false;
  } catch (error) {
    grid.hidden = true;
    status.textContent = `Could not load products: ${error.message}`;
    status.classList.add('is-error');
  }
}

function renderCard(product) {
  const id = encodeURIComponent(product.id || '');
  const href = `/product.html?id=${id}`;
  const title = escapeHtml(product.title || 'Untitled');
  const sku = escapeHtml(product.sku || '—');
  const description = escapeHtml(product.description || '');
  const imgUrl = escapeAttr(product.imgUrl || '');
  const price = Number(product.price || 0).toFixed(2);
  const quantity = Number(product.quantity || 0);
  const badge = product.preOrder
    ? '<span class="card__badge">Pre-order</span>'
    : '';

  return `
    <a class="card" href="${href}">
      <div class="card__media">
        ${badge}
        <img src="${imgUrl}" alt="${title}" loading="lazy" />
      </div>
      <div class="card__body">
        <p class="card__sku">${sku}</p>
        <h2 class="card__title">${title}</h2>
        <p class="card__desc">${description}</p>
        <div class="card__meta">
          <span class="card__price">$${price}</span>
          <span class="card__qty">${quantity} in stock</span>
        </div>
      </div>
    </a>
  `;
}

function openModal() {
  form.reset();
  form.quantity.value = '1';
  form.price.value = '9.99';
  formError.hidden = true;
  formError.textContent = '';
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  form.sku.focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = '';
  okBtn.disabled = false;
  okBtn.textContent = 'OK';
}

function getFormPayload() {
  const data = new FormData(form);
  return {
    sku: String(data.get('sku') || '').trim(),
    title: String(data.get('title') || '').trim(),
    quantity: Number(data.get('quantity')),
    price: Number(data.get('price')),
    imgUrl: String(data.get('imgUrl') || '').trim(),
    description: String(data.get('description') || '').trim(),
    preOrder: data.get('preOrder') === 'on',
  };
}

async function submitProduct(event) {
  event.preventDefault();
  formError.hidden = true;
  formError.textContent = '';

  const payload = getFormPayload();
  okBtn.disabled = true;
  okBtn.textContent = 'Saving…';

  try {
    const response = await fetch('/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const errorBody = await response.json();
        if (errorBody?.message) {
          message = Array.isArray(errorBody.message)
            ? errorBody.message.join(', ')
            : String(errorBody.message);
        }
      } catch {
        // keep default message
      }
      throw new Error(message);
    }

    closeModal();
    await loadProducts();
  } catch (error) {
    formError.textContent = error.message;
    formError.hidden = false;
    okBtn.disabled = false;
    okBtn.textContent = 'OK';
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/'/g, '&#39;');
}

addProductBtn.addEventListener('click', openModal);
form.addEventListener('submit', submitProduct);
modal.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', closeModal);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modal.hidden) {
    closeModal();
  }
});

loadProducts();
