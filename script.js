// Replace with your real restaurant WhatsApp number (country code + number, no + or spaces)
const WHATSAPP_NUMBER = '15552345678';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Preloader
window.addEventListener('load', () => {
    const preloader = document.querySelector('.preloader');

    if (preloader) {
        preloader.classList.add('loaded');

        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }
});

// 2. Live "Open Now" Status Indicator
function updateLiveStatus() {
    const statusEl = document.getElementById('liveStatus');
    if (!statusEl) return;

    const now = new Date();
    const day = now.getDay();
    const currentTime = now.getHours() + now.getMinutes() / 60;

    // Weekend days: Sunday (0), Friday (5), Saturday (6)
    const isWeekend = day === 0 || day === 5 || day === 6;

    // Get the previous day
    const previousDay = (day + 6) % 7;

    // Check whether the previous day was a weekend
    const previousDayIsWeekend =
        previousDay === 0 ||
        previousDay === 5 ||
        previousDay === 6;

    // Opening and closing times
    const openHour = 12;
    const closeHour = isWeekend ? 24.5 : 23;

    // Check if the restaurant is open during today's hours
    let isOpen = currentTime >= openHour &&
        currentTime < Math.min(closeHour, 24);

    // Check the extra 30 minutes after midnight
    if (currentTime < 0.5 && previousDayIsWeekend) {
        isOpen = true;
    }

    const textEl = statusEl.querySelector('.status-text');

    if (isOpen) {
        statusEl.classList.remove('closed');

        textEl.textContent =
            (isWeekend || (currentTime < 0.5 && previousDayIsWeekend))
                ? 'Open Now • Kitchen open until 12:30 AM'
                : 'Open Now • Kitchen open until 11:00 PM';
    } else {
        statusEl.classList.add('closed');
        textEl.textContent =
            'Currently Closed • Opens daily at 12:00 PM';
    }
}

updateLiveStatus();

// 3. Mobile Navigation Toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', isOpen);
    });

    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });

    document.addEventListener('click', (e) => {
        if (!menuToggle.contains(e.target) && !navLinks.contains(e.target)) {
            navLinks.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            navLinks.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

// 4. Scroll Reveal Animation
const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    revealElements.forEach((element) => {
        revealObserver.observe(element);
    });
} else {
    revealElements.forEach((element) => {
        element.classList.add('active');
    });
}

// 5. Scroll Progress, Navbar State, Parallax & Continuous Scroll Motion
const scrollProgress = document.getElementById('scrollProgress');
const navbar = document.getElementById('navbar');
const heroBg = document.getElementById('heroBg');
const menuGlow = document.querySelector('.menu-glow');
const menuSection = document.getElementById('menu');
const aboutImg = document.querySelector('.about-image img');
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-link');

let ticking = false;

function handleScroll() {
    const scrollY = window.scrollY;
    const viewportH = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight - viewportH;

    const progress = docHeight > 0
        ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100))
        : 0;

    if (scrollProgress) {
        scrollProgress.style.width = `${progress}%`;
    }

    if (navbar) {
        navbar.classList.toggle('scrolled', scrollY > 40);
    }

    if (!prefersReducedMotion) {
        if (heroBg && scrollY < viewportH) {
            heroBg.style.transform =
                `translate3d(0, ${scrollY * 0.25}px, 0)`;
        }

        if (menuGlow && menuSection) {
            const menuRect = menuSection.getBoundingClientRect();

            const menuProgress =
                (viewportH - menuRect.top) /
                (viewportH + menuRect.height);

            const clamped = Math.max(0, Math.min(1, menuProgress));

            menuGlow.style.transform =
                `translate3d(${clamped * -80}px, ${clamped * 90}px, 0)`;
        }

        if (aboutImg && aboutImg.parentElement) {
            const aboutRect = aboutImg.parentElement.getBoundingClientRect();

            if (aboutRect.top < viewportH && aboutRect.bottom > 0) {
                const ratio =
                    (viewportH - aboutRect.top) /
                    (viewportH + aboutRect.height);

                const offsetY = (ratio - 0.5) * 32;

                aboutImg.style.transform =
                    `scale(1.08) translate3d(0, ${offsetY}px, 0)`;
            }
        }
    }

    let currentSectionId = 'home';

    sections.forEach((section) => {
        if (scrollY >= section.offsetTop - 150) {
            currentSectionId = section.getAttribute('id');
        }
    });

    navItems.forEach((item) => {
        item.classList.toggle(
            'active',
            item.getAttribute('href') === `#${currentSectionId}`
        );
    });

    ticking = false;
}

