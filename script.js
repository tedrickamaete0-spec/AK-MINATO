/* =========================================
   AKARA & MOI MOI DELIVERY APP
   Pure JavaScript
========================================= */


/* ================= PRODUCTS ================= */

const products = [

    {
        id: 1,
        name: "Akara (5 pcs)",
        category: "akara",
        price: 500,
        emoji: "🍘",
        description: "Crispy golden akara"
    },

    {
        id: 2,
        name: "Akara (10 pcs)",
        category: "akara",
        price: 900,
        emoji: "🍘",
        description: "Perfect for sharing"
    },

    {
        id: 3,
        name: "Moi Moi",
        category: "moi-moi",
        price: 400,
        emoji: "🫔",
        description: "Soft steamed moi moi"
    },

    {
        id: 4,
        name: "Moi Moi Special",
        category: "moi-moi",
        price: 700,
        emoji: "🫔",
        description: "Moi moi with egg"
    },

    {
        id: 5,
        name: "Akara & Moi Moi Combo",
        category: "combo",
        price: 1200,
        emoji: "🍱",
        description: "Akara + Moi Moi"
    },

    {
        id: 6,
        name: "Family Combo",
        category: "combo",
        price: 2500,
        emoji: "🍱",
        description: "Perfect family meal"
    },

    {
        id: 7,
        name: "Zobo",
        category: "drinks",
        price: 500,
        emoji: "🧃",
        description: "Cold refreshing zobo"
    },

    {
        id: 8,
        name: "Bottled Water",
        category: "drinks",
        price: 300,
        emoji: "💧",
        description: "Chilled bottled water"
    }

];


/* ================= CART ================= */

let cart = JSON.parse(
    localStorage.getItem("akaraCart")
) || [];


/* ================= DOM ================= */

const foodGrid =
    document.getElementById("foodGrid");

const cartItems =
    document.getElementById("cartItems");

const cartPanel =
    document.getElementById("cartPanel");

const overlay =
    document.getElementById("overlay");

const cartCount =
    document.getElementById("cartCount");

const mobileCartCount =
    document.getElementById("mobileCartCount");

const subtotalElement =
    document.getElementById("subtotal");

const deliveryElement =
    document.getElementById("deliveryFee");

const totalElement =
    document.getElementById("total");

const toast =
    document.getElementById("toast");


/* ================= FORMAT MONEY ================= */

function money(amount) {

    return "₦" +
        amount.toLocaleString("en-NG");

}


/* ================= DISPLAY PRODUCTS ================= */

function displayProducts(
    category = "all",
    search = ""
) {

    foodGrid.innerHTML = "";

    const filtered =
        products.filter(product => {

            const categoryMatch =
                category === "all" ||
                product.category === category;

            const searchMatch =
                product.name
                    .toLowerCase()
                    .includes(search.toLowerCase());

            return categoryMatch &&
                searchMatch;

        });


    if (filtered.length === 0) {

        foodGrid.innerHTML = `
            <p style="
                grid-column:1/-1;
                text-align:center;
                padding:40px;
                color:#777;
            ">
                No food found 😢
            </p>
        `;

        return;
    }


    filtered.forEach(product => {

        const card =
            document.createElement("article");

        card.className = "food-card";

        card.innerHTML = `

            <div class="food-image">
                ${product.emoji}
            </div>

            <div class="food-info">

                <h3>
                    ${product.name}
                </h3>

                <p>
                    ${product.description}
                </p>

                <div class="food-bottom">

                    <span class="price">
                        ${money(product.price)}
                    </span>

                    <button
                        class="add-btn"
                        onclick="addToCart(${product.id})"
                    >
                        +
                    </button>

                </div>

            </div>

        `;

        foodGrid.appendChild(card);

    });

}


/* ================= ADD TO CART ================= */

function addToCart(id) {

    const product =
        products.find(
            product => product.id === id
        );

    const existing =
        cart.find(
            item => item.id === id
        );


    if (existing) {

        existing.quantity++;

    } else {

        cart.push({

            ...product,

            quantity: 1

        });

    }


    saveCart();

    updateCart();

    showToast(
        `${product.name} added to cart!`
    );

}


/* ================= REMOVE ================= */

function removeFromCart(id) {

    cart =
        cart.filter(
            item => item.id !== id
        );

    saveCart();

    updateCart();

}


/* ================= CHANGE QUANTITY ================= */

function changeQuantity(id, amount) {

    const item =
        cart.find(
            product => product.id === id
        );

    if (!item) return;

    item.quantity += amount;


    if (item.quantity <= 0) {

        removeFromCart(id);

        return;

    }


    saveCart();

    updateCart();

}


/* ================= UPDATE CART ================= */

