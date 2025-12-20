// Admin Dashboard JavaScript

// Sample data
const products = [
    {
        id: 1,
        name: "Wireless Headphones Pro",
        description: "Premium wireless headphones with noise cancellation",
        price: "$299.99",
        category: "Headphones",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop"
    },
    {
        id: 2,
        name: "Gaming Headset Elite", 
        description: "Professional gaming headset with RGB lighting",
        price: "$199.99",
        category: "Headphones",
        image: "https://images.unsplash.com/photo-1599669454699-248893623440?w=400&h=300&fit=crop"
    },
    {
        id: 3,
        name: "Portable Speaker",
        description: "Compact wireless speaker with powerful sound",
        price: "$89.99",
        category: "Speakers",
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop"
    },
    {
        id: 4,
        name: "Smart Earbuds",
        description: "True wireless earbuds with smart features",
        price: "$149.99",
        category: "Earbuds",
        image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=300&fit=crop"
    },
    {
        id: 5,
        name: "Studio Headphones",
        description: "Professional studio-grade headphones",
        price: "$399.99",
        category: "Headphones", 
        image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=300&fit=crop"
    },
    {
        id: 6,
        name: "Bluetooth Speaker Max",
        description: "High-power bluetooth speaker for outdoor use",
        price: "$179.99",
        category: "Speakers",
        image: "https://images.unsplash.com/photo-1545127398-14699f92334b?w=400&h=300&fit=crop"
    }
];

let currentEditingProductId = null;

// Navigation function
function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.page-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionName + '-section');
    if (targetSection) {
        targetSection.classList.add('active');
        targetSection.classList.add('fade-in');
    }

    // Load section-specific content
    if (sectionName === 'products') {
        loadProducts();
    } else if (sectionName === 'edit-product') {
        clearProductForm();
    }
}

// Load and display products
function loadProducts() {
    const productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';

    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create product card HTML
function createProductCard(product) {
    const colDiv = document.createElement('div');
    colDiv.className = 'col';
    colDiv.innerHTML = `
        <div class="product-card">
            <div class="product-card-body">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/400x300?text=Product+Image'">
                <div class="product-category">${product.category}</div>
                <h5 class="product-title">${product.name}</h5>
                <p class="product-description">${product.description}</p>
                <div class="product-price">${product.price}</div>
                <div class="product-actions">
                    <button class="btn btn-primary" onclick="editProduct(${product.id})">
                        Edit
                    </button>
                    <button class="btn btn-danger" onclick="deleteProduct(${product.id})">
                        Delete
                    </button>
                </div>
            </div>
        </div>
    `;
    return colDiv;
}

// Edit product function
function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Populate modal form
    document.getElementById('modal-product-id').value = product.id;
    document.getElementById('modal-product-name').value = product.name;
    document.getElementById('modal-product-price').value = product.price;
    document.getElementById('modal-product-description').value = product.description;

    // Show modal
    const editModal = new bootstrap.Modal(document.getElementById('editModal'));
    editModal.show();
}

// Save product edit
function saveProductEdit() {
    const productId = parseInt(document.getElementById('modal-product-id').value);
    const name = document.getElementById('modal-product-name').value;
    const price = document.getElementById('modal-product-price').value;
    const description = document.getElementById('modal-product-description').value;

    // Validate inputs
    if (!name || !price || !description) {
        showMessage('Please fill in all required fields.', 'error');
        return;
    }

    // Find and update product
    const productIndex = products.findIndex(p => p.id === productId);
    if (productIndex !== -1) {
        products[productIndex] = {
            ...products[productIndex],
            name: name,
            price: price,
            description: description
        };

        // Refresh products display
        loadProducts();
        
        // Close modal
        const editModal = bootstrap.Modal.getInstance(document.getElementById('editModal'));
        editModal.hide();

        showMessage('Product updated successfully!', 'success');
    }
}

// Delete product function
function deleteProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Set product name in modal
    document.getElementById('delete-product-name').textContent = product.name;
    
    // Set up delete confirmation
    document.getElementById('confirm-delete-btn').onclick = function() {
        const productIndex = products.findIndex(p => p.id === productId);
        if (productIndex !== -1) {
            products.splice(productIndex, 1);
            loadProducts();
            
            // Close modal
            const deleteModal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
            deleteModal.hide();
            
            showMessage('Product deleted successfully!', 'success');
        }
    };

    // Show modal
    const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
    deleteModal.show();
}

