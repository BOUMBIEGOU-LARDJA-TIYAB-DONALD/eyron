// Global app functionality

// Set active nav link
function setActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('nav a');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Display products grid
function displayProducts(productsToDisplay = products) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  
  grid.innerHTML = '';
  
  productsToDisplay.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="product-image">
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">${product.price.toFixed(2)}€</span>
          <span class="badge ${product.disponible ? 'badge-available' : 'badge-unavailable'}">
            ${product.disponible ? 'Disponible' : 'Indisponible'}
          </span>
        </div>
      </div>
    `;
    
    card.addEventListener('click', () => {
      window.location.href = `product-detail.html?id=${product.id}`;
    });
    
    grid.appendChild(card);
  });
}

// Display cart items
function displayCartItems() {
  const container = document.getElementById('cart-items');
  if (!container) return;
  
  const cart = getCart();
  
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <h2>Votre panier est vide</h2>
        <p>Continuez vos achats en visitant notre catalogue.</p>
        <a href="catalogue.html" class="btn btn-primary">Voir le catalogue</a>
      </div>
    `;
    return;
  }
  
  container.innerHTML = '';
  let total = 0;
  
  cart.forEach(item => {
    const product = getProductById(item.id);
    if (!product) return;
    
    const itemTotal = product.price * item.quantity;
    total += itemTotal;
    
    const itemElement = document.createElement('div');
    itemElement.className = 'cart-item';
    itemElement.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="cart-item-image">
      <div class="cart-item-info">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
      </div>
      <div class="cart-item-price">${product.price.toFixed(2)}€</div>
      <div class="quantity-selector">
        <button class="quantity-btn" onclick="decreaseQuantity('${item.id}')">-</button>
        <input type="number" value="${item.quantity}" min="1" onchange="updateQuantity('${item.id}', this.value)">
        <button class="quantity-btn" onclick="increaseQuantity('${item.id}')">+</button>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${item.id}'); displayCartItems();">Supprimer</button>
    `;
    
    container.appendChild(itemElement);
  });
  
  const summary = document.getElementById('cart-summary');
  if (summary) {
    summary.innerHTML = `
      <div class="cart-summary">
        <span>Total:</span>
        <span class="cart-total">${total.toFixed(2)}€</span>
      </div>
      <a href="index.html" class="btn btn-primary">Continuer les achats</a>
    `;
  }
}

// Update cart quantity
function decreaseQuantity(productId) {
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (item && item.quantity > 1) {
    item.quantity--;
    saveCart(cart);
    displayCartItems();
    updateCartCount();
  }
}

function increaseQuantity(productId) {
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.quantity++;
    saveCart(cart);
    displayCartItems();
    updateCartCount();
  }
}

function updateQuantity(productId, value) {
  const quantity = parseInt(value);
  if (quantity > 0) {
    updateCartQuantity(productId, quantity);
    displayCartItems();
  }
}

// Display product details
function displayProductDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  
  if (!productId) {
    window.location.href = 'catalogue.html';
    return;
  }
  
  const product = getProductById(productId);
  if (!product) {
    window.location.href = '404.html';
    return;
  }
  
  const container = document.getElementById('product-detail');
  if (!container) return;
  
  container.innerHTML = `
    <img src="${product.image}" alt="${product.name}" class="detail-image">
    <div class="detail-info">
      <h1>${product.name}</h1>
      <div class="detail-price">${product.price.toFixed(2)}€</div>
      <div class="detail-stock">
        ${product.disponible ? 
          `<span class="badge badge-available">En stock (${product.stock} disponibles)</span>` : 
          `<span class="badge badge-unavailable">Indisponible</span>`
        }
      </div>
      <p class="detail-description">${product.details}</p>
      <div class="quantity-selector">
        <button class="quantity-btn" onclick="decreaseQty()">-</button>
        <input type="number" id="qty-input" value="1" min="1" max="${product.stock}">
        <button class="quantity-btn" onclick="increaseQty('${product.stock}')">+</button>
      </div>
      <button class="btn btn-success" style="margin-left: 10px;"
        onclick="buyNow('${product.id}', document.getElementById('qty-input').value)">
  Acheter maintenant
</button>
      <button class="btn btn-primary" onclick="addToCartFromDetail('${product.id}')" ${!product.disponible ? 'disabled' : ''}>
        ${product.disponible ? 'Ajouter au panier' : 'Indisponible'}
      </button>
</button>
      <a href="catalogue.html" class="btn btn-outline" style="margin-left: 10px;">Retour</a>
    
    </div>
    
  `;
}

function decreaseQty() {
  const input = document.getElementById('qty-input');
  if (input.value > 1) input.value--;
}

function increaseQty(max) {
  const input = document.getElementById('qty-input');
  if (input.value < max) input.value++;
}

function addToCartFromDetail(productId) {
  const quantity = parseInt(document.getElementById('qty-input').value);
  addToCart(productId, quantity);
  document.getElementById('qty-input').value = 1;
}
function buyNow(productId, quantity) {
  const q = parseInt(quantity);

  // On enregistre dans le localStorage pour l'utiliser dans la page suivante
  localStorage.setItem('order_product_id', productId);
  localStorage.setItem('order_quantity', q);

  // On redirige vers la page de checkout
  window.location.href = "checkout.html";
}


// Admin functions
function displayAdminProducts() {
  const list = document.getElementById('admin-products-list');
  if (!list) return;
  
  list.innerHTML = '';
  
  products.forEach(product => {
    const item = document.createElement('div');
    item.className = 'admin-product-item';
    item.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="admin-product-image">
      <div>
        <h4>${product.name}</h4>
        <p>${product.price.toFixed(2)}€ - Stock: ${product.stock}</p>
      </div>
      <button class="edit-btn" onclick="loadProductToEdit('${product.id}')">Modifier</button>
      <button class="delete-btn" onclick="deleteProduct('${product.id}')">Supprimer</button>
      
    `;
    list.appendChild(item);
  });
}