function updateCart() {

    const totalItems =
        cart.reduce(
            (total, item) =>
                total + item.quantity,
            0
        );


    cartCount.textContent =
        totalItems;

    mobileCartCount.textContent =
        totalItems;


    if (cart.length === 0) {

        cartItems.innerHTML = `

            <div class="empty-cart">

                <div>🛒</div>

                <h3>
                    Your cart is empty
                </h3>

                <p>
                    Add something delicious!
                </p>

            </div>

        `;

    } else {

        cartItems.innerHTML = "";

        cart.forEach(item => {

            const cartItem =
                document.createElement("div");

            cartItem.className =
                "cart-item";


            cartItem.innerHTML = `

                <div class="cart-item-image">
                    ${item.emoji}
                </div>

                <div class="cart-item-info">

                    <h4>
                        ${item.name}
                    </h4>

                    <p>
                        ${money(item.price)}
                    </p>

                    <div class="quantity">

                        <button
                            onclick="
                                changeQuantity(
                                    ${item.id},
                                    -1
                                )
                            "
                        >
                            −
                        </button>

                        <strong>
                            ${item.quantity}
                        </strong>

                        <button
                            onclick="
                                changeQuantity(
                                    ${item.id},
                                    1
                                )
                            "
                        >
                            +
                        </button>

                    </div>

                </div>

                <button
                    class="remove-btn"
                    onclick="
                        removeFromCart(
                            ${item.id}
                        )
                    "
                >
                    🗑
                </button>

            `;

            cartItems.appendChild(cartItem);

        });

    }


    calculateTotal();

}


/* ================= TOTAL ================= */

function calculateTotal() {

    const subtotal =
        cart.reduce(
            (total, item) =>
                total +
                item.price *
                item.quantity,
            0
        );


    const delivery =
        subtotal > 0
            ? 300
            : 0;


    const total =
        subtotal + delivery;


    subtotalElement.textContent =
        money(subtotal);

    deliveryElement.textContent =
        money(delivery);

    totalElement.textContent =
        money(total);

}


/* ================= SAVE CART ================= */

function saveCart() {

    localStorage.setItem(
        "akaraCart",
        JSON.stringify(cart)
    );

}


/* ================= OPEN CART ================= */

function openCart() {

    cartPanel.classList.add("active");

    overlay.classList.add("active");

}


/* ================= CLOSE CART ================= */

function closeCart() {

    cartPanel.classList.remove("active");

    overlay.classList.remove("active");

}


/* ================= SCROLL MENU ================= */

function scrollToMenu() {

    document
        .getElementById("menu")
        .scrollIntoView({
            behavior: "smooth"
        });

}


/* ================= TOAST ================= */

function showToast(message) {

    toast.textContent =
        message;

    toast.classList.add("show");


    setTimeout(() => {

        toast.classList.remove("show");

    }, 2200);

}


/* ================= CHECKOUT ================= */

function checkout() {

    if (cart.length === 0) {

        showToast(
            "Please add something to your cart first."
        );

        openCart();

        return;

    }


    const name =
        document
            .getElementById(
                "customerName"
            )
            .value.trim();


    const phone =
        document
            .getElementById(
                "customerPhone"
            )
            .value.trim();


    const address =
        document
            .getElementById(
                "customerAddress"
            )
            .value.trim();


    if (!name || !phone || !address) {

        document
            .getElementById("orders")
            .scrollIntoView({
                behavior: "smooth"
            });


        showToast(
            "Please complete your delivery details."
        );

        return;

    }


    const orderNumber =
        "AKR" +
        Math.floor(
            100000 +
            Math.random() * 900000
        );


    alert(
        `🎉 Order Confirmed!\n\n` +
        `Order: ${orderNumber}\n` +
        `Customer: ${name}\n\n` +
        `Your delicious food is being prepared!`
    );


    cart = [];

    saveCart();

    updateCart();

    closeCart();

}


/* ================= SEARCH ================= */

document
    .getElementById("searchInput")
    .addEventListener(
        "input",
        function () {

            const active =
                document.querySelector(
                    ".category.active"
                );

            displayProducts(
                active.dataset.category,
                this.value
            );

        }
    );


/* ================= CATEGORY ================= */

document
    .querySelectorAll(".category")
    .forEach(button => {

        button.addEventListener(
            "click",
            function () {

                document
                    .querySelectorAll(
                        ".category"
                    )
                    .forEach(btn =>
                        btn.classList.remove(
                            "active"
                        )
                    );


                this.classList.add(
                    "active"
                );


                const search =
                    document
                        .getElementById(
                            "searchInput"
                        )
                        .value;


                displayProducts(
                    this.dataset.category,
                    search
                );

            }
        );

    });


/* ================= CART EVENTS ================= */

document
    .getElementById("cartButton")
    .addEventListener(
        "click",
        openCart
    );


document
    .getElementById("mobileCartBtn")
    .addEventListener(
        "click",
        openCart
    );


document
    .getElementById("closeCart")
    .addEventListener(
        "click",
        closeCart
    );


overlay.addEventListener(
    "click",
    closeCart
);


/* ================= MOBILE MENU ================= */

document
    .getElementById("mobileMenuBtn")
    .addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "mobileMenu"
                )
                .classList.toggle(
                    "active"
                );

        }
    );


/* ================= DARK MODE ================= */

document
    .getElementById("themeBtn")
    .addEventListener(
        "click",
        () => {

            document.body
                .classList.toggle("dark");


            const dark =
                document.body
                    .classList
                    .contains("dark");


            document
                .getElementById(
                    "themeBtn"
                )
                .textContent =
                dark ? "☀️" : "🌙";


            localStorage.setItem(
                "darkMode",
                dark
            );

        }
    );


/* ================= LOAD DARK MODE ================= */

if (
    localStorage.getItem(
        "darkMode"
    ) === "true"
) {

    document.body
        .classList
        .add("dark");

    document
        .getElementById(
            "themeBtn"
        )
        .textContent = "☀️";

}


/* ================= INITIALIZE ================= */

displayProducts();

updateCart();