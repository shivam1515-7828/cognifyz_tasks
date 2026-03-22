/**
 * RESTFUL CRUD APPLICATION - FRONTEND
 * Handles: Create, Read, Update, Delete with Fetch API
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. DOM ELEMENTS ---
    const form = document.getElementById('crudForm');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const editingIdInput = document.getElementById('editingId');
    const btnSubmit = document.getElementById('btnSubmit');
    const btnCancelEdit = document.getElementById('btnCancelEdit');
    const formTitle = document.getElementById('formTitle');
    
    const userTableBody = document.getElementById('userTableBody');
    const searchInput = document.getElementById('searchInput');
    const emptyState = document.getElementById('emptyState');
    const loader = document.getElementById('loader');

    // Local state for the UI (so searching is instant)
    let allUsers = [];

    // --- 2. INITIAL LOAD (READ) ---
    async function fetchUsers() {
        try {
            const res = await fetch('/users');
            allUsers = await res.json();
            renderUsers(allUsers);
        } catch (err) {
            console.error("API Error:", err);
            showAlert("danger", "Failed to connect to backend server.");
        }
    }

    // --- 3. RENDERING LOGIC (DYNAMIC DOM) ---
    function renderUsers(usersList) {
        userTableBody.innerHTML = '';
        
        if (usersList.length === 0) {
            emptyState.classList.remove('d-none');
            return;
        } else {
            emptyState.classList.add('d-none');
        }

        usersList.forEach(user => {
            const row = document.createElement('tr');
            row.className = 'fade-in';
            row.innerHTML = `
                <td><code class="text-primary">#${user.id.toString().slice(-4)}</code></td>
                <td>
                    <div class="fw-bold">${user.name}</div>
                    <div class="small text-muted">${user.email}</div>
                </td>
                <td>${user.phone}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-info me-1 btn-edit">Edit</button>
                    <button class="btn btn-sm btn-outline-danger btn-delete">Delete</button>
                </td>
            `;

            // DELETE ACTION (AJAX)
            row.querySelector('.btn-delete').addEventListener('click', () => deleteUser(user.id, row));
            
            // EDIT ACTION (PRE-FILL FORM)
            row.querySelector('.btn-edit').addEventListener('click', () => prepareEdit(user));

            userTableBody.appendChild(row);
        });
    }

    // --- 4. SEARCH / FILTER (BONUS) ---
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = allUsers.filter(u => 
            u.name.toLowerCase().includes(query) || 
            u.email.toLowerCase().includes(query)
        );
        renderUsers(filtered);
    });

    // --- 5. CREATE & UPDATE (POST & PUT) ---
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = nameInput.value;
        const email = emailInput.value;
        const phone = phoneInput.value;
        const editingId = editingIdInput.value;

        // Front-end basic validation
        if (phone.length < 10) return showAlert("warning", "Phone number must be 10 digits.");

        loader.classList.remove('d-none');

        const userData = { name, email, phone };
        const url = editingId ? `/users/${editingId}` : '/users';
        const method = editingId ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            const result = await response.json();
            loader.classList.add('d-none');

            if (result.success) {
                showAlert("success", editingId ? "User updated!" : "User created!");
                resetForm();
                fetchUsers(); // Refresh the list
            } else {
                showAlert("danger", result.message);
            }
        } catch (err) {
            loader.classList.add('d-none');
            showAlert("danger", "API call failed.");
        }
    });

    // --- 6. DELETE ACTION ---
    async function deleteUser(id, rowElement) {
        if (!confirm("Are you sure? This action is permanent.")) return;

        try {
            const res = await fetch(`/users/${id}`, { method: 'DELETE' });
            if (res.ok) {
                rowElement.classList.add('fade-out'); // Animate removal
                setTimeout(() => {
                    fetchUsers();
                }, 400);
            }
        } catch (err) {
            showAlert("danger", "Delete request failed.");
        }
    }

    // --- 7. FORM MODES (EDIT VS CREATE) ---
    function prepareEdit(user) {
        formTitle.innerText = "Edit User Details";
        btnSubmit.innerText = "Update User";
        btnSubmit.classList.replace('btn-primary', 'btn-info');
        btnCancelEdit.classList.remove('d-none');
        
        editingIdInput.value = user.id;
        nameInput.value = user.name;
        emailInput.value = user.email;
        phoneInput.value = user.phone;
        
        // Scroll form into view for mobile users
        form.scrollIntoView({ behavior: 'smooth' });
    }

    function resetForm() {
        form.reset();
        editingIdInput.value = "";
        formTitle.innerText = "Register New User";
        btnSubmit.innerText = "Create User";
        btnSubmit.classList.replace('btn-info', 'btn-primary');
        btnCancelEdit.classList.add('d-none');
    }

    btnCancelEdit.addEventListener('click', resetForm);

    // Initial load call
    fetchUsers();

    // Helper: Show Bootstrap alerts
    function showAlert(type, message) {
        const placeholder = document.getElementById('alertPlaceholder');
        const alertHtml = `
            <div class="alert alert-${type} alert-dismissible fade show mb-4" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        placeholder.innerHTML = alertHtml;
        // Auto-remove alert after 3 seconds
        setTimeout(() => {
            const alert = placeholder.querySelector('.alert');
            if (alert) {
                const bsAlert = new bootstrap.Alert(alert);
                bsAlert.close();
            }
        }, 3000);
    }

});
