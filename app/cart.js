// ---------- Cart helpers ----------
function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const badge = document.getElementById("cartCount");
    if (!badge) return;
    const total = getCart().reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = total;
    badge.hidden = total === 0;
}

function addToCart(item) {
    const cart = getCart();
    const existing = cart.find(c => c.name === item.name);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...item, qty: 1 });
    }
    saveCart(cart);
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// ---------- Catalog page: Add to cart buttons ----------
const catalogGrid = document.querySelector(".catalog-grid");

if (catalogGrid) {
    // One listener covers hard-coded AND localStorage cards
    catalogGrid.addEventListener("click", function (e) {
        const btn = e.target.closest(".addtocart");
        if (!btn) return;

        const card = btn.closest(".product-card");
        const priceText = [...card.querySelectorAll("p")]
            .find(p => p.textContent.trim().startsWith("Rs")).textContent;
        const src = card.querySelector("img").getAttribute("src");

        addToCart({
            name: card.querySelector("h3").textContent,
            price: Number(priceText.match(/\d+(\.\d+)?/)[0]),
            // big Base64 images are not copied into the cart (looked up later)
            image: src.startsWith("data:") ? "" : src
        });

        btn.textContent = "Added ✓";
        btn.classList.add("added");
        setTimeout(function () {
            btn.textContent = "Add to cart";
            btn.classList.remove("added");
        }, 1000);
    });
}

// ---------- Cart page ----------
const cartItemsBox = document.getElementById("cartItems");

function itemImage(item) {
    if (item.image) return item.image;
    const products = JSON.parse(localStorage.getItem("productList")) || [];
    const match = products.find(p => p.name === item.name);
    return (match && match.image) || "img/placeholder.jpeg";
}

function renderCart() {
    const cart = getCart();
    const summary = document.getElementById("cartSummary");
    const emptyMsg = document.getElementById("emptyCart");

    cartItemsBox.innerHTML = "";
    emptyMsg.hidden = cart.length > 0;
    summary.hidden = cart.length === 0;

    let total = 0;

    cart.forEach(function (item, index) {
        total += item.price * item.qty;
        cartItemsBox.insertAdjacentHTML("beforeend", `
            <div class="cart-item">
                <img src="${itemImage(item)}" alt="${escapeHtml(item.name)}">
                <div class="cart-info">
                    <h4>${escapeHtml(item.name)}</h4>
                    <p>Rs.${item.price}</p>
                </div>
                <div class="cart-qty">
                    <button type="button" data-action="minus" data-index="${index}">−</button>
                    <span>${item.qty}</span>
                    <button type="button" data-action="plus" data-index="${index}">+</button>
                </div>
                <p class="cart-line-total">Rs.${item.price * item.qty}</p>
                <button type="button" class="remove-btn" data-action="remove" data-index="${index}">✕</button>
            </div>`);
    });

    document.getElementById("cartTotal").textContent = total;
}

if (cartItemsBox) {
    cartItemsBox.addEventListener("click", function (e) {
        const btn = e.target.closest("button[data-action]");
        if (!btn) return;

        const cart = getCart();
        const i = Number(btn.dataset.index);

        if (btn.dataset.action === "plus") {
            cart[i].qty++;
        } else if (btn.dataset.action === "minus") {
            cart[i].qty--;
            if (cart[i].qty <= 0) cart.splice(i, 1);
        } else if (btn.dataset.action === "remove") {
            cart.splice(i, 1);
        }

        saveCart(cart);
        renderCart();
    });

    document.getElementById("clearCartBtn").addEventListener("click", function () {
        saveCart([]);
        renderCart();
    });

    document.getElementById("checkoutBtn").addEventListener("click", function () {
        const cart = getCart();
        if (cart.length === 0) return;

        const orders = JSON.parse(localStorage.getItem("orderList")) || [];
        orders.push({
            date: new Date().toLocaleString(),
            items: cart.map(({ name, price, qty }) => ({ name, price, qty })),
            total: cart.reduce((sum, c) => sum + c.price * c.qty, 0)
        });
        localStorage.setItem("orderList", JSON.stringify(orders));

        saveCart([]);
        renderCart();
        alert("Order placed. Thank you!");
    });

    renderCart();
}

updateCartCount(); // show the badge number on page load