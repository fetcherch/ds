/* ================= CART SYSTEM ================= */

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let scrollY = 0;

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

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartCount() {
    const el = document.getElementById("cartCount");
    if (el) el.innerText = cart.length;
}

function addToCart(product) {
    cart.push(product);
    saveCart();
    updateCartCount();
}

function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartCount();
    renderCart();
}

/* ================= RENDER CART ================= */

function renderCart() {

    const container = document.getElementById("cartContainer");
    const totalBox = document.getElementById("totalPrice");

    container.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        totalBox.innerText = "Total: $0.00";
        container.innerHTML = "<p>Your cart is empty.</p>";
        return;
    }

    cart.forEach((item, index) => {

        total += Number(item.price);

        const imageSrc =
            item.selectedImage ||
            item.image_url ||
            item.image_url1 ||
            item.image_url2 ||
            item.image_url3 ||
            item.image_url4 ||
            item.image_url5 ||
            item.image_url6 ||
            "";

        container.innerHTML += `
            <div class="cart-item">
                <img
                    src="${imageSrc}"
                    class="cart-img"
                    data-id="${item.id}"
                    style="cursor:pointer;"
                >
                <div>
                    <h4>${item.name}</h4>

                    ${item.selectedColor ? `<p>Color: ${item.selectedColor}</p>` : ""}
                    ${item.selectedVariation1 ? `<p>${item.selectedVariation1}</p>` : ""}
                    ${item.selectedVariation2 ? `<p>${item.selectedVariation2}</p>` : ""}

                    <p>$${item.price}</p>

                    <button onclick="removeItem(${index})">
                        Remove
                    </button>
                </div>
            </div>
        `;
    });

    totalBox.innerText = "Total: $" + total.toFixed(2);

    document.querySelectorAll(".cart-img").forEach(img => {
        img.addEventListener("click", () => {
            const id = img.dataset.id;
            window.location.href = `product.html?id=${id}`;
        });
    });
}

/* ================= CHECKOUT ================= */

function goToCheckout() {

    if (cart.length === 0) {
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

    panel?.addEventListener("click", (e) => {
        e.stopPropagation();
    });

});