// ===== Product Catalog & Shared Storage Keys =====
const THEME_KEY = 'theme';
const CART_KEY = 'threadline_cart';
const SHIPPING_FEE = 60;
const FREE_SHIPPING_THRESHOLD = 1500;
const PROMO_CODES = {
  THREAD10: 0.10,
  WELCOME10: 0.10,
  SAVE15: 0.15
};



const formatCurrency = (amount) => `EGP ${Number(amount || 0).toLocaleString('en-US')}`;

const findProductById = (id) => PRODUCT_CATALOG.find((item) => item.id === id);
const findProductByName = (name) =>
  PRODUCT_CATALOG.find((item) => item.name.toLowerCase() === (name || '').trim().toLowerCase());

// ===== Storage Helpers =====
const readStorage = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Keep in-memory behavior working when storage is unavailable.
  }
};

const readCart = () => {
  const raw = readStorage(CART_KEY);
  if (raw === null) {
    return DEFAULT_CART_ITEMS.map((item) => ({ ...item }));
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveCart = (cart) => {
  writeStorage(CART_KEY, JSON.stringify(cart));
  updateNavbarCartCount(cart);
};

const addToCart = ({ id, name, price, size = 'M', color = '', qty = 1, image }) => {
  const cart = readCart();
  const normalizedQty = Math.max(1, Math.min(10, Number(qty) || 1));
  const normalizedSize = size || 'M';
  const normalizedColor = color || '';

  const existing = cart.find(
    (item) =>
      item.id === id &&
      item.size === normalizedSize &&
      (item.color || '') === normalizedColor
  );

  if (existing) {
    existing.qty = Math.min(10, existing.qty + normalizedQty);
  } else {
    cart.push({
      id,
      name,
      price: Number(price) || 0,
      size: normalizedSize,
      color: normalizedColor,
      qty: normalizedQty,
      image: image || 'images/classic-white-tee-80x96.jpg'
    });
  }

  saveCart(cart);
  return cart;
};

const updateNavbarCartCount = (cart = readCart()) => {
  const totalCount = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  const cartLinks = document.querySelectorAll('.navbar__links a[href="cart.html"]');
  cartLinks.forEach((link) => {
    link.textContent = totalCount > 0 ? `Cart (${totalCount})` : 'Cart';
    link.setAttribute('aria-label', totalCount > 0 ? `Cart, ${totalCount} items` : 'Cart');
  });
};

// ===== Theme Toggle =====
const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');

const savedTheme = readStorage(THEME_KEY);
if (savedTheme === 'light' || savedTheme === 'dark') {
  root.setAttribute('data-theme', savedTheme);
}

const updateThemeToggle = () => {
  if (!themeToggle) return;
  const isDark = root.getAttribute('data-theme') === 'dark';
  themeToggle.textContent = isDark ? 'Light mode' : 'Dark mode';
  themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
  themeToggle.setAttribute('aria-pressed', String(isDark));
};

updateThemeToggle();
updateNavbarCartCount();

themeToggle?.addEventListener('click', () => {
  const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', nextTheme);
  writeStorage(THEME_KEY, nextTheme);
  updateThemeToggle();
});

// ===== Home: Category Gallery & Footer Shop Links =====
document.querySelectorAll('.gallery__item').forEach((item) => {
  const label = item.querySelector('.gallery__label')?.textContent.trim();
  if (label) {
    item.href = `shop.html?category=${encodeURIComponent(label)}`;
  }
});

document.querySelectorAll('.footer__col a[href="shop.html"]').forEach((link) => {
  const text = link.textContent.trim();
  const categoryMap = {
    'T-shirts': 'T-Shirts',
    Hoodies: 'Hoodies',
    Pants: 'Pants',
    Jackets: 'Jackets'
  };
  if (categoryMap[text]) {
    link.href = `shop.html?category=${encodeURIComponent(categoryMap[text])}`;
  }
});

// ===== Home: Reviews Carousel =====
const reviewList = document.querySelector('.reviews__list');
const reviewCards = reviewList ? Array.from(reviewList.querySelectorAll('.review')) : [];
const reviewDots = Array.from(document.querySelectorAll('.reviews__dots .dot'));
const previousReviews = document.querySelector('.arrow--prev');
const nextReviews = document.querySelector('.arrow--next');

const setActiveReviewDot = (activeIndex) => {
  reviewDots.forEach((dot, index) => {
    dot.classList.toggle('is-active', index === activeIndex);
    dot.setAttribute('aria-current', index === activeIndex ? 'true' : 'false');
  });
};

if (reviewList && reviewCards.length && reviewDots.length) {
  setActiveReviewDot(0);

  previousReviews?.addEventListener('click', () => {
    reviewList.scrollBy({ left: -reviewList.clientWidth, behavior: 'smooth' });
  });

  nextReviews?.addEventListener('click', () => {
    reviewList.scrollBy({ left: reviewList.clientWidth, behavior: 'smooth' });
  });

  reviewDots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      const card = reviewCards[index];
      if (card) {
        reviewList.scrollTo({
          left: card.offsetLeft - reviewList.offsetLeft,
          behavior: 'smooth'
        });
      }
    });
  });

  reviewList.addEventListener('scroll', () => {
    const maxScroll = reviewList.scrollWidth - reviewList.clientWidth;
    if (maxScroll > 0 && reviewList.scrollLeft >= maxScroll - 5) {
      setActiveReviewDot(reviewDots.length - 1);
      return;
    }

    let activeIndex = 0;
    reviewCards.forEach((card, index) => {
      const cardLeft = card.offsetLeft - reviewList.offsetLeft;
      if (cardLeft <= reviewList.scrollLeft + 10) activeIndex = index;
    });
    setActiveReviewDot(Math.min(activeIndex, reviewDots.length - 1));
  }, { passive: true });
}

