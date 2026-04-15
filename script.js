/* ============================================================
   LOOX ART HUB — Premium Interactive Engine
   ============================================================ */

let allProducts = [];
let cart = JSON.parse(localStorage.getItem('loox_cart') || '[]');

// ─── PRODUCT DATA ─────────────────────────────────────────
async function fetchProducts() {
    try {
        const response = await fetch('products.json');
        allProducts = await response.json();
        return allProducts;
    } catch (error) {
        console.error("Error loading products:", error);
        return [];
    }
}

// ─── PAGE LOADER ──────────────────────────────────────────
function dismissLoader() {
    const loader = document.getElementById('page-loader');
    if (loader) {
        setTimeout(() => {
            loader.classList.add('loaded');
        }, 600);
    }
}

// ─── NAVIGATION ───────────────────────────────────────────
function initNavigation() {
    const nav = document.getElementById('site-nav');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');

    // Scroll effect
    if (nav) {
        window.addEventListener('scroll', () => {
            nav.classList.toggle('scrolled', window.scrollY > 80);
        }, { passive: true });
    }

    // Mobile menu toggle
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            mobileMenu.classList.toggle('open');
            document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
        });
    }

    // Wire up nav icon buttons
    document.querySelectorAll('.nav-icon-btn').forEach(btn => {
        const title = btn.getAttribute('title');
        btn.addEventListener('click', () => {
            if (title === 'Search') openSearchOverlay();
            if (title === 'Account') openAccountPanel();
            if (title === 'Cart') openCartDrawer();
        });
    });

    updateCartBadge();
}

// ─── SEARCH OVERLAY ───────────────────────────────────────
function openSearchOverlay() {
    // Remove existing if any
    let existing = document.getElementById('search-overlay');
    if (existing) { existing.remove(); }

    const overlay = document.createElement('div');
    overlay.id = 'search-overlay';
    overlay.innerHTML = `
        <div class="search-overlay-backdrop"></div>
        <div class="search-overlay-content">
            <button class="search-close-btn" id="search-close">&times;</button>
            <h2 class="serif">Search</h2>
            <div class="search-input-wrap">
                <input type="text" id="search-input" placeholder="Search paintings, sculptures, art..." autocomplete="off">
                <span class="search-icon-inside">🔍</span>
            </div>
            <div class="search-results" id="search-results"></div>
        </div>
    `;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // Focus input
    setTimeout(() => {
        const input = document.getElementById('search-input');
        input.focus();
        input.addEventListener('input', debounce(handleSearch, 250));
    }, 100);

    // Animate in
    requestAnimationFrame(() => overlay.classList.add('open'));

    // Close handlers
    document.getElementById('search-close').addEventListener('click', closeSearchOverlay);
    overlay.querySelector('.search-overlay-backdrop').addEventListener('click', closeSearchOverlay);

    // Escape key
    const escHandler = (e) => {
        if (e.key === 'Escape') { closeSearchOverlay(); document.removeEventListener('keydown', escHandler); }
    };
    document.addEventListener('keydown', escHandler);
}

function closeSearchOverlay() {
    const overlay = document.getElementById('search-overlay');
    if (overlay) {
        overlay.classList.remove('open');
        setTimeout(() => { overlay.remove(); document.body.style.overflow = ''; }, 400);
    }
}

function handleSearch() {
    const query = document.getElementById('search-input').value.trim().toLowerCase();
    const results = document.getElementById('search-results');

    if (query.length < 2) {
        results.innerHTML = '<p class="search-hint">Type at least 2 characters to search...</p>';
        return;
    }

    const matches = allProducts
        .filter(p => !p.image.toLowerCase().endsWith('.heic'))
        .filter(p =>
            p.name.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query)
        )
        .slice(0, 8);

    if (matches.length === 0) {
        results.innerHTML = '<p class="search-hint">No products found.</p>';
        return;
    }

    results.innerHTML = matches.map(p => `
        <a href="product.html?id=${p.id}" class="search-result-item">
            <div class="search-result-img"><img src="${p.image}" alt="${p.name}"></div>
            <div class="search-result-info">
                <h4>${p.name}</h4>
                <span class="search-result-price">${p.price_str}</span>
            </div>
        </a>
    `).join('');
}

