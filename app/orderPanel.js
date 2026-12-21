
const money = n => "Rs." + Number(n).toFixed(2);

const opPanel = document.getElementById("orderPanel");

if (opPanel) {
    const opBar = document.getElementById("orderBar");
    const opOverlay = document.getElementById("orderOverlay");
    const opItems = document.getElementById("opItems");
    const opCustomer = document.getElementById("opCustomer");
    const opDiscountSelect = document.getElementById("opDiscountSelect");

    // ---------- open / close ----------
    function openPanel() {
        opPanel.hidden = false;
        opOverlay.hidden = false;
        requestAnimationFrame(() => opPanel.classList.add("open"));
    }

    function closePanel() {
        opPanel.classList.remove("open");
        opOverlay.hidden = true;
        setTimeout(() => (opPanel.hidden = true), 250);
    }

    document.getElementById("orderBarBtn").addEventListener("click", openPanel);
    document.getElementById("opClose").addEventListener("click", closePanel);
    opOverlay.addEventListener("click", closePanel);

    // ---------- customers ----------
    function loadCustomers() {
        const customers = JSON.parse(localStorage.getItem("customerList")) || [];
        opCustomer.innerHTML =
            `<option value="">Walk-in customer</option>` +
            customers.map((c, i) =>
                `<option value="${i}">${escapeHtml(c.name)} (${escapeHtml(c.phoneNumber)})</option>`
            ).join("");
    }

    function selectedCustomer() {
        if (opCustomer.value === "") return { name: "Walk-in customer", phoneNumber: "" };
        const customers = JSON.parse(localStorage.getItem("customerList")) || [];
        return customers[Number(opCustomer.value)] || { name: "Walk-in customer", phoneNumber: "" };
    }

    // ---------- totals ----------
    function calcTotals(cart) {
        const subtotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
        const rate = Number(opDiscountSelect.value);
        const discount = subtotal * rate;
       
        return { subtotal, discount, total: subtotal - discount  };
    }

    function nextOrderNo() {
        const orders = JSON.parse(localStorage.getItem("orderList")) || [];
        return "#FR-" + new Date().getFullYear() + "-" + (1000 + orders.length + 1);
    }

    // ---------- render panel ----------
    function renderOrderPanel() {
        const cart = getCart();
        const count = cart.reduce((sum, c) => sum + c.qty, 0);
        const t = calcTotals(cart);

        opBar.hidden = cart.length === 0;
        document.getElementById("orderBarText").textContent =
            count + (count === 1 ? " item" : " items") + " · " + money(t.total);

        if (cart.length === 0 && !opPanel.hidden) closePanel();

        opItems.innerHTML = cart.map((item, i) => `
            <div class="op-item">
                <img src="${itemImage(item)}" alt="${escapeHtml(item.name)}">
                <div class="op-item-name">${escapeHtml(item.name)}</div>
                <div class="op-qty">
                    <button type="button" data-act="minus" data-i="${i}">−</button>
                    <span>${item.qty}</span>
                    <button type="button" data-act="plus" data-i="${i}">+</button>
                </div>
                <div class="op-price">${money(item.price * item.qty)}</div>
                <button type="button" class="op-remove" data-act="remove" data-i="${i}" aria-label="Remove">🗑</button>
            </div>`).join("");

        document.getElementById("opSubtotal").textContent = money(t.subtotal);
        document.getElementById("opDiscount").textContent = "-" + money(t.discount);
       
        document.getElementById("opTotal").textContent = money(t.total);
        document.getElementById("opOrderNo").textContent = nextOrderNo();
        document.getElementById("opPay").disabled = cart.length === 0;
    }

    opItems.addEventListener("click", function (e) {
        const btn = e.target.closest("button[data-act]");
        if (!btn) return;

        const cart = getCart();
        const i = Number(btn.dataset.i);

        if (btn.dataset.act === "plus") cart[i].qty++;
        if (btn.dataset.act === "minus") {
            cart[i].qty--;
            if (cart[i].qty <= 0) cart.splice(i, 1);
        }
        if (btn.dataset.act === "remove") cart.splice(i, 1);

        saveCart(cart);
        renderOrderPanel();
    });

    opDiscountSelect.addEventListener("change", renderOrderPanel);

    // ---------- build an order object ----------
    function buildOrder() {
        const cart = getCart();
        const t = calcTotals(cart);
        const customer = selectedCustomer();
        return {
            orderNo: document.getElementById("opOrderNo").textContent,
            date: new Date().toLocaleString(),
            customer: customer.name,
            phoneNumber: customer.phoneNumber,
            items: cart.map(({ name, price, qty }) => ({ name, price, qty })),
            discountLabel: opDiscountSelect.options[opDiscountSelect.selectedIndex].text,
            subtotal: t.subtotal,
            discount: t.discount,
            total: t.total
        };
    }

    // =====================================================
    //                      RECEIPT
    // =====================================================
    const receiptModal = document.createElement("div");
    receiptModal.id = "receiptModal";
    receiptModal.className = "receipt-modal";
    receiptModal.hidden = true;
    receiptModal.innerHTML = `
        <div class="receipt-box">
            <div id="receiptContent"></div>
            <div class="receipt-actions">
                <button type="button" id="receiptPrint">🖨 Print</button>
                <button type="button" id="receiptClose">Close</button>
            </div>
        </div>`;
    document.body.appendChild(receiptModal);

    function showReceipt(order) {
        const rows = order.items.map(item => `
            <tr>
                <td>${escapeHtml(item.name)}</td>
                <td class="r-num">${item.qty}</td>
                <td class="r-num">${money(item.price)}</td>
                <td class="r-num">${money(item.price * item.qty)}</td>
            </tr>`).join("");

        document.getElementById("receiptContent").innerHTML = `
            <div class="receipt-head">
                <h2>FashionRack</h2>
                <p>Thank you for shopping with us</p>
            </div>

            <div class="receipt-meta">
                <div><span>Order</span><span>${escapeHtml(order.orderNo)}</span></div>
                <div><span>Date</span><span>${escapeHtml(order.date)}</span></div>
                <div><span>Customer</span><span>${escapeHtml(order.customer)}</span></div>
                ${order.phoneNumber ? `<div><span>Phone</span><span>${escapeHtml(order.phoneNumber)}</span></div>` : ""}
            </div>

            <table class="receipt-table">
                <thead>
                    <tr><th>Item</th><th class="r-num">Qty</th><th class="r-num">Price</th><th class="r-num">Total</th></tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>

            <div class="receipt-totals">
                <div><span>Subtotal</span><span>${money(order.subtotal)}</span></div>
                <div><span>Discount${order.discount > 0 ? " (" + escapeHtml(order.discountLabel) + ")" : ""}</span><span>-${money(order.discount)}</span></div>
                
                <div class="receipt-grand"><span>TOTAL</span><span>${money(order.total)}</span></div>
            </div>

            <p class="receipt-foot">Exchange within 7 days with this receipt.</p>`;

        receiptModal.hidden = false;
    }

    window.showReceipt = showReceipt; // so other pages can reprint receipts

    document.getElementById("receiptClose").addEventListener("click", function () {
        receiptModal.hidden = true;
    });
    document.getElementById("receiptPrint").addEventListener("click", function () {
        window.print();
    });

    // ---------- Pay: save the order, then show the receipt ----------
    document.getElementById("opPay").addEventListener("click", function () {
        if (getCart().length === 0) return;

        const order = buildOrder();
        const orders = JSON.parse(localStorage.getItem("orderList")) || [];
        orders.push(order);
        localStorage.setItem("orderList", JSON.stringify(orders));

        saveCart([]);
        closePanel();
        renderOrderPanel();
        showReceipt(order);
    });

    // ---------- Hold ----------
    document.getElementById("opHold").addEventListener("click", function () {
        if (getCart().length === 0) return;

        const held = JSON.parse(localStorage.getItem("heldOrders")) || [];
        held.push({ ...buildOrder(), cart: getCart() });
        localStorage.setItem("heldOrders", JSON.stringify(held));

        saveCart([]);
        closePanel();
        renderOrderPanel();
        alert("Order put on hold.");
    });

    // ---------- Cancel ----------
    document.getElementById("opCancel").addEventListener("click", function () {
        if (getCart().length === 0) return closePanel();
        if (confirm("Cancel this order and empty the cart?")) {
            saveCart([]);
            closePanel();
            renderOrderPanel();
        }
    });

    // refresh the footer bar whenever "Add to cart" is clicked
    document.addEventListener("click", function (e) {
        if (e.target.closest(".addtocart")) renderOrderPanel();
    });

    loadCustomers();
    renderOrderPanel();
}