// ===== Home: Style Notes Interactive Slider =====
const styleSlider = document.querySelector('.slider');
if (styleSlider) {
  const prevFigure = styleSlider.querySelector('.slider__side--prev');
  const nextFigure = styleSlider.querySelector('.slider__side--next');
  const prevImg = prevFigure?.querySelector('img');
  const mainImg = styleSlider.querySelector('.slider__main img');
  const nextImg = nextFigure?.querySelector('img');
  const sliderTitle = styleSlider.querySelector('.slider__title');
  const sliderLine = styleSlider.querySelector('.slider__line');
  const sliderHandle = styleSlider.querySelector('.slider__handle');

  const slides = [
    {
      title: 'Everyday Layers',
      src: mainImg?.getAttribute('src') || 'images/featured-slide-672x470.jpg',
      alt: mainImg?.getAttribute('alt') || 'Model wearing a black bomber jacket'
    },
    {
      title: 'Relaxed Denim',
      src: nextImg?.getAttribute('src') || 'images/next-160x330.jpg',
      alt: nextImg?.getAttribute('alt') || 'Model wearing a light denim jacket'
    },
    {
      title: 'Casual Staples',
      src: prevImg?.getAttribute('src') || 'images/prev-160x330.jpg',
      alt: prevImg?.getAttribute('alt') || 'Casual denim outfit'
    }
  ];

  let currentSlide = 0;

  const renderSlide = () => {
    const prevIndex = (currentSlide - 1 + slides.length) % slides.length;
    const nextIndex = (currentSlide + 1) % slides.length;

    if (mainImg) {
      mainImg.src = slides[currentSlide].src;
      mainImg.alt = slides[currentSlide].alt;
    }
    if (sliderTitle) {
      sliderTitle.textContent = slides[currentSlide].title;
    }
    if (prevImg) {
      prevImg.src = slides[prevIndex].src;
      prevImg.alt = slides[prevIndex].alt;
    }
    if (nextImg) {
      nextImg.src = slides[nextIndex].src;
      nextImg.alt = slides[nextIndex].alt;
    }
    if (sliderHandle && sliderLine) {
      const positions = [150, 420, 690];
      sliderHandle.style.left = `${positions[currentSlide]}px`;
    }
  };

  const stepSlide = (delta) => {
    currentSlide = (currentSlide + delta + slides.length) % slides.length;
    renderSlide();
  };

  [
    { el: prevFigure, delta: -1, label: 'Previous style slide' },
    { el: nextFigure, delta: 1, label: 'Next style slide' }
  ].forEach(({ el, delta, label }) => {
    if (!el) return;
    el.style.cursor = 'pointer';
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', label);
    el.addEventListener('click', () => stepSlide(delta));
    el.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        stepSlide(delta);
      }
    });
  });
}

