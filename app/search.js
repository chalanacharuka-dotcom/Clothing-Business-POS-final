// Search box for the catalog pages (index, shirts, pants, frocks, acces).
// Type to filter the product cards: matches name, category, size and price.
// Several words work too: "denim 2400" shows products matching both.
(function () {
    const input = document.getElementById("searchProduct");
    const button = document.getElementById("searchBtn");
    const grid = document.querySelector(".catalog-grid");
    if (!input || !grid) return;

    // "No products found" message (created here, so no extra HTML is needed)
    let noResults = document.getElementById("noResults");
    if (!noResults) {
        noResults = document.createElement("p");
        noResults.id = "noResults";
        noResults.className = "no-results";
        noResults.textContent = "No products found.";
        noResults.hidden = true;
        grid.insertAdjacentElement("afterend", noResults);
    }

    // The card does not print the category, so look it up by product name
    let categoryOf = {};
    try {
        (JSON.parse(localStorage.getItem("productList")) || []).forEach(function (p) {
            categoryOf[p.name] = p.category;
        });
    } catch (e) {
        categoryOf = {};
    }

    function searchProducts() {
        const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        let visible = 0;

        grid.querySelectorAll(".product-card").forEach(function (card) {
            const headings = card.querySelectorAll("h3");            // name, size
            const name = headings.length ? headings[0].textContent : "";
            const category = card.dataset.category || categoryOf[name.trim()] || "";
            const price = [...card.querySelectorAll("p")].map(p => p.textContent).join(" ");

            const text = ([...headings].map(h => h.textContent).join(" ") + " " + category + " " + price).toLowerCase();
            const match = words.every(word => text.includes(word));

            card.style.display = match ? "" : "none";
            if (match) visible++;
        });

        noResults.hidden = visible > 0;
    }

    input.addEventListener("input", searchProducts);       // live search while typing
    button.addEventListener("click", searchProducts);      // ⌕ button
    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            searchProducts();
        }
    });
})();
