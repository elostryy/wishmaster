function getUserIdFromPath() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts[parts.length - 1] || '';
}

async function loadUser() {
  const status = document.getElementById('status');
  const container = document.getElementById('user');
  const id = getUserIdFromPath();

  if (!id || id === 'users') {
    status.textContent = 'Missing user id in the URL.';
    status.classList.add('is-error');
    return;
  }

  try {
    const response = await fetch(`/users/${encodeURIComponent(id)}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }

    const user = await response.json();
    document.title = `Wishmaster — ${user.username || 'User'}`;
    container.innerHTML = renderUser(user);
    status.hidden = true;
    container.hidden = false;
  } catch (error) {
    status.textContent = `Could not load user: ${error.message}`;
    status.classList.add('is-error');
  }
}

function renderUser(user) {
  const username = escapeHtml(user.username || '—');
  const type = escapeHtml(user.type || '—');
  const id = escapeHtml(user.id || '—');
  const imgUrl = escapeAttr(user.imgUrl || '');
  const moneySpent = Number(user.moneySpent || 0).toFixed(2);

  return `
    <div class="user-detail__avatar-wrap">
      <img class="user-detail__avatar" src="${imgUrl}" alt="${username}" />
    </div>
    <div class="user-detail__body">
      <span class="users-table__badge users-table__badge--${type.toLowerCase()}">${type}</span>
      <h1 class="user-detail__name">${username}</h1>
      <dl class="user-detail__facts">
        <div class="user-detail__fact">
          <dt>Money spent</dt>
          <dd>$${moneySpent}</dd>
        </div>
        <div class="user-detail__fact">
          <dt>User ID</dt>
          <dd>${id}</dd>
        </div>
      </dl>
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

loadUser();
