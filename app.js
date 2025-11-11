document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const usersList = document.getElementById('usersList');
  const userForm = document.getElementById('userForm');
  const formTitle = document.getElementById('formTitle');
  const submitBtn = document.getElementById('submitBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const addBtn = document.getElementById('addBtn');
  const editIdInput = document.getElementById('editId');

  const nameInput = document.getElementById('name');
  const usernameInput = document.getElementById('username');
  const emailInput = document.getElementById('email');

  // State
  let users = [];
  let editingId = null;

  async function fetchUsers() {
    showMessage('Loading users...', 'loading');
    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/users');
      if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
      }

      const data = await res.json();
      users = data.map((u) => ({
        id: u.id,
        name: u.name,
        username: u.username,
        email: u.email,
      }));
      renderUsers();
    } catch (err) {
      console.error('Failed to load users:', err);
      showMessage('Failed to load users. Please try again later.', 'error');
    }
  }

  // Show message in users list
  function showMessage(html, type = 'info') {
    usersList.innerHTML = `<li class="user-card user-message user-message--${type}">${html}</li>`;
  }

  function renderUsers(filter = '') {
    const term = filter.toLowerCase().trim();
    const filtered = term
      ? users.filter((u) => u.username.toLowerCase().includes(term))
      : users;

    usersList.innerHTML = '';

    if (filtered.length === 0) {
      showMessage(
        term ? 'No users match your search.' : 'No users found.',
        'info'
      );
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach((user) => {
      const li = document.createElement('li');
      li.className = 'user-card';
      li.innerHTML = `
        <div class="user-info">
          <h3>${escapeHtml(user.username)} </h3>
          <p>${escapeHtml(user.name)} – ${escapeHtml(user.email)}</p>
        </div>
        <div class="user-actions">
          <button 
            class="btn edit-btn"
            aria-label="Edit ${escapeHtml(user.name)}"
            data-id="${user.id}"
          >Edit</button>
          <button 
            class="btn delete-btn" 
            aria-label="Delete ${escapeHtml(user.name)}"
            data-id="${user.id}"
          >Delete</button>
        </div>
      `;
      fragment.appendChild(li);
    });
    usersList.appendChild(fragment);
  }

  // Utility function for security
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function showAddForm() {
    editingId = null;
    editIdInput.value = '';
    formTitle.textContent = 'Add New User';
    submitBtn.textContent = 'Add User';
    userForm.reset();
    userForm.classList.remove('hidden');
    addBtn.classList.add('hidden');
    nameInput.focus();
  }

  function showEditForm(user) {
    editingId = user.id;
    editIdInput.value = user.id;
    formTitle.textContent = 'Edit User';
    submitBtn.textContent = 'Save Changes';
    nameInput.value = user.name;
    usernameInput.value = user.username;
    emailInput.value = user.email;
    userForm.classList.remove('hidden');
    addBtn.classList.add('hidden');
    nameInput.focus();
  }

  function hideForm() {
    userForm.classList.add('hidden');
    addBtn.classList.remove('hidden');
    userForm.reset();
    editIdInput.value = '';
  }

  function addUser(newUser) {
    const maxId = users.length ? Math.max(...users.map((u) => u.id)) : 0;
    const user = { id: maxId + 1, ...newUser };
    users.unshift(user);
    renderUsers(searchInput.value.trim());
  }

  function updateUser(id, updated) {
    const idx = users.findIndex((u) => u.id === id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updated };
      renderUsers(searchInput.value.trim());
    }
  }

  function deleteUser(id) {
    users = users.filter((u) => u.id !== id);
    renderUsers(searchInput.value.trim());
  }

  searchInput.addEventListener('input', () => {
    renderUsers(searchInput.value.trim());
  });

  addBtn.addEventListener('click', showAddForm);

  cancelBtn.addEventListener('click', hideForm);

  userForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const payload = {
      name: nameInput.value.trim(),
      username: usernameInput.value.trim(),
      email: emailInput.value.trim(),
    };

    if (editingId === null) {
      addUser(payload);
    } else {
      updateUser(editingId, payload);
    }

    hideForm();
  });

  // Edit and delete users
  usersList.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const user = users.find((u) => u.id === id);
    if (!user) return;

    if (btn.classList.contains('edit-btn')) {
      showEditForm(user);
    } else if (btn.classList.contains('delete-btn')) {
      if (confirm(`Delete ${user.username}?`)) {
        deleteUser(id);
      }
    }
  });

  fetchUsers();
});
