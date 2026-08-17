const orderModal = document.getElementById('order-modal');
const orderForm = document.getElementById('order-form');
const orderFormError = document.getElementById('order-form-error');
const addOrderBtn = document.getElementById('add-order-btn');
const orderOkBtn = document.getElementById('order-ok-btn');
const orderUserSelect = document.getElementById('order-user-select');
const orderProductsSelect = document.getElementById('order-products-select');

let usersCache = [];
let productsCache = [];

async function loadOrders() {
  const status = document.getElementById('status');
  const tableWrap = document.getElementById('table-wrap');
  const tbody = document.getElementById('orders-body');

  status.hidden = false;
  status.textContent = 'Loading orders…';
  status.classList.remove('is-error');

  try {
    const response = await fetch('/orders', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }

    const orders = await response.json();

    if (!Array.isArray(orders) || orders.length === 0) {
      tableWrap.hidden = true;
      tbody.innerHTML = '';
      status.textContent = 'No orders found.';
      return;
    }

    tbody.innerHTML = orders.map(renderRow).join('');
    bindRowNavigation(tbody);
    status.hidden = true;
    tableWrap.hidden = false;
  } catch (error) {
    tableWrap.hidden = true;
    status.textContent = `Could not load orders: ${error.message}`;
    status.classList.add('is-error');
  }
}

async function loadOrderFormOptions() {
  const [usersResponse, productsResponse] = await Promise.all([
    fetch('/users', { headers: { Accept: 'application/json' } }),
    fetch('/products', { headers: { Accept: 'application/json' } }),
  ]);

  if (!usersResponse.ok || !productsResponse.ok) {
    throw new Error('Could not load users or products for the order form');
  }

  usersCache = await usersResponse.json();
  productsCache = await productsResponse.json();

  const buyerLikeUsers = usersCache.filter((user) => user.type !== 'admin');

  orderUserSelect.innerHTML = buyerLikeUsers
    .map(
      (user) =>
        `<option value="${escapeAttr(user.id)}">${escapeHtml(user.username)} (${escapeHtml(user.type)})</option>`,
    )
    .join('');

  orderProductsSelect.innerHTML = productsCache
    .map(
      (product) =>
        `<option value="${escapeAttr(product.sku)}">${escapeHtml(product.title)} (${escapeHtml(product.sku)})</option>`,
    )
    .join('');
}

function renderRow(order) {
  const id = escapeHtml(order.id || '—');
  const rawId = escapeAttr(order.id || '');
  const userId = escapeHtml(order.userId || '—');
  const deliveryLocation = escapeHtml(order.deliveryLocation || '—');
  const price = Number(order.price || 0).toFixed(2);
  const products = Array.isArray(order.products) ? order.products.map(escapeHtml).join(', ') : '—';
  const status = escapeHtml(order.status || 'CREATED');

  return `
    <tr class="orders-table__row" data-order-id="${rawId}" role="link" tabindex="0">
      <td class="orders-table__id">${id}</td>
      <td class="orders-table__user">${userId}</td>
      <td class="orders-table__products">${products}</td>
      <td>${deliveryLocation}</td>
      <td>$${price}</td>
      <td>
        <span class="orders-table__badge orders-table__badge--${status.toLowerCase()}">${status}</span>
      </td>
    </tr>
  `;
}

function bindRowNavigation(tbody) {
  if (tbody.dataset.rowBound === 'true') {
    return;
  }
  tbody.dataset.rowBound = 'true';

  const goToOrder = (row) => {
    const orderId = row.dataset.orderId;
    if (!orderId) {
      return;
    }
    window.location.href = `/orders/${encodeURIComponent(orderId)}`;
  };

  tbody.addEventListener('click', (event) => {
    const row = event.target.closest('tr[data-order-id]');
    if (row) {
      goToOrder(row);
    }
  });

  tbody.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    const row = event.target.closest('tr[data-order-id]');
    if (row) {
      event.preventDefault();
      goToOrder(row);
    }
  });
}

function openOrderModal() {
  orderForm.reset();
  orderForm.price.value = '0';
  orderFormError.hidden = true;
  orderFormError.textContent = '';
  orderModal.hidden = false;
  document.body.style.overflow = 'hidden';
  orderForm.deliveryLocation.focus();
}

function closeOrderModal() {
  orderModal.hidden = true;
  document.body.style.overflow = '';
  orderOkBtn.disabled = false;
  orderOkBtn.textContent = 'OK';
}

function getOrderPayload() {
  const data = new FormData(orderForm);
  return {
    userId: String(data.get('userId') || '').trim(),
    deliveryLocation: String(data.get('deliveryLocation') || '').trim(),
    products: data.getAll('products').map((item) => String(item).trim()).filter(Boolean),
    price: Number(data.get('price') || 0),
  };
}

async function submitOrder(event) {
  event.preventDefault();
  orderFormError.hidden = true;
  orderFormError.textContent = '';

  const payload = getOrderPayload();
  const selectedUser = usersCache.find((user) => user.id === payload.userId);

  if (!selectedUser) {
    orderFormError.textContent = 'Please choose an existing user.';
    orderFormError.hidden = false;
    return;
  }

  orderOkBtn.disabled = true;
  orderOkBtn.textContent = 'Saving…';

  try {
    const loginResponse = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        username: selectedUser.username,
        type: selectedUser.type,
      }),
    });

    if (!loginResponse.ok) {
      throw new Error(`Could not authorize selected user (${loginResponse.status})`);
    }

    const loginData = await loginResponse.json();
    const response = await fetch('/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${loginData.accessToken}`,
      },
      body: JSON.stringify({
        deliveryLocation: payload.deliveryLocation,
        products: payload.products,
        price: payload.price,
      }),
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

    closeOrderModal();
    await loadOrders();
  } catch (error) {
    orderFormError.textContent = error.message;
    orderFormError.hidden = false;
    orderOkBtn.disabled = false;
    orderOkBtn.textContent = 'OK';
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

addOrderBtn.addEventListener('click', async () => {
  try {
    if (!usersCache.length || !productsCache.length) {
      await loadOrderFormOptions();
    }
    openOrderModal();
  } catch (error) {
    alert(`Could not open order form: ${error.message}`);
  }
});
orderForm.addEventListener('submit', submitOrder);
orderModal.querySelectorAll('[data-close-order-modal]').forEach((el) => {
  el.addEventListener('click', closeOrderModal);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !orderModal.hidden) {
    closeOrderModal();
  }
});

loadOrders();