// ─── ACCOUNT PANEL ────────────────────────────────────────
function openAccountPanel() {
    let existing = document.getElementById('account-panel');
    if (existing) { existing.remove(); }

    const panel = document.createElement('div');
    panel.id = 'account-panel';
    panel.innerHTML = `
        <div class="side-panel-backdrop"></div>
        <div class="side-panel-content">
            <div class="side-panel-header">
                <h3>Account</h3>
                <button class="side-panel-close" id="account-close">&times;</button>
            </div>
            <div class="side-panel-body">
                <div class="account-form-section">
                    <p style="color: var(--white-40); margin-bottom: 2rem; font-size: 0.9rem;">Sign in to access your orders and profile.</p>
                    <div class="form-group">
                        <label for="account-email">Email Address</label>
                        <input type="email" id="account-email" placeholder="your@email.com">
                    </div>
                    <div class="form-group">
                        <label for="account-password">Password</label>
                        <input type="password" id="account-password" placeholder="Enter password">
                    </div>
                    <button class="add-to-cart-btn" onclick="handleSignIn()" style="margin-top: 0.5rem;">Sign In</button>
                    <div style="text-align: center; margin-top: 1.5rem;">
                        <p style="color: var(--white-40); font-size: 0.8rem; margin-bottom: 0.5rem;">Don't have an account?</p>
                        <button class="btn btn-outline-gold" onclick="showRegisterForm()" style="width: 100%;">Create Account</button>
                    </div>
                </div>
                <div class="register-form-section" style="display: none;">
                    <p style="color: var(--white-40); margin-bottom: 2rem; font-size: 0.9rem;">Create a new account to track orders and save favorites.</p>
                    <div class="form-group">
                        <label for="reg-name">Full Name</label>
                        <input type="text" id="reg-name" placeholder="Your full name">
                    </div>
                    <div class="form-group">
                        <label for="reg-email">Email Address</label>
                        <input type="email" id="reg-email" placeholder="your@email.com">
                    </div>
                    <div class="form-group">
                        <label for="reg-phone">Phone</label>
                        <input type="tel" id="reg-phone" placeholder="+91 XXXXX XXXXX">
                    </div>
                    <div class="form-group">
                        <label for="reg-password">Password</label>
                        <input type="password" id="reg-password" placeholder="Create a password">
                    </div>
                    <button class="add-to-cart-btn" onclick="handleRegister()" style="margin-top: 0.5rem;">Create Account</button>
                    <div style="text-align: center; margin-top: 1rem;">
                        <button class="btn" onclick="showLoginForm()" style="width: 100%; font-size: 0.7rem;">Back to Sign In</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(panel);
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => panel.classList.add('open'));

    document.getElementById('account-close').addEventListener('click', () => closeSidePanel('account-panel'));
    panel.querySelector('.side-panel-backdrop').addEventListener('click', () => closeSidePanel('account-panel'));
}

function showRegisterForm() {
    document.querySelector('.account-form-section').style.display = 'none';
    document.querySelector('.register-form-section').style.display = 'block';
}

function showLoginForm() {
    document.querySelector('.account-form-section').style.display = 'block';
    document.querySelector('.register-form-section').style.display = 'none';
}

function handleSignIn() {
    const email = document.getElementById('account-email').value;
    if (email) {
        const btn = document.querySelector('.account-form-section .add-to-cart-btn');
        btn.textContent = '✓ SIGNED IN';
        btn.style.background = '#2a7a4e';
        btn.style.borderColor = '#2a7a4e';
        localStorage.setItem('loox_user', JSON.stringify({ email }));
        setTimeout(() => closeSidePanel('account-panel'), 1500);
    }
}

function handleRegister() {
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    if (name && email) {
        const btn = document.querySelector('.register-form-section .add-to-cart-btn');
        btn.textContent = '✓ ACCOUNT CREATED';
        btn.style.background = '#2a7a4e';
        btn.style.borderColor = '#2a7a4e';
        localStorage.setItem('loox_user', JSON.stringify({ name, email }));
        setTimeout(() => closeSidePanel('account-panel'), 1500);
    }
}

// ─── CART DRAWER ──────────────────────────────────────────
function openCartDrawer() {
    let existing = document.getElementById('cart-panel');
    if (existing) { existing.remove(); }

    const panel = document.createElement('div');
    panel.id = 'cart-panel';
    panel.innerHTML = `
        <div class="side-panel-backdrop"></div>
        <div class="side-panel-content">
            <div class="side-panel-header">
                <h3>Your Cart <span class="cart-count-header">(${cart.length})</span></h3>
                <button class="side-panel-close" id="cart-close">&times;</button>
            </div>
            <div class="side-panel-body" id="cart-body">
                ${renderCartItems()}
            </div>
            ${cart.length > 0 ? `
            <div class="cart-footer">
                <div class="cart-total">
                    <span>Total</span>
                    <span class="cart-total-price">${getCartTotal()}</span>
                </div>
                <button class="add-to-cart-btn" onclick="handleCheckout()">Checkout</button>
            </div>
            ` : ''}
        </div>
    `;
    document.body.appendChild(panel);
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => panel.classList.add('open'));

    document.getElementById('cart-close').addEventListener('click', () => closeSidePanel('cart-panel'));
    panel.querySelector('.side-panel-backdrop').addEventListener('click', () => closeSidePanel('cart-panel'));
}

function renderCartItems() {
    if (cart.length === 0) {
        return `
            <div class="cart-empty">
                <div class="cart-empty-icon">🛍️</div>
                <h4>Your cart is empty</h4>
                <p>Discover our curated collection of art pieces.</p>
                <a href="collections.html" class="btn btn-outline-gold" style="margin-top: 1rem;">Continue Shopping</a>
            </div>
        `;
    }

    return cart.map((item, idx) => `
        <div class="cart-item">
            <div class="cart-item-img"><img src="${item.image}" alt="${item.name}"></div>
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p class="cart-item-price">${item.price_str}</p>
                <div class="cart-item-qty">
                    <button onclick="updateCartQty(${idx}, -1)">−</button>
                    <span>${item.qty || 1}</span>
                    <button onclick="updateCartQty(${idx}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${idx})">✕</button>
        </div>
    `).join('');
}

function getCartTotal() {
    let total = 0;
    cart.forEach(item => {
        const price = parseFloat(item.price_str.replace(/[^0-9.]/g, ''));
        total += price * (item.qty || 1);
    });
    return 'Rs. ' + total.toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    const existingIdx = cart.findIndex(item => item.id === productId);
    if (existingIdx >= 0) {
        cart[existingIdx].qty = (cart[existingIdx].qty || 1) + 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    saveCart();
    updateCartBadge();

    // Show feedback
    showToast(`${product.name} added to cart`);
}

function removeFromCart(idx) {
    cart.splice(idx, 1);
    saveCart();
    // Re-render cart drawer
    const body = document.getElementById('cart-body');
    if (body) body.innerHTML = renderCartItems();
    // Update footer
    const footer = document.querySelector('.cart-footer');
    if (footer && cart.length === 0) footer.remove();
    if (footer && cart.length > 0) {
        footer.querySelector('.cart-total-price').textContent = getCartTotal();
    }
    document.querySelector('.cart-count-header').textContent = `(${cart.length})`;
    updateCartBadge();
}

function updateCartQty(idx, delta) {
    cart[idx].qty = Math.max(1, (cart[idx].qty || 1) + delta);
    saveCart();
    const body = document.getElementById('cart-body');
    if (body) body.innerHTML = renderCartItems();
    const footer = document.querySelector('.cart-footer');
    if (footer) footer.querySelector('.cart-total-price').textContent = getCartTotal();
    updateCartBadge();
}

function handleCheckout() {
    const btn = document.querySelector('.cart-footer .add-to-cart-btn');
    if (btn) {
        btn.textContent = '✓ ORDER PLACED';
        btn.style.background = '#2a7a4e';
        btn.style.borderColor = '#2a7a4e';
        setTimeout(() => {
            cart = [];
            saveCart();
            updateCartBadge();
            closeSidePanel('cart-panel');
            showToast('Order placed successfully! 🎉');
        }, 1500);
    }
}

function saveCart() {
    localStorage.setItem('loox_cart', JSON.stringify(cart));
}

function updateCartBadge() {
    const cartBtns = document.querySelectorAll('.nav-icon-btn[title="Cart"]');
    cartBtns.forEach(btn => {
        let badge = btn.querySelector('.cart-badge');
        if (cart.length > 0) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'cart-badge';
                btn.style.position = 'relative';
                btn.appendChild(badge);
            }
            badge.textContent = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
        } else if (badge) {
            badge.remove();
        }
    });
}

// ─── TOAST NOTIFICATION ───────────────────────────────────
function showToast(message) {
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// ─── SIDE PANEL CLOSE ─────────────────────────────────────
function closeSidePanel(id) {
    const panel = document.getElementById(id);
    if (panel) {
        panel.classList.remove('open');
        setTimeout(() => { panel.remove(); document.body.style.overflow = ''; }, 400);
    }
}

// ─── DEBOUNCE ─────────────────────────────────────────────
function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

// ─── SCROLL REVEAL ────────────────────────────────────────
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

    if (!reveals.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach(el => observer.observe(el));
}

// ─── HERO PARALLAX ────────────────────────────────────────
function initHeroParallax() {
    const hero = document.getElementById('main-hero');
    if (!hero) return;

    hero.classList.add('in-view');

    const bgImg = hero.querySelector('.hero-bg img');
    if (!bgImg) return;

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        const heroH = hero.offsetHeight;
        if (scrollY < heroH) {
            const parallax = scrollY * 0.35;
            bgImg.style.transform = `scale(1.1) translateY(${parallax}px)`;
        }
    }, { passive: true });
}

// ─── SLIDESHOW ────────────────────────────────────────────
function initSlideshow() {
    const slideshow = document.getElementById('hero-slideshow');
    if (!slideshow) return;

    const slides = slideshow.querySelectorAll('.slide');
    const dotsContainer = document.getElementById('slide-dots');
    const counter = document.getElementById('slide-counter');
    let current = 0;
    let interval;

    // Create dots
    slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = `slide-dot ${i === 0 ? 'active' : ''}`;
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    });

    function goToSlide(index) {
        slides[current].classList.remove('active');
        dotsContainer.children[current].classList.remove('active');
        current = index;
        slides[current].classList.add('active');
        dotsContainer.children[current].classList.add('active');
        counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }

    function nextSlide() {
        goToSlide((current + 1) % slides.length);
    }

    function startAutoplay() {
        interval = setInterval(nextSlide, 5000);
    }

    function stopAutoplay() {
        clearInterval(interval);
    }

    slideshow.addEventListener('mouseenter', stopAutoplay);
    slideshow.addEventListener('mouseleave', startAutoplay);

    startAutoplay();
}

// ─── MARQUEE ──────────────────────────────────────────────
function populateMarquee(products) {
    const marquee = document.getElementById('homepage-marquee');
    if (!marquee) return;

    const gallery = products
        .filter(p => !p.image.toLowerCase().endsWith('.heic'))
        .sort(() => 0.5 - Math.random())
        .slice(0, 16);

    let html = '';
    gallery.forEach(pic => {
        html += `<div class="marquee-item"><img src="${pic.image}" alt="${pic.name}" loading="lazy"></div>`;
    });

    // Duplicate for seamless loop
    marquee.innerHTML = html + html;
}

// ─── PRODUCT CARD RENDERER ───────────────────────────────
function createProductCard(prod) {
    const card = document.createElement('a');
    card.href = `product.html?id=${prod.id}`;
    card.className = 'product-card reveal';

    card.innerHTML = `
        <div class="product-img-wrapper">
            <img src="${prod.image}" alt="${prod.name}" loading="lazy">
            <div class="product-img-overlay"></div>
            <button class="quick-view-btn" onclick="event.preventDefault(); window.location.href='product.html?id=${prod.id}'">View Details</button>
        </div>
        <div class="product-meta">
            <h3>${prod.name}</h3>
            <p class="price">${prod.price_str}</p>
        </div>
    `;

    return card;
}

// ─── HOMEPAGE ─────────────────────────────────────────────
async function initHomePage() {
    dismissLoader();
    initNavigation();

    await fetchProducts();

    const grid = document.getElementById('homepage-featured-grid');
    const shuffled = [...allProducts]
        .filter(p => !p.image.toLowerCase().endsWith('.heic'))
        .sort(() => 0.5 - Math.random());

    // Render featured products
    if (grid) {
        const featured = shuffled.slice(0, 8);
        grid.innerHTML = '';
        featured.forEach((prod, i) => {
            const card = createProductCard(prod);
            card.style.setProperty('--i', i);
            grid.appendChild(card);
        });
    }

    // Populate marquee
    populateMarquee(allProducts);

    // Init slideshow
    initSlideshow();

    // Init parallax
    initHeroParallax();

    // Init scroll reveals
    initScrollReveal();
}

// ─── COLLECTIONS PAGE ─────────────────────────────────────
async function initCollectionsPage() {
    dismissLoader();
    initNavigation();

    await fetchProducts();

    const urlParams = new URLSearchParams(window.location.search);
    const initialCategory = urlParams.get('category') || 'All';

    // Set title
    const titleEl = document.getElementById('collection-title');
    if (titleEl && initialCategory !== 'All') {
        titleEl.textContent = initialCategory;
    }

    setupFilters(initialCategory);
    renderGrid(getDisplayProducts(initialCategory));
    initScrollReveal();
}

function setupFilters(activeCategory) {
    const filterContainer = document.getElementById('filter-controls');
    if (!filterContainer) return;

    filterContainer.innerHTML = '';
    const categories = ['All', ...new Set(allProducts.map(p => p.category))];

    categories.forEach(category => {
        const btn = document.createElement('button');
        btn.className = `filter-btn ${category === activeCategory ? 'active' : ''}`;
        btn.textContent = category;

        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const titleEl = document.getElementById('collection-title');
            if (titleEl) titleEl.textContent = category === 'All' ? 'All Collections' : category;

            const url = new URL(window.location);
            if (category === 'All') {
                url.searchParams.delete('category');
            } else {
                url.searchParams.set('category', category);
            }
            window.history.pushState({}, '', url);

            renderGrid(getDisplayProducts(category));
            setTimeout(initScrollReveal, 50);
        });

        filterContainer.appendChild(btn);
    });
}

function getDisplayProducts(category) {
    let filtered = category === 'All'
        ? allProducts.filter(p => !p.image.toLowerCase().endsWith('.heic'))
        : allProducts.filter(p => p.category === category && !p.image.toLowerCase().endsWith('.heic'));

    if (category === 'All') {
        const shuffled = [...filtered].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 32);
    }
    return filtered;
}

function renderGrid(products) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    grid.innerHTML = '';

    if (products.length === 0) {
        grid.innerHTML = '<p style="text-align: center; grid-column: 1/-1; color: var(--white-40); padding: 4rem;">No exclusive pieces in this collection currently.</p>';
        return;
    }

    products.forEach((prod, i) => {
        const card = createProductCard(prod);
        card.style.setProperty('--i', i % 8);
        grid.appendChild(card);
    });
}

// ─── PRODUCT DETAIL PAGE ──────────────────────────────────
async function initProductPage() {
    dismissLoader();
    initNavigation();

    await fetchProducts();

    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    const product = allProducts.find(p => p.id === productId);

    if (product) {
        document.getElementById('detail-image').src = product.image;
        document.getElementById('detail-title').textContent = product.name;
        document.getElementById('detail-price').textContent = product.price_str;
        document.getElementById('detail-size').textContent = product.size;
        document.getElementById('detail-cat').textContent = product.category;
        document.title = `${product.name} — Loox Art Hub`;

        // Wire up add to cart button
        const cartBtn = document.getElementById('add-to-cart-btn');
        if (cartBtn) {
            cartBtn.addEventListener('click', () => {
                addToCart(product.id);
                cartBtn.textContent = '✓ ADDED TO CART';
                cartBtn.style.background = '#2a7a4e';
                cartBtn.style.borderColor = '#2a7a4e';
                setTimeout(() => {
                    cartBtn.textContent = 'ADD TO CART →';
                    cartBtn.style.background = '';
                    cartBtn.style.borderColor = '';
                }, 2000);
            });
        }

        // Render related products
        renderRelatedProducts(product);
    } else {
        document.getElementById('detail-title').textContent = "Product not found";
    }

    initScrollReveal();
}

function renderRelatedProducts(currentProduct) {
    const grid = document.getElementById('related-grid');
    if (!grid) return;

    const related = allProducts
        .filter(p => p.id !== currentProduct.id && !p.image.toLowerCase().endsWith('.heic'))
        .sort(() => 0.5 - Math.random())
        .slice(0, 4);

    related.forEach((prod, i) => {
        const card = createProductCard(prod);
        card.style.setProperty('--i', i);
        grid.appendChild(card);
    });
}

// ─── GENERIC PAGE INIT ────────────────────────────────────
async function initGenericPage() {
    dismissLoader();
    initNavigation();
    await fetchProducts();
    initScrollReveal();
}

// ─── CONTACT FORM ─────────────────────────────────────────
async function initContactPage() {
    dismissLoader();
    initNavigation();
    await fetchProducts();
    initScrollReveal();

    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('.add-to-cart-btn');
            if (btn) {
                btn.textContent = '✓ MESSAGE SENT';
                btn.style.background = '#2a7a4e';
                btn.style.borderColor = '#2a7a4e';
                setTimeout(() => {
                    btn.textContent = 'SEND MESSAGE →';
                    btn.style.background = '';
                    btn.style.borderColor = '';
                    form.reset();
                }, 3000);
            }
        });
    }
}
