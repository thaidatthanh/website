const products = [
  { id: 1, name: "LEGO City Police Station", price: 2300000, type: "city", img: "images/city.jpg" },
  { id: 2, name: "LEGO Star Wars Millennium Falcon", price: 3990000, type: "starwars", img: "images/starwars.jpg" },
  { id: 3, name: "LEGO Classic Box", price: 1200000, type: "classic", img: "images/classic.jpg" },
  { id: 4, name: "LEGO Technic Lamborghini", price: 6800000, type: "technic", img: "images/technic.jpg" },
  { id: 5, name: "LEGO Friends Heartlake City", price: 1990000, type: "friends", img: "images/friends.jpg" },
  { id: 6, name: "LEGO Ninjago Temple", price: 3590000, type: "ninjago", img: "images/ninjago.jpg" }
];

function addToCart(id) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, quantity: 1 });
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  alert('Đã thêm vào giỏ');
}

function loadCart() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('total-price');
  let total = 0;
  container.innerHTML = '';

  if (cart.length === 0) {
    container.innerHTML = '<p>Giỏ hàng đang trống.</p>';
    totalEl.textContent = '';
    return;
  }

  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    const itemTotal = product.price * item.quantity;
    total += itemTotal;

    container.innerHTML += `
      <div class="cart-item">
        <img src="${product.img}" alt="${product.name}" width="80"/>
        <p>
          <strong>${product.name}</strong><br>
          <button onclick="changeQuantity(${item.id}, -1)">-</button>
          ${item.quantity}
          <button onclick="changeQuantity(${item.id}, 1)">+</button>
          = ${itemTotal.toLocaleString()}₫
        </p>
        <button onclick="removeFromCart(${item.id})">Xóa</button>
        <hr>
      </div>
    `;
  });

  totalEl.textContent = `Tổng cộng: ${total.toLocaleString()}₫`;
}

function changeQuantity(id, delta) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== id); // Xóa nếu giảm về 0
  }

  localStorage.setItem('cart', JSON.stringify(cart));
  loadCart();
}

function removeFromCart(id) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  cart = cart.filter(item => item.id !== id);
  localStorage.setItem('cart', JSON.stringify(cart));
  loadCart();
}

function clearCart() {
  if (confirm("Bạn có chắc muốn xóa tất cả sản phẩm trong giỏ hàng?")) {
    localStorage.removeItem('cart');
    loadCart();
  }
}

function saveOrder(e) {
  e.preventDefault();
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  if (cart.length === 0) {
    alert("Giỏ hàng đang trống!");
    return;
  }

  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  const newOrder = {
    createdAt: new Date().toLocaleString(),
    items: cart
  };
  orders.push(newOrder);
  localStorage.setItem('orders', JSON.stringify(orders));
  localStorage.removeItem('cart');
  alert('Đơn hàng đã được lưu!');
  window.location.href = 'index.html';
}

function searchProducts() {
  const keyword = document.getElementById('searchInput').value.toLowerCase();
  const results = products.filter(p => p.name.toLowerCase().includes(keyword));
  const resultBox = document.getElementById('searchResults');
  resultBox.innerHTML = results.map(p => `
    <div class="search-item">
      <img src="${p.img}" width="60" style="vertical-align: middle;" />
      <span>${p.name} - ${p.price.toLocaleString()}₫</span>
    </div>
  `).join('');
}

function loadOrders() {
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  const productsMap = Object.fromEntries(products.map(p => [p.id, p]));
  const container = document.getElementById('order-list');
  
  if (orders.length === 0) {
    container.innerHTML = '<p>Bạn chưa có đơn hàng nào.</p>';
    return;
  }

  container.innerHTML = orders.map(order => {
    const itemsHTML = order.items.map(item => {
      const product = productsMap[item.id];
      const subtotal = product.price * item.quantity;
      return `<li>${product.name} x ${item.quantity} = ${subtotal.toLocaleString()}₫</li>`;
    }).join('');

    return `
      <div class="order">
        <h3>Đơn hàng lúc: ${order.createdAt}</h3>
        <ul>${itemsHTML}</ul>
        <hr/>
      </div>
    `;
  }).join('');
}

function renderProducts(list) {
  const container = document.getElementById("product-list");
  container.innerHTML = "";
  list.forEach((p) => {
    const div = document.createElement("div");
    div.className = "product";
    div.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <h4>${p.name}</h4>
      <p>${p.price.toLocaleString()}₫</p>
      <button onclick="addToCart(${p.id})">Thêm vào giỏ</button>
    `;
    container.appendChild(div);
  });
}

function filterProducts(type) {
  if (type === "all") {
    renderProducts(products);
  } else {
    const filtered = products.filter(p => p.type === type);
    renderProducts(filtered);
  }
}

// Auto-run theo trang
if (location.pathname.includes('cart.html')) loadCart();
if (location.pathname.includes('orders.html')) loadOrders();
if (location.pathname.includes('search.html')) {
  document.getElementById('searchInput').addEventListener('input', searchProducts);
}
if (location.pathname.includes('products.html')) {
  renderProducts(products);
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => filterProducts(btn.dataset.type));
  });
}

function applyPriceFilter() {
  const min = parseInt(document.getElementById("priceMin").value) || 0;
  const max = parseInt(document.getElementById("priceMax").value) || Infinity;

  const filtered = products.filter(p => p.price >= min && p.price <= max);
  renderProducts(filtered);
}

function applyRatingFilter(minRating) {
  // Ví dụ sản phẩm được đánh giá ngẫu nhiên từ 1 đến 5 sao
  const filtered = products.filter(p => (p.rating || 5) >= minRating);
  renderProducts(filtered);
}

// Gắn sự kiện nếu đang ở trang sản phẩm
if (location.pathname.includes("products.html")) {
  document.getElementById("applyPriceBtn")?.addEventListener("click", applyPriceFilter);

  const ratingStars = document.querySelectorAll(".rating-filter span");
  ratingStars.forEach(star => {
    star.addEventListener("click", () => {
      const minRating = parseInt(star.dataset.rating);
      applyRatingFilter(minRating);
    });
  });
}