// ===== Link Product Cards to Specific Product Details =====
document.querySelectorAll('.product-card').forEach((card) => {
  const nameEl = card.querySelector('.product-card__name');
  const linkEl = card.querySelector('a');
  const product = findProductByName(nameEl?.textContent);
  if (product && linkEl) {
    linkEl.href = `product.html?product=${encodeURIComponent(product.id)}`;
    card.dataset.productId = product.id;
    card.dataset.sizes = product.sizes.join(',');
  }
});

// ===== Home Page: Load Featured Products from API =====
const homeFeaturedGrid = document.getElementById('home-featured-grid');
if (homeFeaturedGrid) {
  (async () => {
    try {
      const response = await fetch('http://localhost:3000/api/products');
      if (!response.ok) throw new Error('Failed to load featured products');
      const items = await response.json();
      homeFeaturedGrid.innerHTML = '';

      items.slice(0, 4).forEach((product) => {
        const card = document.createElement('article');
        card.className = 'product-card';
        card.innerHTML = `
          <a href="product.html?product=${encodeURIComponent(product.id)}" class="product-card__link">
            <img src="${product.image}" width="280" height="340" alt="${product.name}" class="product-card__img">
            <h3 class="product-card__name">${product.name}</h3>
          </a>
          <p class="product-card__cat">${product.category}</p>
          <p class="product-card__price">${formatCurrency(product.price)}</p>
        `;
        homeFeaturedGrid.appendChild(card);
      });
    } catch (error) {
      console.error('Error loading featured products:', error);
      homeFeaturedGrid.innerHTML = '<p>Unable to load featured pieces right now.</p>';
    }
  })();
}

// ===== Shop Page: Search, Category/Size/Price Filters, Sort & Add to Cart =====
const shopForm = document.querySelector('.filters__form');
const productGrid = document.querySelector('.shop .product-grid');


