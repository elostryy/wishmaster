const userModal = document.getElementById('user-modal');
const userForm = document.getElementById('user-form');
const userFormError = document.getElementById('user-form-error');
const addUserBtn = document.getElementById('add-user-btn');
const userOkBtn = document.getElementById('user-ok-btn');

async function loadUsers() {
  const status = document.getElementById('status');
  const tableWrap = document.getElementById('table-wrap');
  const tbody = document.getElementById('users-body');

  status.hidden = false;
  status.textContent = 'Loading users…';
  status.classList.remove('is-error');

  try {
    const response = await fetch('/users', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }

    const users = await response.json();

    if (!Array.isArray(users) || users.length === 0) {
      tableWrap.hidden = true;
      tbody.innerHTML = '';
      status.textContent = 'No users found.';
      return;
    }

    tbody.innerHTML = users.map(renderRow).join('');
    bindRowNavigation(tbody);
    status.hidden = true;
    tableWrap.hidden = false;
  } catch (error) {
    tableWrap.hidden = true;
    status.textContent = `Could not load users: ${error.message}`;
    status.classList.add('is-error');
  }
}

function renderRow(user) {
  const username = escapeHtml(user.username || '—');
  const type = escapeHtml(user.type || '—');
  const id = escapeHtml(user.id || '—');
  const rawId = escapeAttr(user.id || '');
  const imgUrl = escapeAttr(user.imgUrl || '');
  const moneySpent = Number(user.moneySpent || 0).toFixed(2);

  return `
    <tr class="users-table__row" data-user-id="${rawId}" role="link" tabindex="0">
      <td>
        <img class="users-table__avatar" src="${imgUrl}" alt="${username}" loading="lazy" />
      </td>
      <td class="users-table__username">${username}</td>
      <td><span class="users-table__badge users-table__badge--${type.toLowerCase()}">${type}</span></td>
      <td>$${moneySpent}</td>
      <td class="users-table__id">${id}</td>
    </tr>
  `;
}

function bindRowNavigation(tbody) {
  if (tbody.dataset.bound === 'true') {
    return;
  }
  tbody.dataset.bound = 'true';

  const goToUser = (row) => {
    const userId = row.dataset.userId;
    if (!userId) {
      return;
    }
    window.location.href = `/users/${encodeURIComponent(userId)}`;
  };

  tbody.addEventListener('click', (event) => {
    const row = event.target.closest('tr[data-user-id]');
    if (row) {
      goToUser(row);
    }
  });

  tbody.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    const row = event.target.closest('tr[data-user-id]');
    if (row) {
      event.preventDefault();
      goToUser(row);
    }
  });
}

function openUserModal() {
  userForm.reset();
  userForm.moneySpent.value = '0';
  userFormError.hidden = true;
  userFormError.textContent = '';
  userModal.hidden = false;
  document.body.style.overflow = 'hidden';
  userForm.username.focus();
}

function closeUserModal() {
  userModal.hidden = true;
  document.body.style.overflow = '';
  userOkBtn.disabled = false;
  userOkBtn.textContent = 'OK';
}

function getUserPayload() {
  const data = new FormData(userForm);
  return {
    username: String(data.get('username') || '').trim(),
    type: String(data.get('type') || 'buyer'),
    imgUrl: String(data.get('imgUrl') || '').trim(),
    moneySpent: Number(data.get('moneySpent') || 0),
  };
}

async function submitUser(event) {
  event.preventDefault();
  userFormError.hidden = true;
  userFormError.textContent = '';

  const payload = getUserPayload();
  userOkBtn.disabled = true;
  userOkBtn.textContent = 'Saving…';

  try {
    const response = await fetch('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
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

    closeUserModal();
    await loadUsers();
  } catch (error) {
    userFormError.textContent = error.message;
    userFormError.hidden = false;
    userOkBtn.disabled = false;
    userOkBtn.textContent = 'OK';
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

addUserBtn.addEventListener('click', openUserModal);
userForm.addEventListener('submit', submitUser);
userModal.querySelectorAll('[data-close-user-modal]').forEach((el) => {
  el.addEventListener('click', closeUserModal);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !userModal.hidden) {
    closeUserModal();
  }
});

loadUsers();