// Change password form handler
function handleChangePassword(event) {
    event.preventDefault();
    
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const messageDiv = document.getElementById('password-message');

    // Clear previous messages
    messageDiv.innerHTML = '';

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
        showFormMessage('password-message', 'Please fill in all fields.', 'error');
        return;
    }

    if (newPassword !== confirmPassword) {
        showFormMessage('password-message', 'New passwords do not match.', 'error');
        return;
    }

    if (newPassword.length < 6) {
        showFormMessage('password-message', 'New password must be at least 6 characters long.', 'error');
        return;
    }

    // Simulate API call
    setTimeout(() => {
        showFormMessage('password-message', 'Password updated successfully!', 'success');
        document.getElementById('change-password-form').reset();
    }, 500);
}

// Edit product form handler
function handleEditProduct(event) {
    event.preventDefault();
    
    const name = document.getElementById('product-name').value;
    const price = document.getElementById('product-price').value;
    const description = document.getElementById('product-description').value;
    const category = document.getElementById('product-category').value;
    const imageUrl = document.getElementById('product-image').value;
    const messageDiv = document.getElementById('product-message');

    // Clear previous messages
    messageDiv.innerHTML = '';

    // Validation
    if (!name || !price || !description || !category || !imageUrl) {
        showFormMessage('product-message', 'Please fill in all fields.', 'error');
        return;
    }

    // Create new product or update existing
    const newProduct = {
        id: Date.now(), // Simple ID generation
        name: name,
        description: description,
        price: price,
        category: category,
        image: imageUrl
    };

    products.push(newProduct);

    // Show success message
    showFormMessage('product-message', 'Product saved successfully!', 'success');
    
    // Clear form
    document.getElementById('edit-product-form').reset();
}

// Clear product form
function clearProductForm() {
    document.getElementById('edit-product-form').reset();
    document.getElementById('product-message').innerHTML = '';
}

// Show messages in forms
function showFormMessage(elementId, message, type) {
    const messageDiv = document.getElementById(elementId);
    const alertClass = type === 'success' ? 'alert-success' : 'alert-danger';
    
    messageDiv.innerHTML = `
        <div class="alert ${alertClass} mt-3" role="alert">
            ${message}
        </div>
    `;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        messageDiv.innerHTML = '';
    }, 5000);
}

// General message function
function showMessage(message, type) {
    // Create toast-like message
    const toastDiv = document.createElement('div');
    toastDiv.className = `alert ${type === 'success' ? 'alert-success' : 'alert-danger'} position-fixed`;
    toastDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    toastDiv.textContent = message;
    
    document.body.appendChild(toastDiv);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (toastDiv.parentNode) {
            toastDiv.parentNode.removeChild(toastDiv);
        }
    }, 3000);
}

// Form validation helper
function validateForm(formId) {
    const form = document.getElementById(formId);
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('is-invalid');
            isValid = false;
        } else {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
        }
    });

    return isValid;
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Set up form event listeners
    const changePasswordForm = document.getElementById('change-password-form');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }

    const editProductForm = document.getElementById('edit-product-form');
    if (editProductForm) {
        editProductForm.addEventListener('submit', handleEditProduct);
    }

    // Load initial products
    loadProducts();

    // Show dashboard by default
    showSection('dashboard');

    // Add input validation listeners
    const allInputs = document.querySelectorAll('input, select, textarea');
    allInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required')) {
                if (this.value.trim()) {
                    this.classList.remove('is-invalid');
                    this.classList.add('is-valid');
                } else {
                    this.classList.remove('is-valid');
                    this.classList.add('is-invalid');
                }
            }
        });

        input.addEventListener('input', function() {
            if (this.classList.contains('is-invalid') && this.value.trim()) {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            }
        });
    });

    // Handle password confirmation validation
    const newPasswordInput = document.getElementById('new-password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    
    if (newPasswordInput && confirmPasswordInput) {
        function validatePasswordMatch() {
            if (confirmPasswordInput.value && newPasswordInput.value !== confirmPasswordInput.value) {
                confirmPasswordInput.classList.add('is-invalid');
                confirmPasswordInput.classList.remove('is-valid');
            } else if (confirmPasswordInput.value) {
                confirmPasswordInput.classList.remove('is-invalid');
                confirmPasswordInput.classList.add('is-valid');
            }
        }

        newPasswordInput.addEventListener('input', validatePasswordMatch);
        confirmPasswordInput.addEventListener('input', validatePasswordMatch);
    }

    console.log('Admin Dashboard initialized successfully!');
});

// Simulate login check (for demo purposes)
function simulateLogin() {
    // This would normally check authentication
    console.log('User authenticated as admin');
    return true;
}

// Export functions for global access
window.showSection = showSection;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.saveProductEdit = saveProductEdit;
window.clearProductForm = clearProductForm;