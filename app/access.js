const grid = document.querySelector(".catalog-grid");
const savedProducts = JSON.parse(localStorage.getItem("productList")) || [];

function accessOnAction() {
    savedProducts.forEach(function (p) {
        if (p.category === "Accessories & Outerwear") {
            grid.innerHTML += `
                <article class="product-card">
                    <img src="${p.image || 'img/placeholder.jpeg'}" alt="${p.name}">
                    <h3>${p.name}</h3>
                    <h3>${p.size}</h3>
                    <p>Rs.${p.price}</p>
                    <button class="addtocart" type="button">Add to cart</button>
                </article>`;
        }
    });
}

accessOnAction();