function loadProductToEdit(productId) {
  const product = getProductById(productId);
  if (!product) return;
  
  document.getElementById('edit-id').value = product.id;
  document.getElementById('edit-name').value = product.name;
  document.getElementById('edit-description').value = product.description;
  document.getElementById('edit-price').value = product.price;
  document.getElementById('edit-stock').value = product.stock;
  document.getElementById('edit-details').value = product.details;
  document.getElementById('edit-available').checked = product.disponible;
  
  document.getElementById('form-section-edit').style.display = 'block';
  document.getElementById('form-section-edit').scrollIntoView({ behavior: 'smooth' });
}

function saveEditedProduct() {
  const id = document.getElementById('edit-id').value;
  const product = getProductById(id);
  
  if (product) {
    product.name = document.getElementById('edit-name').value;
    product.description = document.getElementById('edit-description').value;
    product.price = parseFloat(document.getElementById('edit-price').value);
    product.stock = parseInt(document.getElementById('edit-stock').value);
    product.details = document.getElementById('edit-details').value;
    product.disponible = document.getElementById('edit-available').checked;
    
    showNotification('Produit modifié avec succès!');
    displayAdminProducts();
    clearEditForm();
  }
}

function clearEditForm() {
  document.getElementById('form-section-edit').style.display = 'none';
  document.getElementById('edit-name').value = '';
  document.getElementById('edit-description').value = '';
  document.getElementById('edit-price').value = '';
  document.getElementById('edit-stock').value = '';
  document.getElementById('edit-details').value = '';
  document.getElementById('edit-available').checked = true;
}

function addNewProduct() {
  const name = document.getElementById('product-name').value;
  const description = document.getElementById('product-description').value;
  const price = parseFloat(document.getElementById('product-price').value);
  const stock = parseInt(document.getElementById('product-stock').value);
  const details = document.getElementById('product-details').value;
  
  if (!name || !price || stock < 0) {
    showNotification('Veuillez remplir tous les champs correctement', 'error');
    return;
  }
  
  const newProduct = {
    id: 'product_' + Date.now(),
    name,
    description,
    price,
    stock,
    disponible: stock > 0,
    image: 'https://via.placeholder.com/300x300?text=' + encodeURIComponent(name),
    details,
    category: 'Divers'
  };
  
  products.push(newProduct);
  showNotification('Produit ajouté avec succès!');
  
  document.getElementById('product-form').reset();
  displayAdminProducts();
}

function deleteProduct(productId) {
  if (confirm('Êtes-vous sûr de vouloir supprimer ce produit?')) {
    const index = products.findIndex(p => p.id === productId);
    if (index > -1) {
      products.splice(index, 1);
      showNotification('Produit supprimé avec succès!');
      displayAdminProducts();
    }
  }
}

// Search functionality
function searchProducts() {
  const query = document.getElementById('search-input').value.toLowerCase();
  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(query) ||
    p.description.toLowerCase().includes(query)
  );
  displayProducts(filtered);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  
  // Check which page we're on and initialize
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  
  if (currentPage === 'catalogue.html') {
    displayProducts();
  } else if (currentPage === 'product-detail.html') {
    displayProductDetail();
  } else if (currentPage === 'panier.html') {
    displayCartItems();
  } else if (currentPage === 'admin.html') {
    displayAdminProducts();
  }
});
// ---------------------------
// FORMULAIRE PANIER / CHECKOUT
// ---------------------------

// Bouton valider panier
const validateBtn = document.getElementById("validate-cart");
const formContainer = document.getElementById("checkout-form");

if (validateBtn) {
  // Quand on clique sur Valider mon panier
  validateBtn.addEventListener("click", () => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
      alert("Votre panier est vide !");
      return;
    }

    // Affiche le formulaire avec animation
    formContainer.classList.add("show");
    formContainer.scrollIntoView({ behavior: "smooth" });
  });
}

// Soumission du formulaire
const userForm = document.getElementById("user-info-form");

if (userForm) {
  userForm.addEventListener("submit", e => {
    e.preventDefault();

    const userData = {
      nom: document.getElementById("user-lastname").value,
      prenoms: document.getElementById("user-firstname").value,
      telephone: document.getElementById("user-phone").value,
    };

    // Enregistre dans localStorage pour la suite
    localStorage.setItem("user_info", JSON.stringify(userData));

    alert("Commande enregistrée avec succès !");
  });
}

