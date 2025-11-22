async function loadProducts() {
    try {
        const response = await fetch('/data/products');
        const products = await response.json();
        displayProductsGrid(products);
    } catch (error) {
        console.error('Erreur:', error);
    }
}

loadProducts()
function displayProductsGrid(products) {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card'; // (si tu as un style)
        card.innerHTML = `
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <p style="color:#d4a574;">${product.price}€</p>
            <p>Stock: ${product.stock}</p>
            <a href="/product-detail?id=${product.id}" class="btn">Voir détails</a>
        `;
        grid.appendChild(card);
    });
}


// Initialize cart from localStorage
function initializeCart() {
  if (!localStorage.getItem('cart')) {
    localStorage.setItem('cart', JSON.stringify([]));
  }
}

// Get cart from localStorage
function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

// Save cart to localStorage
function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Add product to cart
function addToCart(productId, quantity = 1) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ id: productId, quantity });
  }
  
  saveCart(cart);
  showNotification(`Produit ajouté au panier!`);
  updateCartCount();
}

// Remove product from cart
function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  updateCartCount();
}

// Update product quantity
function updateCartQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find(item => item.id === productId);
  
  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = quantity;
      saveCart(cart);
    }
  }
  updateCartCount();
}

// Get product by ID
function getProductById(id) {
  return products.find(p => p.id === id);
}

// Update cart count in header
function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartBadge = document.getElementById('cart-count');
  if (cartBadge) {
    cartBadge.textContent = count;
    cartBadge.style.display = count > 0 ? 'flex' : 'none';
  }
}

// Notification system
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initializeCart();
  updateCartCount();
});
