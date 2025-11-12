// Espera a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {

  // --- SCRIPT DEL MODAL (CARRITO Y WISHLIST) ---
  // (Sin cambios)
  const gameDetailModal = document.getElementById('gameDetailModal');
  const modalAddToCartButton = document.getElementById('modal-add-to-cart-btn');
  const modalAddToWishlistButton = document.getElementById('modal-add-to-wishlist-btn');

  if (gameDetailModal) {
    gameDetailModal.addEventListener('show.bs.modal', event => {
      const button = event.relatedTarget;
      const id = button.getAttribute('data-game-id');
      const title = button.getAttribute('data-game-title');
      const description = button.getAttribute('data-game-description');
      const imageUrl = button.getAttribute('data-game-image');
      const price = button.getAttribute('data-game-price');
      const modalTitle = gameDetailModal.querySelector('.modal-title');
      const modalDescription = gameDetailModal.querySelector('#modalGameDescription');
      const modalImage = gameDetailModal.querySelector('#modalGameImage');
      modalTitle.textContent = title;
      modalDescription.textContent = description;
      modalImage.src = imageUrl;
      modalImage.alt = title;
      const setButtonData = (btn, priceText = null) => {
        if (btn) {
          if (priceText) {
             btn.textContent = priceText;
          }
          btn.setAttribute('data-game-id', id);
          btn.setAttribute('data-game-title', title);
          btn.setAttribute('data-game-price', price);
          btn.setAttribute('data-game-image', imageUrl);
        }
      };
      setButtonData(modalAddToCartButton, `Añadir al Carrito ($${price})`);
      setButtonData(modalAddToWishlistButton);
    });
  }

  // ==================================================
  // --- NUEVO: SCRIPT DE BÚSQUEDA Y FILTROS COMBINADOS ---
  // ==================================================

  const searchInput = document.getElementById('searchInput');
  const searchForm = document.getElementById('searchForm');
  const filterButtonContainer = document.getElementById('filter-buttons');
  const allGameCards = document.querySelectorAll('.game-card-column');
  
  // Variable de estado para el filtro de categoría
  let currentCategoryFilter = 'todos';

  // Función "Maestra" que filtra por BÚSQUEDA y CATEGORÍA
  const masterGameFilter = () => {
    // No hacer nada si no estamos en la página de servicios
    if (!searchInput || !filterButtonContainer || !allGameCards) return;

    const searchTerm = searchInput.value.toLowerCase();

    allGameCards.forEach(card => {
      const title = card.querySelector('.card-title').textContent.toLowerCase();
      const description = card.querySelector('.card-text').textContent.toLowerCase();
      const categories = card.getAttribute('data-game-category'); // ej: "rpg accion"
      
      // Condición 1: ¿Coincide con la búsqueda?
      const matchesSearch = title.includes(searchTerm) || description.includes(searchTerm);

      // Condición 2: ¿Coincide con la categoría?
      const matchesCategory = (currentCategoryFilter === 'todos') || (categories && categories.includes(currentCategoryFilter));

      // Mostrar solo si ambas condiciones son verdaderas
      if (matchesSearch && matchesCategory) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  };

  // 1. Listener para la barra de búsqueda (en tiempo real)
  if (searchInput) {
    searchInput.addEventListener('input', masterGameFilter);
  }
  
  // 2. Prevenir envío del formulario de búsqueda
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => e.preventDefault());
  }

  // 3. Listener para los botones de categoría (con delegación)
  if (filterButtonContainer) {
    filterButtonContainer.addEventListener('click', (e) => {
      // Asegurarse de que hicimos clic en un botón de filtro
      const filterButton = e.target.closest('.btn-filter');
      if (!filterButton) return;

      // Quitar "active" de todos los botones
      filterButtonContainer.querySelectorAll('.btn-filter').forEach(btn => {
        btn.classList.remove('active');
      });
      
      // Añadir "active" al botón presionado
      filterButton.classList.add('active');

      // Actualizar la variable de estado
      currentCategoryFilter = filterButton.getAttribute('data-filter');

      // Ejecutar el filtro maestro
      masterGameFilter();
    });
  }


  // ==================================================
  // --- SCRIPT DEL CARRITO (Sin cambios) ---
  // ==================================================
  let cart = JSON.parse(localStorage.getItem('nebulaCart')) || [];
  const cartOffcanvasEl = document.getElementById('cartOffcanvas');
  const cartCountBadge = document.getElementById('cart-count');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartTotalElement = document.getElementById('cart-total');
  const checkoutButton = document.getElementById('checkout-button');
  const updateCartUI = () => {
    if (!cartCountBadge || !cartItemsContainer || !cartTotalElement) return;
    cartCountBadge.textContent = cart.length;
    cartItemsContainer.innerHTML = '';
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="text-muted">Tu carrito está vacío.</p>';
      checkoutButton.disabled = true;
      cartTotalElement.textContent = '$0.00';
    } else {
      let total = 0;
      cart.forEach(item => {
        const itemPrice = parseFloat(item.price);
        if (!isNaN(itemPrice)) {
          total += itemPrice;
        }
        cartItemsContainer.innerHTML += `
          <div class="d-flex justify-content-between align-items-center mb-3 cart-item">
            <img src="${item.image}" alt="${item.title}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
            <div class="flex-grow-1 ms-3">
              <h6 class="mb-0 text-main small">${item.title}</h6>
              <span class="text-muted small">$${item.price}</span>
            </div>
            <button class="btn btn-sm btn-outline-danger btn-remove-from-cart" data-game-id="${item.id}" title="Eliminar del carrito">
              <i class="bi bi-trash-fill"></i>
            </button>
          </div>`;
      });
      cartTotalElement.textContent = `$${total.toFixed(2)}`;
      checkoutButton.disabled = false;
    }
  };
  const saveCart = () => {
    localStorage.setItem('nebulaCart', JSON.stringify(cart));
    updateCartUI();
  };
  const addToCart = (id, title, price, image) => {
    const isAlreadyInCart = cart.some(item => item.id === id);
    if (isAlreadyInCart) {
      alert('¡Este juego ya está en tu carrito!');
    } else {
      cart.push({ id, title, price, image });
      saveCart();
      alert(`${title} se ha añadido al carrito.`);
    }
    const modalInstance = bootstrap.Modal.getInstance(gameDetailModal);
    if (modalInstance) {
        modalInstance.hide();
    }
    const offcanvasInstance = bootstrap.Offcanvas.getOrCreateInstance(cartOffcanvasEl);
    if (offcanvasInstance) {
        offcanvasInstance.show();
    }
  };
  const removeFromCart = (id) => {
    cart = cart.filter(item => item.id !== id);
    saveCart();
  };
  if (modalAddToCartButton) {
    modalAddToCartButton.addEventListener('click', () => {
      const id = modalAddToCartButton.getAttribute('data-game-id');
      const title = modalAddToCartButton.getAttribute('data-game-title');
      const price = modalAddToCartButton.getAttribute('data-game-price');
      const image = modalAddToCartButton.getAttribute('data-game-image');
      if (id) {
        addToCart(id, title, price, image);
      }
    });
  }
  if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', event => {
      const removeButton = event.target.closest('.btn-remove-from-cart');
      if (removeButton) {
        const id = removeButton.getAttribute('data-game-id');
        removeFromCart(id);
      }
    });
  }

  // ==================================================
  // --- SCRIPT DE LA WISHLIST (Sin cambios) ---
  // ==================================================
  let wishlist = JSON.parse(localStorage.getItem('nebulaWishlist')) || [];
  const wishlistCountBadge = document.getElementById('wishlist-count');
  const wishlistItemsContainer = document.getElementById('wishlist-items-container');
  const updateWishlistUI = () => {
    if (!wishlistCountBadge || !wishlistItemsContainer) return;
    wishlistCountBadge.textContent = wishlist.length;
    wishlistItemsContainer.innerHTML = '';
    if (wishlist.length === 0) {
      wishlistItemsContainer.innerHTML = '<p class="text-muted">No tienes juegos en tu lista de deseos.</p>';
    } else {
      wishlist.forEach(item => {
        wishlistItemsContainer.innerHTML += `
          <div class="d-flex justify-content-between align-items-center mb-3 wishlist-item">
            <img src="${item.image}" alt="${item.title}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
            <div class="flex-grow-1 ms-3">
              <h6 class="mb-0 text-main small">${item.title}</h6>
              <span class="text-muted small">$${item.price}</span>
            </div>
            <div class="wishlist-item-actions">
              <button class="btn btn-sm btn-outline-primary btn-move-to-cart"
                data-game-id="${item.id}"
                data-game-title="${item.title}"
                data-game-price="${item.price}"
                data-game-image="${item.image}"
                title="Mover al carrito">
                <i class="bi bi-cart-plus-fill"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger btn-remove-from-wishlist ms-1" data-game-id="${item.id}" title="Eliminar de deseos">
                <i class="bi bi-trash-fill"></i>
              </button>
            </div>
          </div>`;
      });
    }
  };
  const saveWishlist = () => {
    localStorage.setItem('nebulaWishlist', JSON.stringify(wishlist));
    updateWishlistUI();
  };
  const addToWishlist = (id, title, price, image) => {
    const isAlreadyInWishlist = wishlist.some(item => item.id === id);
    if (isAlreadyInWishlist) {
      alert('¡Este juego ya está en tu lista de deseos!');
    } else {
      wishlist.push({ id, title, price, image });
      saveWishlist();
      alert(`${title} se ha añadido a tu lista de deseos.`);
    }
  };
  const removeFromWishlist = (id) => {
    wishlist = wishlist.filter(item => item.id !== id);
    saveWishlist();
  };
  if (modalAddToWishlistButton) {
    modalAddToWishlistButton.addEventListener('click', () => {
      const id = modalAddToWishlistButton.getAttribute('data-game-id');
      const title = modalAddToWishlistButton.getAttribute('data-game-title');
      const price = modalAddToWishlistButton.getAttribute('data-game-price');
      const image = modalAddToWishlistButton.getAttribute('data-game-image');
      if (id) {
        addToWishlist(id, title, price, image);
      }
    });
  }
  if (wishlistItemsContainer) {
    wishlistItemsContainer.addEventListener('click', event => {
      const removeButton = event.target.closest('.btn-remove-from-wishlist');
      if (removeButton) {
        const id = removeButton.getAttribute('data-game-id');
        removeFromWishlist(id);
      }
      const moveButton = event.target.closest('.btn-move-to-cart');
      if (moveButton) {
        const id = moveButton.getAttribute('data-game-id');
        const title = moveButton.getAttribute('data-game-title');
        const price = moveButton.getAttribute('data-game-price');
        const image = moveButton.getAttribute('data-game-image');
        addToCart(id, title, price, image);
        removeFromWishlist(id);
      }
    });
  }

  // ==================================================
  // --- SCRIPT DE LOGIN (Corregido) ---
  // ==================================================
  const loginButton = document.getElementById('login-button');
  const userGreetingContainer = document.getElementById('user-greeting');
  const usernameDisplay = document.getElementById('username-display');
  const logoutButton = document.getElementById('logout-button');
  const loginForm = document.getElementById('loginForm');
  const usernameInput = document.getElementById('usernameInput');
  const loginModalEl = document.getElementById('loginModal');

  const updateUserUI = () => {
    const username = localStorage.getItem('nebulaUser');
    if (username) {
      if (loginButton) loginButton.style.display = 'none';
      if (userGreetingContainer) userGreetingContainer.style.display = 'flex';
      if (usernameDisplay) usernameDisplay.textContent = `Hola, ${username}`;
    } else {
      if (loginButton) loginButton.style.display = 'block';
      if (userGreetingContainer) userGreetingContainer.style.display = 'none';
      if (usernameDisplay) usernameDisplay.textContent = ''; 
    }
  };
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = usernameInput.value.trim();
      if (username) {
        localStorage.setItem('nebulaUser', username);
        updateUserUI(); 
        const modalInstance = bootstrap.Modal.getInstance(loginModalEl);
        if (modalInstance) {
          modalInstance.hide();
        }
        usernameInput.value = ''; 
      }
    });
  }
  if (logoutButton) {
    logoutButton.addEventListener('click', () => {
      localStorage.removeItem('nebulaUser');
      updateUserUI();
    });
  }

  // ==================================================
  // --- INVOCACIÓN INICIAL (Cargar todo al iniciar) ---
  // =================================V=================
  updateCartUI();
  updateWishlistUI();
  updateUserUI();
  masterGameFilter(); // <-- Ejecutar el filtro al cargar la página de servicios

});