async function loadProduct() {
  const status = document.getElementById('status');
  const container = document.getElementById('product');
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    status.textContent = 'Missing product id in the link.';
    status.classList.add('is-error');
    return;
  }

  try {
    const response = await fetch(`/products/${encodeURIComponent(id)}`);
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }

    const product = await response.json();
    document.title = `Wishmaster — ${product.title || 'Product'}`;
    container.innerHTML = renderProduct(product);
    status.hidden = true;
    container.hidden = false;
  } catch (error) {
    status.textContent = `Could not load product: ${error.message}`;
    status.classList.add('is-error');
  }
}

function renderProduct(product) {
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
    <div class="product-detail__media">
      ${badge}
      <img src="${imgUrl}" alt="${title}" />
    </div>
    <div class="product-detail__body">
      <p class="card__sku">${sku}</p>
      <h1 class="product-detail__title">${title}</h1>
      <p class="product-detail__desc">${description}</p>
      <div class="product-detail__meta">
        <span class="card__price">$${price}</span>
        <span class="card__qty">${quantity} in stock</span>
      </div>
      <p class="product-detail__id">ID: ${escapeHtml(product.id)}</p>
    </div>
  `;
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

loadProduct();