if (shopForm && productGrid) {

    // API URL
    const API_URL = "http://localhost:3000/api/products";

    // Get HTML elements
    const searchInput = document.getElementById("search");
    const sortSelect = document.getElementById("sort");
    const priceRange = document.getElementById("price-range");
    const priceOutput = document.getElementById("price-output");

    // Store products received from MongoDB
    let products = [];

    // 1. FETCH PRODUCTS FROM BACKEND

    const loadProducts = async () => {

        try {

            productGrid.innerHTML = "<p>Loading products...</p>";

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Failed to load products");
            }

            products = await response.json();

            // Display products
            displayProducts(products);

            // Apply filters and sorting
            applyShopControls();

        } catch (error) {

            console.error("Error loading products:", error);

            productGrid.innerHTML =
                "<p>Unable to load products. Please try again later.</p>";
        }
    };


    // 2. DISPLAY PRODUCTS

    const displayProducts = (items) => {

        productGrid.innerHTML = "";

        items.forEach((product) => {

            const card = document.createElement("article");

            card.className = "product-card";

            // Save product information in HTML attributes
            card.dataset.id = product.id;
            card.dataset.category = product.category;
            card.dataset.price = product.price;
            card.dataset.sizes = product.sizes.join(",");
            card.dataset.colors = product.colors.join(",");
            card.dataset.image = product.image;

            card.innerHTML = `
                <a href="product.html?product=${encodeURIComponent(product.id)}"
                   class="product-card__link">

                    <img
                        src="${product.image}"
                        width="280"
                        height="340"
                        alt="${product.name}"
                        class="product-card__img"
                    >

                    <h3 class="product-card__name">
                        ${product.name}
                    </h3>

                </a>

                <p class="product-card__cat">
                    ${product.category}
                </p>

                <p class="product-card__price">
                    EGP ${Number(product.price).toLocaleString("en-US")}
                </p>

                <button
                    type="button"
                    class="btn btn--primary btn--sm add-to-cart">
                    Add to cart
                </button>
            `;

            productGrid.appendChild(card);

        });

    };


    // 3. FILTER AND SORT PRODUCTS

    const applyShopControls = () => {

        const query = (searchInput?.value || "")
            .trim()
            .toLowerCase();

        const selectedCategories = Array.from(
            shopForm.querySelectorAll('input[name="cat"]:checked')
        ).map(input => input.value.toLowerCase());

        const selectedSizes = Array.from(
            shopForm.querySelectorAll('input[name="size"]:checked')
        ).map(input => input.value.toUpperCase());

        const maxPrice = Number(priceRange?.value || Infinity);

        if (priceOutput && priceRange) {
            priceOutput.value = priceRange.value;
        }

        // Filter products
        const filteredProducts = products.filter(product => {

            const matchesCategory =
                selectedCategories.length === 0 ||
                selectedCategories.includes(product.category.toLowerCase());

            const matchesSize =
                selectedSizes.length === 0 ||
                selectedSizes.some(size => product.sizes.includes(size));

            const matchesPrice =
                product.price <= maxPrice;

            const matchesSearch =
                product.name.toLowerCase().includes(query) ||
                product.category.toLowerCase().includes(query);

            return (
                matchesCategory &&
                matchesSize &&
                matchesPrice &&
                matchesSearch
            );

        });


        // Sort products
        const sortMode = sortSelect?.value || "Newest";

        if (sortMode === "Price: low to high") {

            filteredProducts.sort((a, b) => a.price - b.price);

        } else if (sortMode === "Price: high to low") {

            filteredProducts.sort((a, b) => b.price - a.price);

        }


        // Display filtered products
        displayProducts(filteredProducts);


        // Show message if no products found
        if (filteredProducts.length === 0) {

            productGrid.innerHTML =
                "<p class='shop__empty'>No products match your search. Try changing the filters.</p>";

        }

    };


    // 4. FILTER EVENTS

    shopForm.addEventListener("change", applyShopControls);

    shopForm.addEventListener("reset", () => {

        setTimeout(applyShopControls, 0);

    });

    searchInput?.addEventListener("input", applyShopControls);

    sortSelect?.addEventListener("change", applyShopControls);

    priceRange?.addEventListener("input", applyShopControls);


    // 5. ADD PRODUCT TO CART

    productGrid.addEventListener("click", (event) => {

        const button = event.target.closest(".add-to-cart");

        if (!button) return;

        const card = button.closest(".product-card");

        if (!card) return;

        const id = card.dataset.id;

        const product = products.find(item => item.id === id);

        if (!product) return;

        // Choose the first available size and color
        const selectedSize =
            product.sizes.includes(
                shopForm.querySelector('input[name="size"]:checked')?.value
            )
                ? shopForm.querySelector('input[name="size"]:checked').value
                : product.sizes[0];

        const selectedColor = product.colors[0];

        // Add product to cart
        addToCart({

            id: product.id,

            name: product.name,

            price: product.price,

            size: selectedSize,

            color: selectedColor,

            qty: 1,

            image: product.image

        });


        // Show success message
        button.textContent = "Added!";

        setTimeout(() => {

            button.textContent = "Add to cart";

        }, 1400);

    });


    // Pre-select category from URL
    const urlParams = new URLSearchParams(window.location.search);

    const initialCategory = urlParams.get("category");

    if (initialCategory) {

        const matchingInput = Array.from(
            shopForm.querySelectorAll('input[name="cat"]')
        ).find(input =>
            input.value.toLowerCase() === initialCategory.toLowerCase()
        );

        if (matchingInput) {
            matchingInput.checked = true;
        }

    }

    // 6. START

    loadProducts();

}

