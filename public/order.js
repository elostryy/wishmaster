const ORDER_STATUSES = ['CREATED', 'IN_PROGRESS', 'DELIVERED'];

let currentOrder = null;

function getOrderIdFromPath() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts[parts.length - 1] || '';
}

async function loadOrder() {
  const status = document.getElementById('status');
  const container = document.getElementById('order');
  const id = getOrderIdFromPath();

  if (!id || id === 'orders') {
    status.textContent = 'Missing order id in the URL.';
    status.classList.add('is-error');
    return;
  }

  try {
    const response = await fetch(`/orders/${encodeURIComponent(id)}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }

    currentOrder = await response.json();
    document.title = `Wishmaster — Order ${currentOrder.id || ''}`;
    container.innerHTML = renderOrder(currentOrder);
    bindStatusEditor(container);
    status.hidden = true;
    container.hidden = false;
  } catch (error) {
    status.textContent = `Could not load order: ${error.message}`;
    status.classList.add('is-error');
  }
}

function renderOrder(order) {
  const id = escapeHtml(order.id || '—');
  const deliveryLocation = escapeHtml(order.deliveryLocation || '—');
  const status = escapeHtml(order.status || '—');
  const price = Number(order.price || 0).toFixed(2);
  const userId = escapeHtml(order.userId || '—');
  const products = Array.isArray(order.products)
    ? order.products.map((product) => `<li>${escapeHtml(product)}</li>`).join('')
    : '<li>—</li>';

  return `
    <div class="order-detail__body">
      <div class="order-detail__status">
        <span
          id="order-status-label"
          class="orders-table__badge orders-table__badge--${status.toLowerCase()}"
        >${status}</span>
        <button
          type="button"
          id="order-status-edit-btn"
          class="order-detail__status-btn"
          title="Update order status"
          aria-label="Update order status"
        >
          ✎
        </button>
        <div id="order-status-editor" class="order-detail__status-editor" hidden>
          <select id="order-status-select" class="order-detail__status-select">
            ${ORDER_STATUSES.map(
              (item) =>
                `<option value="${item}"${item === status ? ' selected' : ''}>${item}</option>`,
            ).join('')}
          </select>
          <button type="button" id="order-status-save-btn" class="btn btn--primary">Save</button>
          <button type="button" id="order-status-cancel-btn" class="btn btn--ghost">Cancel</button>
        </div>
        <p id="order-status-error" class="form-error" hidden></p>
      </div>
      <h1 class="order-detail__title">Order ${id}</h1>
      <dl class="order-detail__facts">
        <div class="order-detail__fact">
          <dt>User ID</dt>
          <dd>${userId}</dd>
        </div>
        <div class="order-detail__fact">
          <dt>Delivery Location</dt>
          <dd>${deliveryLocation}</dd>
        </div>
        <div class="order-detail__fact">
          <dt>Price</dt>
          <dd>$${price}</dd>
        </div>
      </dl>
    </div>
    <div class="order-detail__products">
      <h2 class="order-detail__subtitle">Products</h2>
      <ul class="order-detail__list">${products}</ul>
    </div>
  `;
}

function bindStatusEditor(container) {
  const editBtn = container.querySelector('#order-status-edit-btn');
  const editor = container.querySelector('#order-status-editor');
  const select = container.querySelector('#order-status-select');
  const saveBtn = container.querySelector('#order-status-save-btn');
  const cancelBtn = container.querySelector('#order-status-cancel-btn');
  const error = container.querySelector('#order-status-error');
  const label = container.querySelector('#order-status-label');

  editBtn.addEventListener('click', () => {
    error.hidden = true;
    error.textContent = '';
    select.value = currentOrder?.status || 'CREATED';
    editor.hidden = false;
    editBtn.hidden = true;
  });

  cancelBtn.addEventListener('click', () => {
    error.hidden = true;
    error.textContent = '';
    editor.hidden = true;
    editBtn.hidden = false;
  });

  saveBtn.addEventListener('click', async () => {
    error.hidden = true;
    error.textContent = '';
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving…';

    try {
      const response = await fetch(
        `/orders/${encodeURIComponent(currentOrder.id)}/status`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ status: select.value }),
        },
      );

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

      currentOrder = await response.json();
      label.textContent = currentOrder.status;
      label.className = `orders-table__badge orders-table__badge--${String(
        currentOrder.status || '',
      ).toLowerCase()}`;
      editor.hidden = true;
      editBtn.hidden = false;
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save';
    }
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

loadOrder();
