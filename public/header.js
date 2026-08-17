async function loadHeaderUser() {
  const typeEl = document.getElementById('site-user-type');
  const userEl = document.getElementById('site-user');
  if (!typeEl || !userEl) {
    return;
  }

  try {
    const headers = { Accept: 'application/json' };
    const storedToken = window.localStorage.getItem('accessToken');
    if (storedToken) {
      headers.Authorization = `Bearer ${storedToken}`;
    }

    const response = await fetch('/auth/me', { headers });
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }

    const user = await response.json();
    const type = String(user.type || 'guest');
    const username = String(user.username || 'user');

    typeEl.textContent = type;
    userEl.title = username;
    userEl.classList.add(`site-user--${type.toLowerCase()}`);
    userEl.hidden = false;
  } catch {
    typeEl.textContent = 'guest';
    userEl.hidden = false;
  }
}

loadHeaderUser();