// ===== Product Details Page =====

const productPageSection = document.querySelector('.page--product .product');

if (productPageSection) {

  async function loadProductDetails() {

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get('product');

    const mainImg = productPageSection.querySelector('.product__main-img');
    const thumbsWrap = productPageSection.querySelector('.product__thumbs');
    const productNameEl = productPageSection.querySelector('.product__name');
    const productPriceEl = productPageSection.querySelector('.product__price');
    const productDescEl = productPageSection.querySelector('.product__desc');
    const breadcrumbNameEl = document.querySelector('.breadcrumb span');
    const productForm = productPageSection.querySelector('.product__form');

    // Check if product ID exists
    if (!requestedId) {
      if (productNameEl) {
        productNameEl.textContent = 'Product ID is missing';
      }
      return;
    }

    let activeProduct;

    // Fetch product from MongoDB through API
    try {
      const response = await fetch(
        `http://localhost:3000/api/products/${encodeURIComponent(requestedId)}`
      );

      if (!response.ok) {
        throw new Error('Product not found');
      }

      activeProduct = await response.json();

    } catch (error) {
      console.error('Error loading product:', error);

      if (productNameEl) {
        productNameEl.textContent = 'Unable to load product';
      }

      if (productDescEl) {
        productDescEl.textContent = 'Please try again later.';
      }

      return;
    }

    // Display product information
    document.title = `${activeProduct.name} | Threadline`;

    if (breadcrumbNameEl) {
      breadcrumbNameEl.textContent = activeProduct.name;
    }

    if (productNameEl) {
      productNameEl.textContent = activeProduct.name;
    }

    if (productPriceEl) {
      productPriceEl.textContent = formatCurrency(activeProduct.price);
    }

    if (productDescEl) {
      productDescEl.textContent = activeProduct.description;
    }

    // Display main product image
    if (mainImg) {
      mainImg.src = activeProduct.image;
      mainImg.alt = activeProduct.name;
    }

    // Hide thumbnails because the database currently stores one image
    if (thumbsWrap) {
      thumbsWrap.innerHTML = '';
      thumbsWrap.hidden = true;
      thumbsWrap.style.display = 'none';
    }

    // Generate Color and Size options
    if (productForm) {

      const fieldsets = productForm.querySelectorAll('fieldset.options');
      const colorFieldset = fieldsets[0];
      const sizeFieldset = fieldsets[1];

      // Colors
      if (colorFieldset && activeProduct.colors) {

        colorFieldset.innerHTML = '<legend>Color</legend>';

        activeProduct.colors.forEach((color, index) => {

          const label = document.createElement('label');
          const input = document.createElement('input');

          input.type = 'radio';
          input.name = 'color';
          input.value = color;

          if (index === 0) {
            input.checked = true;
          }

          label.append(input, ` ${color}`);
          colorFieldset.append(label);

        });
      }

      // Sizes
      if (sizeFieldset && activeProduct.sizes) {

        sizeFieldset.innerHTML = '<legend>Size</legend>';

        activeProduct.sizes.forEach((size, index) => {

          const label = document.createElement('label');
          const input = document.createElement('input');

          input.type = 'radio';
          input.name = 'size';
          input.value = size;

          if (
            size === 'M' ||
            (!activeProduct.sizes.includes('M') && index === 0)
          ) {
            input.checked = true;
          }

          label.append(input, ` ${size}`);
          sizeFieldset.append(label);

        });
      }
    }

    // Add to Cart
    if (productForm) {

      const feedback = document.createElement('p');

      feedback.setAttribute('role', 'status');
      feedback.style.fontSize = '13px';
      feedback.style.marginTop = '4px';
      feedback.hidden = true;

      productForm.append(feedback);

      productForm.addEventListener('submit', (event) => {

        event.preventDefault();

        const selectedColor =
          productForm.querySelector('input[name="color"]:checked')?.value || '';

        const selectedSize =
          productForm.querySelector('input[name="size"]:checked')?.value || '';

        const qtyInput = productForm.querySelector('input[name="qty"]');

        const qty = Math.max(
          1,
          Math.min(10, Number(qtyInput?.value) || 1)
        );

        if (qtyInput) {
          qtyInput.value = String(qty);
        }

        // Add product to cart
        addToCart({
          id: activeProduct.id,
          name: activeProduct.name,
          price: activeProduct.price,
          size: selectedSize,
          color: selectedColor,
          qty: qty,
          image: activeProduct.image
        });

        // Button feedback
        const submitBtn = productForm.querySelector('button[type="submit"]');

        if (submitBtn) {

          submitBtn.textContent = 'Added to cart!';

          window.clearTimeout(submitBtn._resetTimer);

          submitBtn._resetTimer = window.setTimeout(() => {
            submitBtn.textContent = 'Add to cart';
          }, 1500);

        }

        // Success message
        feedback.hidden = false;
        feedback.textContent =
          `Added ${qty} × ${activeProduct.name} to your cart.`;

      });
    }
  }

  loadProductDetails();

}

