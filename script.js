
// ==========================================
// PRODUCT MANAGEMENT - COMMON FUNCTIONS
// ==========================================

// Get products from localStorage
function getProducts() {
    try {
        const data = JSON.parse(localStorage.getItem("products"));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

// Save products to localStorage
function saveProducts(products) {
    localStorage.setItem("products", JSON.stringify(products));
}

// Format price
function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Escape HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}


// ==========================================
// ADMIN PAGE FUNCTIONALITY
// ==========================================

const productForm = document.getElementById("productForm");

if (productForm) {

    const productId = document.getElementById("productId");
    const productName = document.getElementById("productName");
    const productQty = document.getElementById("productQty");
    const productPrice = document.getElementById("productPrice");

    const submitBtn = document.getElementById("submitBtn");
    const cancelBtn = document.getElementById("cancelBtn");
    const formTitle = document.getElementById("formTitle");

    const adminProductList = document.getElementById("adminProductList");
    const productCount = document.getElementById("productCount");

    let editingId = null;

    // Cancel Edit hidden by default
    cancelBtn.hidden = true;


    // Reset Form
    function resetForm() {

        editingId = null;

        productForm.reset();

        formTitle.textContent = "Add New Product";
        submitBtn.textContent = "+ Add Product";

        // Hide Cancel Edit button
        cancelBtn.hidden = true;
    }


    // Display Admin Products
    function displayAdminProducts() {

        const products = getProducts();

        productCount.textContent =
            products.length +
            (products.length === 1 ? " Product" : " Products");

        if (products.length === 0) {

            adminProductList.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-row">
                        No products added yet.
                    </td>
                </tr>
            `;

            return;
        }

        adminProductList.innerHTML = products.map((product, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(product.id)}</td>
                <td>${escapeHTML(product.name)}</td>
                <td>${product.qty}</td>
                <td>${formatPrice(product.price)}</td>

                <td>
                    <button
                        class="action-btn edit-btn"
                        data-action="edit"
                        data-id="${escapeHTML(product.id)}">
                        Edit
                    </button>

                    <button
                        class="action-btn delete-btn"
                        data-action="delete"
                        data-id="${escapeHTML(product.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("");
    }


    // Add / Update Product
    productForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const id = productId.value.trim();
        const name = productName.value.trim();

        const qty = Number(productQty.value);
        const price = Number(productPrice.value);

        // Validation
        if (
            !id ||
            !name ||
            productQty.value === "" ||
            productPrice.value === "" ||
            !Number.isSafeInteger(qty) ||
            qty < 0 ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            alert("Please enter valid product details.");
            return;
        }

        let products = getProducts();

        // ADD PRODUCT
        if (editingId === null) {

            const duplicate = products.some(product =>
                product.id.toLowerCase() === id.toLowerCase()
            );

            if (duplicate) {
                alert("This Product ID already exists!");
                return;
            }

            products.push({
                id: id,
                name: name,
                qty: qty,
                price: price
            });

            alert("Product added successfully!");

        }

        // UPDATE PRODUCT
        else {

            // Check duplicate ID when changing the ID
            const duplicate = products.some(product =>
                product.id.toLowerCase() === id.toLowerCase() &&
                product.id !== editingId
            );

            if (duplicate) {
                alert("This Product ID already exists!");
                return;
            }

            products = products.map(product =>
                product.id === editingId
                    ? {
                        id: id,
                        name: name,
                        qty: qty,
                        price: price
                    }
                    : product
            );

            alert("Product updated successfully!");
        }

        // Save and refresh
        saveProducts(products);

        resetForm();

        displayAdminProducts();
    });


    // EDIT / DELETE PRODUCT
    adminProductList.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const action = button.dataset.action;
        const id = button.dataset.id;

        let products = getProducts();

        // EDIT PRODUCT
        if (action === "edit") {

            const product = products.find(item => item.id === id);

            if (!product) return;

            editingId = id;

            productId.value = product.id;
            productName.value = product.name;
            productQty.value = product.qty;
            productPrice.value = product.price;

            formTitle.textContent = "Edit Product";
            submitBtn.textContent = "Update Product";

            // Show Cancel Edit only during editing
            cancelBtn.hidden = false;

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }


        // DELETE PRODUCT
        if (action === "delete") {

            const confirmDelete = confirm(
                "Are you sure you want to delete this product?"
            );

            if (!confirmDelete) return;

            products = products.filter(product =>
                product.id !== id
            );

            saveProducts(products);

            // Reset form if currently edited product is deleted
            if (editingId === id) {
                resetForm();
            }

            displayAdminProducts();

            alert("Product deleted successfully!");
        }

    });


    // CANCEL EDIT
    cancelBtn.addEventListener("click", function() {

        resetForm();

    });


    // Initial Load
    displayAdminProducts();

}


// ==========================================
// USER PAGE FUNCTIONALITY
// ==========================================

const userProductList = document.getElementById("userProductList");

if (userProductList) {

    const userProductCount = document.getElementById("productCount");


    // Display User Products
    function displayUserProducts() {

        const products = getProducts();

        userProductCount.textContent =
            products.length +
            (products.length === 1 ? " Product" : " Products");

        if (products.length === 0) {

            userProductList.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-row">
                        No products available currently.
                    </td>
                </tr>
            `;

            return;
        }

        userProductList.innerHTML = products.map((product, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(product.id)}</td>
                <td>${escapeHTML(product.name)}</td>
                <td>${product.qty}</td>
                <td>${formatPrice(product.price)}</td>
            </tr>
        `).join("");
    }


    // Initial Load
    displayUserProducts();


    // Auto Refresh when Admin changes products
    window.addEventListener("storage", function(event) {

        if (event.key === "products") {
            displayUserProducts();
        }

    });

}