window.addEventListener(
    'scroll',
    () => {
        if (!ticking) {
            requestAnimationFrame(handleScroll);
            ticking = true;
        }
    },
    { passive: true }
);

window.addEventListener('resize', handleScroll);

handleScroll();

// 6. Menu Category Filtering
const filterButtons = document.querySelectorAll('.filter-btn');
const menuCards = document.querySelectorAll('.menu-card');

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        filterButtons.forEach((btn) => btn.classList.remove('active'));
        button.classList.add('active');

        const selectedCategory = button.dataset.category;
        let visibleIndex = 0;

        menuCards.forEach((card) => {
            const matches =
                selectedCategory === 'all' ||
                card.dataset.category === selectedCategory;

            if (!matches) {
                card.classList.remove('is-visible');
                card.classList.add('hidden');
                card.style.transitionDelay = '0s';
                return;
            }

            card.classList.remove('hidden');
            card.classList.remove('is-visible');

            card.style.transitionDelay = `${visibleIndex * 0.08}s`;
            visibleIndex++;

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    card.classList.add('is-visible');
                });
            });
        });
    });
});
// 7. Toast Helper
const toast = document.getElementById('toast');
let toastTimer;

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2400);
}

// 8. Slide-Out Takeaway Cart
const cart = [];
const cartTrigger = document.getElementById('cartTrigger');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const cartClose = document.getElementById('cartClose');
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartSubtotalEl = document.getElementById('cartSubtotal');
const cartTaxEl = document.getElementById('cartTax');
const cartTotalEl = document.getElementById('cartTotal');
const clearCartBtn = document.getElementById('clearCartBtn');
const whatsappCheckoutBtn = document.getElementById('whatsappCheckoutBtn');

function openCart() {
    cartDrawer.classList.add('open');
    cartBackdrop.classList.add('open');
}

function closeCart() {
    cartDrawer.classList.remove('open');
    cartBackdrop.classList.remove('open');
}

cartTrigger.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

function addToCart(item) {
    const existing = cart.find((i) => i.id === item.id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...item, qty: 1 });
    }
    renderCart();
    showToast(`Added ${item.name} to your bag`);
}

function changeQty(id, delta) {
    const idx = cart.findIndex((i) => i.id === id);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    renderCart();
}

function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCountEl.textContent = totalItems;

    if (cart.length === 0) {
        cartItemsEl.innerHTML =
            '<p class="cart-empty">Your takeaway bag is empty. Add a sizzling dish to get started.</p>';
    } else {
        cartItemsEl.innerHTML = cart
            .map(
                (item) => `
        <div class="cart-item">
          <img src="${item.img}" alt="${item.name}" />
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <span>$${(item.price * item.qty).toFixed(2)}</span>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" data-id="${item.id}" data-delta="-1" aria-label="Decrease quantity">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-id="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `
            )
            .join('');
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    cartTaxEl.textContent = `$${tax.toFixed(2)}`;
    cartTotalEl.textContent = `$${total.toFixed(2)}`;
}

cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;
    changeQty(btn.dataset.id, Number(btn.dataset.delta));
});

clearCartBtn.addEventListener('click', () => {
    cart.length = 0;
    renderCart();
    showToast('Order bag cleared');
});

function openWhatsApp(message) {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
}

whatsappCheckoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        showToast('Add at least one dish before ordering');
        return;
    }
    const lines = cart.map(
        (item) => `- ${item.qty}x ${item.name} ($${(item.price * item.qty).toFixed(2)})`
    );
    const total = cartTotalEl.textContent;
    const message = `Hi Sizzlo! I'd like to place a takeaway order:\n${lines.join('\n')}\nTotal (incl. tax): ${total}`;
    openWhatsApp(message);
});

const whatsappFloat = document.getElementById('whatsappFloat');
whatsappFloat.addEventListener('click', (e) => {
    e.preventDefault();
    if (cart.length > 0) {
        whatsappCheckoutBtn.click();
    } else {
        openWhatsApp('Hi Sizzlo! I have a quick question about the menu or booking a table.');
    }
});

