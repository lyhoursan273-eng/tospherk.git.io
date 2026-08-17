// ==========================================
// TELEGRAM BOT CONFIGURATION
// ==========================================
const TELEGRAM_BOT_TOKEN = "8649933066:AAG4pV5Y5wVjuYLpFvRpPvcXFOa_x0XdeKA";
const TELEGRAM_CHAT_ID = "6974250710";

// ==========================================
// STATE MANAGEMENT
// ==========================================
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let customerInfo = {};

// Banner Slider state
let currentSlide = 0;
let slideInterval = null;
const SLIDE_DELAY = 5000; // 5 seconds

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  if (typeof products !== "undefined") {
    renderProducts(products);
  }
  updateCartUI();
  initBannerSlider();
});

/* ==========================================================================
   AUTO-SCROLLING BANNER SLIDER
   ========================================================================== */
function initBannerSlider() {
  const track = document.getElementById("slider-track");
  const dotsContainer = document.getElementById("slider-dots");
  const wrapper = document.getElementById("slider-wrapper");

  if (!track || !dotsContainer) return;

  const slides = track.querySelectorAll(".slide");
  const totalSlides = slides.length;

  dotsContainer.innerHTML = "";
  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement("div");
    dot.classList.add("dot");
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  startAutoScroll();

  if (wrapper) {
    wrapper.addEventListener("mouseenter", stopAutoScroll);
    wrapper.addEventListener("mouseleave", startAutoScroll);
  }
}

function updateSlider() {
  const track = document.getElementById("slider-track");
  const dots = document.querySelectorAll(".slider-dots .dot");
  if (!track) return;

  const totalSlides = track.querySelectorAll(".slide").length;
  if (currentSlide >= totalSlides) currentSlide = 0;
  if (currentSlide < 0) currentSlide = totalSlides - 1;

  track.style.transform = `translateX(-${currentSlide * 100}%)`;

  dots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === currentSlide);
  });
}

function nextSlide() {
  currentSlide++;
  updateSlider();
}

function prevSlide() {
  currentSlide--;
  updateSlider();
}

function goToSlide(index) {
  currentSlide = index;
  updateSlider();
}

function startAutoScroll() {
  stopAutoScroll();
  slideInterval = setInterval(nextSlide, SLIDE_DELAY);
}

function stopAutoScroll() {
  if (slideInterval) clearInterval(slideInterval);
}

/* ==========================================================================
   PAGE NAVIGATION CONTROLS
   ========================================================================== */
function showPage(pageId) {
  document.querySelectorAll(".page-section").forEach(sec => {
    sec.classList.remove("active-page");
  });
  const target = document.getElementById(pageId);
  if (target) target.classList.add("active-page");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goHome() {
  showPage("home-page");
}

function openCartPage() {
  showPage("checkout-page");
}

/* ==========================================================================
   STORE & PRODUCT RENDERING
   ========================================================================== */
function saveCartToStorage() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function renderProducts(productList) {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  if (productList.length === 0) {
    grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 3rem 0;">No products match your search.</p>`;
    return;
  }

  grid.innerHTML = productList.map(product => `
    <div class="product-card">
      <img src="${product.image}" alt="${product.name}" onclick="showDetail(${product.id})">
      <h3>${product.name}</h3>
      <p class="price">$${product.price.toFixed(2)}</p>
      <div class="btn-group">
        <button class="primary-btn" onclick="addToCart(${product.id})">Add to Cart</button>
      </div>
    </div>
  `).join("");
}

function filterProducts() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput || typeof products === "undefined") return;

  const searchTerm = searchInput.value.toLowerCase();
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm) ||
    p.description.toLowerCase().includes(searchTerm)
  );
  renderProducts(filtered);
}

function showDetail(id) {
  if (typeof products === "undefined") return;
  const product = products.find(p => p.id === id);
  const detailBody = document.getElementById("detail-body");
  if (!product || !detailBody) return;

  detailBody.innerHTML = `
    <div class="detail-img-box">
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="full-detail-info">
      <span style="color: var(--primary); font-weight: 700; text-transform: uppercase; letter-spacing: 1px; font-size: 0.85rem;">Official Store Item</span>
      <h1>${product.name}</h1>
      <p class="detail-price">$${product.price.toFixed(2)}</p>
      <p class="detail-desc">${product.description}</p>
      <button class="primary-btn" style="padding: 1rem 2rem; font-size: 1.05rem;" onclick="addToCart(${product.id})">
        🛒 Add To Cart
      </button>
    </div>
  `;

  showPage("detail-page");
}

/* ==========================================================================
   CART OPERATIONS & CONTROLS (+ / -)
   ========================================================================== */
function addToCart(id) {
  if (typeof products === "undefined") return;
  const product = products.find(p => p.id === id);
  if (!product) return;

  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCartUI();
}

function updateQuantity(id, change) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty += change;

  if (item.qty <= 0) {
    removeFromCart(id);
  } else {
    updateCartUI();
  }
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
}