// ===== Cart & Checkout Page =====
const cartSection = document.querySelector('.page--cart .cart');
if (cartSection) {
  const cartTableBody = cartSection.querySelector('.cart-table tbody');
  const cartTable = cartSection.querySelector('.cart-table');
  const cartItemsWrap = cartSection.querySelector('.cart__items');
  const summaryList = cartSection.querySelector('.summary__list');
  const checkoutForm = cartSection.querySelector('.checkout');
  const promoInput = checkoutForm?.querySelector('input[name="promo"]');

  let appliedPromo = '';

  const emptyNotice = document.createElement('p');
  emptyNotice.textContent = 'Your cart is empty. Browse our clothing to add items.';
  emptyNotice.style.padding = '24px 0';
  emptyNotice.hidden = true;
  if (cartTable) cartTable.after(emptyNotice);

  let promoStatus = null;
  if (promoInput) {
    promoStatus = document.createElement('span');
    promoStatus.style.fontSize = '11px';
    promoStatus.style.fontWeight = '400';
    promoStatus.hidden = true;
    promoInput.parentElement?.append(promoStatus);
  }

  let checkoutStatus = null;
  if (checkoutForm) {
    checkoutStatus = document.createElement('div');
    checkoutStatus.setAttribute('role', 'status');
    checkoutStatus.style.marginTop = '12px';
    checkoutStatus.style.padding = '12px';
    checkoutStatus.style.border = '1px solid var(--line)';
    checkoutStatus.style.fontSize = '13px';
    checkoutStatus.hidden = true;
    checkoutForm.after(checkoutStatus);
  }

  const updateOrderSummary = (cart) => {
    if (!summaryList) return;

    const subtotal = cart.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
      0
    );
    const discountRate = PROMO_CODES[appliedPromo] || 0;
    const discountAmount = Math.round(subtotal * discountRate);
    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const shipping =
      subtotal === 0
        ? 0
        : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : SHIPPING_FEE;
    const total = discountedSubtotal + shipping;

    summaryList.innerHTML = '';

    const addSummaryRow = (label, value, isTotal = false) => {
      const row = document.createElement('div');
      if (isTotal) row.className = 'summary__total';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      row.append(dt, dd);
      summaryList.append(row);
    };

    addSummaryRow('Subtotal', formatCurrency(subtotal));
    if (discountAmount > 0) {
      addSummaryRow(`Discount (${appliedPromo})`, `- ${formatCurrency(discountAmount)}`);
    }
    addSummaryRow(
      'Shipping',
      subtotal === 0 ? formatCurrency(0) : shipping === 0 ? 'Free' : formatCurrency(shipping)
    );
    addSummaryRow('Total', formatCurrency(total), true);
  };

  const renderCart = () => {
    const cart = readCart();
    updateNavbarCartCount(cart);
    updateOrderSummary(cart);

    if (!cartTableBody || !cartTable) return;
    cartTableBody.innerHTML = '';

    const isEmpty = cart.length === 0;
    cartTable.hidden = isEmpty;
    emptyNotice.hidden = !isEmpty;

    const submitBtn = checkoutForm?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = isEmpty;

    if (isEmpty) return;

    cart.forEach((item, index) => {
      const tr = document.createElement('tr');
      tr.className = 'cart-row';

      // Product cell
      const itemTd = document.createElement('td');
      itemTd.className = 'cart-row__item';

      const img = document.createElement('img');
      img.src = item.image || 'images/classic-white-tee-80x96.jpg';
      img.width = 80;
      img.height = 96;
      img.alt = item.name;
      img.className = 'cart-row__img';

      const infoDiv = document.createElement('div');
      const link = document.createElement('a');
      link.href = `product.html?product=${encodeURIComponent(item.id)}`;
      link.textContent = item.name;
      const meta = document.createElement('p');
      meta.textContent = item.color ? `Size ${item.size} • ${item.color}` : `Size ${item.size}`;
      infoDiv.append(link, meta);
      itemTd.append(img, infoDiv);

      // Price cell
      const priceTd = document.createElement('td');
      priceTd.textContent = formatCurrency(item.price);

      // Quantity cell
      const qtyTd = document.createElement('td');
      const qtyInput = document.createElement('input');
      qtyInput.type = 'number';
      qtyInput.min = '1';
      qtyInput.max = '10';
      qtyInput.value = String(item.qty);
      qtyInput.setAttribute('aria-label', `Quantity for ${item.name}`);
      qtyInput.dataset.index = String(index);
      qtyTd.append(qtyInput);

      // Row total cell
      const totalTd = document.createElement('td');
      totalTd.className = 'cart-row__total';
      totalTd.textContent = formatCurrency(item.price * item.qty);

      // Remove cell
      const removeTd = document.createElement('td');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'link-btn';
      removeBtn.textContent = 'Remove';
      removeBtn.setAttribute('aria-label', `Remove ${item.name}`);
      removeBtn.dataset.index = String(index);
      removeTd.append(removeBtn);

      tr.append(itemTd, priceTd, qtyTd, totalTd, removeTd);
      cartTableBody.append(tr);
    });
  };

  cartTableBody?.addEventListener('input', (event) => {
    const qtyInput = event.target.closest('input[type="number"]');
    if (!qtyInput) return;

    const index = Number(qtyInput.dataset.index);
    const val = Number(qtyInput.value);
    if (!Number.isFinite(val) || val < 1) return;

    const clamped = Math.min(10, Math.floor(val));
    const cart = readCart();
    if (!cart[index]) return;

    cart[index].qty = clamped;
    saveCart(cart);

    const rowTotalCell = qtyInput.closest('tr')?.querySelector('.cart-row__total');
    if (rowTotalCell) {
      rowTotalCell.textContent = formatCurrency(cart[index].price * clamped);
    }
    updateOrderSummary(cart);
  });

  cartTableBody?.addEventListener('change', (event) => {
    const qtyInput = event.target.closest('input[type="number"]');
    if (!qtyInput) return;

    const index = Number(qtyInput.dataset.index);
    const cart = readCart();
    if (!cart[index]) return;

    const clamped = Math.max(1, Math.min(10, Math.floor(Number(qtyInput.value) || 1)));
    cart[index].qty = clamped;
    saveCart(cart);
    renderCart();
  });

  cartTableBody?.addEventListener('click', (event) => {
    const removeBtn = event.target.closest('.link-btn');
    if (!removeBtn) return;

    const index = Number(removeBtn.dataset.index);
    const cart = readCart();
    if (index < 0 || index >= cart.length) return;

    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
  });

  promoInput?.addEventListener('input', () => {
    const code = promoInput.value.trim().toUpperCase();
    if (!code) {
      appliedPromo = '';
      if (promoStatus) promoStatus.hidden = true;
      updateOrderSummary(readCart());
      return;
    }

    if (PROMO_CODES[code]) {
      appliedPromo = code;
      if (promoStatus) {
        promoStatus.hidden = false;
        promoStatus.textContent = `Promo applied (${Math.round(PROMO_CODES[code] * 100)}% off).`;
      }
    } else {
      appliedPromo = '';
      if (promoStatus) {
        promoStatus.hidden = false;
        promoStatus.textContent = 'Invalid promo code. Try THREAD10 or SAVE15.';
      }
    }
    updateOrderSummary(readCart());
  });

  
  checkoutForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const cart = readCart();

    if (cart.length === 0) return;

    const customerName =
      checkoutForm.querySelector('input[name="name"]')?.value.trim() || '';

    const phone =
      checkoutForm.querySelector('input[name="phone"]')?.value.trim() || '';

    const address =
      checkoutForm.querySelector('textarea[name="address"]')?.value.trim() || '';

    const paymentMethod =
      checkoutForm.querySelector('select[name="payment"]')?.value || '';

    const promoCode = appliedPromo || '';

    // Validate customer information
    if (!customerName || phone.replace(/\D/g, '').length < 8 || !address) {
      if (checkoutStatus) {
        checkoutStatus.hidden = false;
        checkoutStatus.textContent =
          'Please enter your full name, a valid phone number, and delivery address.';
      }
      return;
    }

    const submitBtn = checkoutForm.querySelector('button[type="submit"]');

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Placing order...';
      }

      if (checkoutStatus) {
        checkoutStatus.hidden = false;
        checkoutStatus.textContent = 'Sending your order...';
      }

      // Prepare order data
      const orderData = {
        customerName,
        phone,
        address,
        paymentMethod,
        promoCode,

        items: cart.map(item => ({
          id: item.id,
          qty: Number(item.qty),
          size: item.size,
          color: item.color
        }))
      };

      // Send order to backend
      const response = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to place order');
      }

      // Clear cart only after successful order creation
      saveCart([]);
      appliedPromo = '';

      if (promoStatus) {
        promoStatus.hidden = true;
      }

      renderCart();
      checkoutForm.reset();

      if (checkoutStatus) {
        checkoutStatus.hidden = false;
        checkoutStatus.innerHTML = '';

        const title = document.createElement('strong');
        title.textContent =
          `Order ${result.order.orderNumber} placed successfully!`;

        const details = document.createElement('p');
        details.style.marginTop = '6px';
        details.textContent =
          `Thank you, ${customerName}. Total: ${formatCurrency(result.order.total)}. Your order is now pending.`;

        checkoutStatus.append(title, details);
      }

      if (cartItemsWrap) {
        emptyNotice.textContent =
          'Your order has been placed. Want to keep browsing?';
      }

    } catch (error) {
      console.error('Checkout error:', error);

      if (checkoutStatus) {
        checkoutStatus.hidden = false;
        checkoutStatus.textContent =
          error.message || 'Something went wrong. Please try again.';
      }

    } finally {
      if (submitBtn) {
        submitBtn.disabled = readCart().length === 0;
        submitBtn.textContent = 'Place order';
      }
    }
  });


  renderCart();
}
