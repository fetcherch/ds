
/* ================= CART STATE ================= */

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let scrollY = 0;

/* ================= UI SYNC EVENT ================= */

function emitCartUpdate() {
    window.dispatchEvent(new Event("cartUpdated"));
}

/* ================= HELPERS ================= */

function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(updatedCart) {
    cart = updatedCart;
    localStorage.setItem("cart", JSON.stringify(cart));
}

/* ================= CART COUNT ================= */

function updateCartCount() {

    const el = document.getElementById("cartCount");
    if (!el) return;

    const currentCart = getCart();
    const totalItems = currentCart.reduce((sum, item) => sum + item.quantity, 0);

    el.innerText = totalItems;
}

/* ================= ADD TO CART ================= */

function addToCart(product) {

    const currentCart = getCart();

    const existing = currentCart.find(item =>
        item.id == product.id &&
        item.selectedColor === product.selectedColor &&
        item.selectedVariation1 === product.selectedVariation1 &&
        item.selectedVariation2 === product.selectedVariation2
    );

    if (existing) {
        existing.quantity += 1;
    } else {
        currentCart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart(currentCart);

    updateCartCount();
    emitCartUpdate();
}

/* ================= REMOVE ITEM ================= */

function removeItem(index) {

    const currentCart = getCart();
    const item = currentCart[index];

    if (!item) return;

    if (item.quantity > 1) {
        item.quantity -= 1;
    } else {
        currentCart.splice(index, 1);
    }

    saveCart(currentCart);

    updateCartCount();
    renderCart();
    emitCartUpdate();
}

/* ================= CART TOGGLE ================= */

function toggleCart() {

    const overlay = document.getElementById("cartOverlay");

    overlay.classList.toggle("hidden");

    const isOpen = !overlay.classList.contains("hidden");

    if (isOpen) {

        scrollY = window.scrollY;

        document.body.style.position = "fixed";
        document.body.style.top = `-${scrollY}px`;
        document.body.style.left = "0";
        document.body.style.right = "0";
        document.body.style.width = "100%";
        document.body.style.overflow = "hidden";

        document.documentElement.style.overflow = "hidden";

        renderCart();

    } else {

        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.left = "";
        document.body.style.right = "";
        document.body.style.width = "";
        document.body.style.overflow = "";

        document.documentElement.style.overflow = "";

        window.scrollTo(0, scrollY);
    }
}

/* ================= RENDER CART ================= */

function renderCart() {

    const container = document.getElementById("cartContainer");
    const totalBox = document.getElementById("totalPrice");

    const currentCart = getCart();

    container.innerHTML = "";

    let total = 0;

    if (currentCart.length === 0) {
        totalBox.innerText = "Total: $0.00";
        container.innerHTML = "<p>Your cart is empty.</p>";
        return;
    }

    currentCart.forEach((item, index) => {

        total += Number(item.price) * item.quantity;

        const imageSrc =
            item.selectedImage ||
            item.image_url ||
            "";

        container.innerHTML += `
            <div class="cart-item">

                <img src="${imageSrc}" class="cart-img" data-id="${item.id}" style="cursor:pointer;">

                <div>
                    <h4>${item.name} × ${item.quantity}</h4>

                    ${item.selectedColor ? `<p>${item.selectedColor}</p>` : ""}
                    ${item.selectedVariation1 ? `<p>${item.selectedVariation1}</p>` : ""}
                    ${item.selectedVariation2 ? `<p>${item.selectedVariation2}</p>` : ""}

                    <div class="cart-bottom-row">
                        <span class="cart-price">$${(Number(item.price) * item.quantity).toFixed(2)}</span>

                        <button class="cart-removebutton" onclick="removeItem(${index})">
                            Remove
                        </button>
                    </div>
                </div>

            </div>
        `;
    });

    totalBox.innerText = "Total: $" + total.toFixed(2);

    document.querySelectorAll(".cart-img").forEach(img => {
        img.addEventListener("click", () => {
            window.location.href = `product.html?id=${img.dataset.id}`;
        });
    });
}

/* ================= CHECKOUT ================= */

function goToCheckout() {

    const currentCart = getCart();

    if (currentCart.length === 0) {
        alert("Your cart is empty");
        return;
    }

    window.location.href = "checkout.html";
}

/* ================= INIT ================= */

document.addEventListener("DOMContentLoaded", () => {

    updateCartCount();

    const overlay = document.getElementById("cartOverlay");
    const panel = document.querySelector(".cart-panel");

    overlay?.addEventListener("click", toggleCart);
    panel?.addEventListener("click", (e) => e.stopPropagation());
});

/* ================= CROSS-PAGE SYNC ================= */

window.addEventListener("cartUpdated", () => {

    updateCartCount();

    if (!document.getElementById("cartOverlay")?.classList.contains("hidden")) {
        renderCart();
    }

    if (typeof window.updateAddToCartButton === "function") {
        window.updateAddToCartButton();
    }

    if (typeof window.renderProducts === "function") {
        window.renderProducts(window.products);
    }
});