function updateCartUI() {
  saveCartToStorage();

  const cartCountEl = document.getElementById("cart-count");
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);

  if (cartCountEl) {
    cartCountEl.innerText = totalCount;
    cartCountEl.classList.remove("badge-pop");
    void cartCountEl.offsetWidth;
    cartCountEl.classList.add("badge-pop");
  }

  const cartContainer = document.getElementById("cart-items");

  if (cartContainer) {
    if (cart.length === 0) {
      cartContainer.innerHTML = `
        <div class="empty-cart-view">
          <span style="font-size: 2.5rem;">🛒</span>
          <p>Your shopping cart is empty.</p>
        </div>`;
    } else {
      cartContainer.innerHTML = cart.map(item => {
        const itemSubtotal = item.price * item.qty;
        return `
          <div class="cart-item-card">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            
            <div class="cart-item-details">
              <h4 class="cart-item-title">${item.name}</h4>
              <p class="cart-item-unit-price">$${item.price.toFixed(2)} each</p>
            </div>

            <div class="qty-control">
              <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
              <span class="qty-number">${item.qty}</span>
              <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>

            <div class="cart-item-subtotal">
              <span>Subtotal</span>
              <strong>$${itemSubtotal.toFixed(2)}</strong>
            </div>

            <button class="delete-item-btn" onclick="removeFromCart(${item.id})" title="Remove item">
              🗑️
            </button>
          </div>
        `;
      }).join("");
    }
  }

  const totalSum = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  const subtotalEl = document.getElementById("cart-subtotal");
  const totalEl = document.getElementById("cart-total");
  const checkoutTotalEl = document.getElementById("checkout-total");

  if (subtotalEl) subtotalEl.innerText = totalSum.toFixed(2);
  if (totalEl) totalEl.innerText = totalSum.toFixed(2);
  if (checkoutTotalEl) checkoutTotalEl.innerText = totalSum.toFixed(2);
}

/* ==========================================================================
   CHECKOUT STEPS & TELEGRAM SUBMISSION
   ========================================================================== */
function goToPaymentStep(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Your cart is empty. Add products before checking out.");
    return;
  }

  customerInfo = {
    name: document.getElementById("cust-name").value.trim(),
    phone: document.getElementById("cust-phone").value.trim(),
    address: document.getElementById("cust-address").value.trim()
  };

  document.getElementById("shipping-step").classList.remove("active-step");
  document.getElementById("payment-step").classList.add("active-step");
}

function backToShipping() {
  document.getElementById("payment-step").classList.remove("active-step");
  document.getElementById("shipping-step").classList.add("active-step");
}

async function handlePaymentSubmit(event) {
  event.preventDefault();

  const receiptInput = document.getElementById("receipt-file");
  const errorMsg = document.getElementById("file-error-msg");
  const submitBtn = event.target.querySelector("button[type='submit']");

  if (!receiptInput.files || receiptInput.files.length === 0) {
    if (errorMsg) errorMsg.style.display = "block";
    return;
  }
  if (errorMsg) errorMsg.style.display = "none";

  // Build the Telegram order message
  const totalSum = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const itemsList = cart.map(i => `• ${i.name} (x${i.qty}) - $${(i.price * i.qty).toFixed(2)}`).join("\n");

  const captionMessage = 
`📦 *NEW ORDER RECEIVED*

👤 *Customer Details:*
• *Name:* ${customerInfo.name}
• *Phone:* ${customerInfo.phone}
• *Address:* ${customerInfo.address}

🛒 *Ordered Items:*
${itemsList}

💰 *Total Amount:* $${totalSum.toFixed(2)}`;

  // Construct multipart form data with receipt image and caption
  const formData = new FormData();
  formData.append("chat_id", TELEGRAM_CHAT_ID);
  formData.append("photo", receiptInput.files[0]);
  formData.append("caption", captionMessage);
  formData.append("parse_mode", "Markdown");

  try {
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerText = "Submitting Order...";
    }

    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`, {
      method: "POST",
      body: formData
    });

    const result = await response.json();

    if (!result.ok) {
      throw new Error(result.description || "Failed to notify Telegram bot.");
    }

    // Populate confirmation step data
    document.getElementById("confirm-cust-name").innerText = customerInfo.name;
    document.getElementById("confirm-cust-phone").innerText = customerInfo.phone;
    document.getElementById("confirm-cust-address").innerText = customerInfo.address;

    // Reset shopping cart state
    cart = [];
    localStorage.removeItem("cart");
    updateCartUI();

    // Show order success view
    document.getElementById("payment-step").classList.remove("active-step");
    document.getElementById("success-step").classList.add("active-step");

    // Clear input fields
    document.getElementById("shipping-form").reset();
    document.getElementById("payment-form").reset();

  } catch (error) {
    console.error("Order submission failed:", error);
    alert(`Order submission failed: ${error.message || "Please check your network and try again."}`);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = "Confirm & Submit Order";
    }
  }
}