// 9. Dish Quick-View Modal & Card Add Buttons
const dishModal = document.getElementById('dishModal');
const modalClose = document.getElementById('modalClose');
const modalImg = document.getElementById('modalImg');
const modalDiet = document.getElementById('modalDiet');
const modalTitle = document.getElementById('modalTitle');
const modalPrice = document.getElementById('modalPrice');
const modalDesc = document.getElementById('modalDesc');
const modalSpice = document.getElementById('modalSpice');
const modalPortion = document.getElementById('modalPortion');
const modalAddBtn = document.getElementById('modalAddBtn');

let activeModalItem = null;

function openModalFromCard(card) {
    activeModalItem = {
        id: card.dataset.id,
        name: card.dataset.name,
        price: parseFloat(card.dataset.price),
        img: card.dataset.img,
    };

    modalImg.src = card.dataset.img;
    modalImg.alt = card.dataset.name;
    modalDiet.textContent = card.dataset.diet;
    modalTitle.textContent = card.dataset.name;
    modalPrice.textContent = `$${parseFloat(card.dataset.price).toFixed(2)}`;
    modalDesc.textContent = card.dataset.desc;
    modalSpice.textContent = card.dataset.spice;
    modalPortion.textContent = card.dataset.portion;

    dishModal.classList.add('open');
    dishModal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
    dishModal.classList.remove('open');
    dishModal.setAttribute('aria-hidden', 'true');
}

menuCards.forEach((card) => {
    const addBtn = card.querySelector('.add-cart-btn');
    addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart({
            id: card.dataset.id,
            name: card.dataset.name,
            price: parseFloat(card.dataset.price),
            img: card.dataset.img,
        });
    });

    card.addEventListener('click', () => openModalFromCard(card));
});

modalAddBtn.addEventListener('click', () => {
    if (activeModalItem) {
        addToCart(activeModalItem);
        closeModal();
    }
});

modalClose.addEventListener('click', closeModal);
dishModal.addEventListener('click', (e) => {
    if (e.target === dishModal) closeModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeCart();
    }
});

// 10. Auto-Sliding Guest Reviews
const reviewSlides = document.querySelectorAll('.review-slide');
const reviewDots = document.querySelectorAll('.review-dots .dot');
const prevReviewBtn = document.getElementById('prevReview');
const nextReviewBtn = document.getElementById('nextReview');

let currentReview = 0;
let reviewTimer;

function showReview(index) {
    if (reviewSlides.length === 0) return;

    currentReview = (index + reviewSlides.length) % reviewSlides.length;

    reviewSlides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentReview);
    });

    reviewDots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentReview);
    });
}

if (prevReviewBtn) {
    prevReviewBtn.addEventListener('click', () => {
        showReview(currentReview - 1);
    });
}

if (nextReviewBtn) {
    nextReviewBtn.addEventListener('click', () => {
        showReview(currentReview + 1);
    });
}

reviewDots.forEach((dot) => {
    dot.addEventListener('click', () => {
        showReview(Number(dot.dataset.index));
    });
});

if (!prefersReducedMotion && reviewSlides.length > 1) {
    reviewTimer = setInterval(() => {
        showReview(currentReview + 1);
    }, 5500);
}

// 11. Reservation Form & WhatsApp Booking

const dateInput = document.getElementById('reserveDate');
const reservationForm = document.getElementById('reservationForm');
const formMessage = document.getElementById('formMessage');
const whatsappReserveBtn = document.getElementById('whatsappReserveBtn');

// Set minimum reservation date to today's local date
function getLocalDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

dateInput.setAttribute('min', getLocalDate());

// Handle reservation form submission
reservationForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('guestName').value.trim();
    const date = dateInput.value;
    const time = document.getElementById('reserveTime').value;
    const guests = document.getElementById('guestCount').value;

    formMessage.textContent =
        `Thanks, ${name}! Your reservation request for ${guests} guests on ${date} at ${time} has been received. Our team will contact you to confirm.`;

    reservationForm.reset();

    // Keep the minimum date set after resetting the form
    dateInput.setAttribute('min', getLocalDate());
});

