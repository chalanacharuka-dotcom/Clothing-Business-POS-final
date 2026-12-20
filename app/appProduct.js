let productList = JSON.parse(localStorage.getItem("productList")) || [];

// Convert + shrink image to a small Base64 string
function imageToBase64(file, maxSize = 400) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
            const img = new Image();
            img.onerror = reject;
            img.onload = () => {
                const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
                const canvas = document.createElement("canvas");
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", 0.7));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

// Live preview when an image is chosen
const imageInput = document.getElementById("productImage");
if (imageInput) {
    imageInput.addEventListener("change", async function () {
        const file = this.files[0];
        if (!file) return;
        const preview = document.getElementById("imagePreview");
        preview.src = await imageToBase64(file);
        preview.hidden = false;
    });
}

// Save product
async function AddProductOnAction(event) {
    event.preventDefault();

    const file = document.getElementById("productImage").files[0];
    const image = file ? await imageToBase64(file) : "";

    const product = {
        name: document.getElementById("pname").value,
        category: document.getElementById("pcategory").value,
        price: Number(document.getElementById("pprice").value),
        size: document.getElementById("psize").value,
        image: image
    };

    productList.push(product);

    try {
        localStorage.setItem("productList", JSON.stringify(productList));
    } catch (e) {
        productList.pop(); // storage full, undo
        alert("Storage full. Try a smaller image or delete some products.");
        return;
    }

    document.getElementById("add-product-form").reset();
    document.getElementById("imagePreview").hidden = true;
    showProducts();
}

// Display products
function showProducts() {
    const container = document.getElementById("productContainer");
    if (!container) return;

    container.innerHTML = "";

    productList.forEach((p, index) => {
        container.innerHTML += `
            <div class="product-card">
                <img src="${p.image || ''}" alt="${p.name}" width="150">
                <h3>${p.name}</h3>
                <p>${p.category} | Size ${p.size}</p>
                <p>Rs. ${p.price}</p>
                <button type="button" onclick="deleteProduct(${index})">Delete</button>
            </div>`;
    });
}

// Delete product
function deleteProduct(index) {
    productList.splice(index, 1);
    localStorage.setItem("productList", JSON.stringify(productList));
    showProducts();
}

showProducts(); // run on page load

const grid = document.querySelector(".catalog-grid");

// Safe text for HTML (product names are typed by the user)
function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// 1. Show products added from the Manage Products form
const savedProducts = JSON.parse(localStorage.getItem("productList")) || [];

savedProducts.forEach(p => {
    grid.insertAdjacentHTML("beforeend", `
        <article class="product-card">
            <img src="${p.image || 'img/placeholder.jpeg'}" alt="${escapeHtml(p.name)}">
            <h3>${escapeHtml(p.name)}</h3>
            <p>Rs.${p.price}</p>
            <button class="addtocart" type="button">Add to cart</button>
        </article>`);
});

// 2. Add to cart: one listener covers old AND new cards
grid.addEventListener("click", function (e) {
    const btn = e.target.closest(".addtocart");
    if (!btn) return;

    const card = btn.closest(".product-card");
    const item = {
        name: card.querySelector("h3").textContent,
        price: Number(card.querySelector("p").textContent.replace(/[^\d.]/g, "")),
        image: card.querySelector("img").getAttribute("src"),
        qty: 1
    };

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existing = cart.find(c => c.name === item.name);
    if (existing) {
        existing.qty++;
    } else {
        cart.push(item);
    }
    localStorage.setItem("cart", JSON.stringify(cart));

    btn.textContent = "Added ✓";
    setTimeout(() => (btn.textContent = "Add to cart"), 1000);
});