// Handle WhatsApp reservation button
whatsappReserveBtn.addEventListener('click', () => {
    const name = document.getElementById('guestName').value.trim() || 'Guest';
    const date = dateInput.value || 'upcoming date';
    const time = document.getElementById('reserveTime').value || 'evening';
    const guests = document.getElementById('guestCount').value || '2';

    const message =
        `Hi Sizzlo! I'd like to reserve a table:\n` +
        `Name: ${name}\n` +
        `Guests: ${guests}\n` +
        `Date: ${date}\n` +
        `Time: ${time}`;

    openWhatsApp(message);
});



// 12. Sizzlo Cursor Animation (Spotlight, Halo Ring & Ember Sparks)
(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (!canHover || prefersReducedMotion) return;

    // Create cursor elements
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';

    const ring = document.createElement('div');
    ring.className = 'cursor-ring';

    document.body.append(glow, ring);

    // Cursor positions
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let ringX = mouseX;
    let ringY = mouseY;

    let glowX = mouseX;
    let glowY = mouseY;

    let lastSparkTime = 0;
    let animationFrame = null;

    // Create ember sparks
    function spawnSpark(x, y) {
        const spark = document.createElement('span');
        spark.className = 'cursor-spark';

        const dx = (Math.random() - 0.5) * 28;
        const dy = -16 - Math.random() * 26;
        const size = 3 + Math.random() * 4;

        spark.style.width = `${ size } px`;
        spark.style.height = `${ size } px`;

        spark.style.setProperty('--x', `${ x - size / 2 } px`);
        spark.style.setProperty('--y', `${ y - size / 2 } px`);
        spark.style.setProperty('--dx', `${ dx } px`);
        spark.style.setProperty('--dy', `${ dy } px`);

        document.body.appendChild(spark);

        setTimeout(() => {
            spark.remove();
        }, 750);
    }

    // Smooth cursor animation
    function animateCursor() {
        ringX += (mouseX - ringX) * 0.22;
        ringY += (mouseY - ringY) * 0.22;

        glowX += (mouseX - glowX) * 0.1;
        glowY += (mouseY - glowY) * 0.1;

        const ringOffset = ring.classList.contains('is-hovering') ? 25 : 15;

        ring.style.transform =
            `translate3d(${ ringX - ringOffset}px, ${ ringY - ringOffset}px, 0)`;

        glow.style.transform =
            `translate3d(${ glowX - 160}px, ${ glowY - 160}px, 0)`;

        const ringDistance =
            Math.abs(mouseX - ringX) + Math.abs(mouseY - ringY);

        const glowDistance =
            Math.abs(mouseX - glowX) + Math.abs(mouseY - glowY);

        // Stop animation when the cursor has settled
        if (ringDistance > 0.1 || glowDistance > 0.1) {
            animationFrame = requestAnimationFrame(animateCursor);
        } else {
            animationFrame = null;
        }
    }

    // Start animation only when needed
    function startAnimation() {
        if (animationFrame === null) {
            animationFrame = requestAnimationFrame(animateCursor);
        }
    }

    // Mouse movement
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        glow.style.opacity = '1';
        ring.style.opacity = '1';

        startAnimation();

        // Limit spark creation
        const now = performance.now();

        if (now - lastSparkTime > 45) {
            spawnSpark(mouseX, mouseY);
            lastSparkTime = now;
        }
    });

    // Hide cursor effects when mouse leaves the window
    document.addEventListener('mouseleave', () => {
        glow.style.opacity = '0';
        ring.style.opacity = '0';

        ring.classList.remove('is-hovering');
    });

    // Interactive element hover effects
    const interactiveSelector = 'a, button, .menu-card, input, select';

    document.addEventListener('mouseover', (e) => {
        const entering = e.target.closest(interactiveSelector);
        const leaving = e.relatedTarget?.closest(interactiveSelector);

        if (entering && entering !== leaving) {
            ring.classList.add('is-hovering');
            startAnimation();
        }
    });

    document.addEventListener('mouseout', (e) => {
        const leaving = e.target.closest(interactiveSelector);
        const entering = e.relatedTarget?.closest(interactiveSelector);

        if (leaving && leaving !== entering && !entering) {
            ring.classList.remove('is-hovering');
            startAnimation();
        }
    });

})();