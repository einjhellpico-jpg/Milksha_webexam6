/* -----------CART-------------*/
var cart = [];

function getCartCountEl() { return document.getElementById("cart-count"); }
function getCartItemsEl() { return document.getElementById("cart-items"); }
function getCartSidebar() { return document.getElementById("cart-sidebar"); }
function getCartOverlay() { return document.getElementById("cart-overlay"); }

function updateCart() {
  var countEl = getCartCountEl();
  if (countEl) countEl.textContent = cart.length;
  renderCartItems();
}

function renderCartItems() {
  var el = getCartItemsEl();
  if (!el) return;

  if (cart.length === 0) {
    el.innerHTML = '<p class="cart-empty">Your cart is empty 🧋<br>Add some drinks!</p>';
    var totalEl = document.getElementById("cart-total-price");
    if (totalEl) totalEl.textContent = "₱0";
    return;
  }

  var html = "";
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    html += '<div class="cart-item">' +
      '<div class="cart-item-info">' +
        '<div class="cart-item-name">' + item.name + '</div>' +
        '<div class="cart-item-size">' + item.size + '</div>' +
      '</div>' +
      '<div class="cart-item-right">' +
        '<span class="cart-item-price">₱' + item.price + '</span>' +
        '<button class="cart-item-remove" onclick="removeFromCart(' + item.id + ')">✕</button>' +
      '</div>' +
    '</div>';
  }
  el.innerHTML = html;

  var total = 0;
  for (var j = 0; j < cart.length; j++) total += cart[j].price;
  var totalEl = document.getElementById("cart-total-price");
  if (totalEl) totalEl.textContent = "₱" + total;
}

function removeFromCart(id) {
  cart = cart.filter(function(item) { return item.id !== id; });
  updateCart();
}

function openCart() {
  var sidebar = getCartSidebar();
  var overlay = getCartOverlay();
  if (sidebar) sidebar.classList.add("open");
  if (overlay) overlay.classList.add("open");
  renderCartItems();
}

function closeCart() {
  var sidebar = getCartSidebar();
  var overlay = getCartOverlay();
  if (sidebar) sidebar.classList.remove("open");
  if (overlay) overlay.classList.remove("open");
}

function checkout() {
  if (cart.length === 0) { showToast("Your cart is empty!"); return; }
  showToast("Order placed! Thank you! 🎉");
  cart = [];
  updateCart();
  closeCart();
}

var cartOverlay = document.getElementById("cart-overlay");
if (cartOverlay) cartOverlay.addEventListener("click", closeCart);

/* -----------SIZE MODAL--------------- */
var currentDrink = null;
var selectedSize = null;

function openSizeModal(name, priceM, priceL) {
  currentDrink = { name: name, priceM: priceM, priceL: priceL };
  selectedSize = null;

  var modalName = document.getElementById("modal-name");
  if (modalName) modalName.textContent = name;

  var btnM = document.getElementById("btn-size-m");
  var btnL = document.getElementById("btn-size-l");

  if (btnM) {
    btnM.style.display = priceM ? "block" : "none";
    if (priceM) {
      btnM.querySelector(".size-price").textContent = "₱" + priceM;
      btnM.classList.remove("selected");
    }
  }

  if (btnL) {
    btnL.style.display = priceL ? "block" : "none";
    if (priceL) {
      btnL.querySelector(".size-price").textContent = "₱" + priceL;
      btnL.classList.remove("selected");
    }
  }

  var overlay = document.getElementById("size-modal-overlay");
  if (overlay) overlay.classList.add("open");
}

function closeSizeModal() {
  var overlay = document.getElementById("size-modal-overlay");
  if (overlay) overlay.classList.remove("open");
  currentDrink = null;
  selectedSize = null;
}

document.querySelectorAll(".size-btn").forEach(function(btn) {
  btn.addEventListener("click", function() {
    document.querySelectorAll(".size-btn").forEach(function(b) { b.classList.remove("selected"); });
    btn.classList.add("selected");
    selectedSize = btn.dataset.size;
  });
});

function confirmAddToCart() {
  if (!selectedSize) { showToast("Please select a size first!"); return; }
  var price = selectedSize === "M" ? currentDrink.priceM : currentDrink.priceL;
  var sizeLabel = selectedSize === "M" ? "Medium" : "Large";
  cart.push({ id: Date.now(), name: currentDrink.name, size: sizeLabel, price: price });
  updateCart();
  closeSizeModal();
  showToast(currentDrink.name + " (" + sizeLabel + ") added! 🧋");
}

/*-----------FILTER------------- */
var currentPage = 1;
var cardsPerPage = 9;
var currentFilter = "all";

function getVisibleCards() {
  var allCards = document.querySelectorAll(".drink-card");
  var visible = [];
  allCards.forEach(function(card) {
    if (currentFilter === "all" || (card.dataset.category || "").indexOf(currentFilter) !== -1) {
      visible.push(card);
    }
  });
  return visible;
}

function showPage(page) {
  var visible = getVisibleCards();
  var totalPages = Math.max(1, Math.ceil(visible.length / cardsPerPage));
  if (page < 1) page = 1;
  if (page > totalPages) page = totalPages;
  currentPage = page;

  document.querySelectorAll(".drink-card").forEach(function(card) { card.style.display = "none"; });

  var start = (currentPage - 1) * cardsPerPage;
  for (var i = start; i < start + cardsPerPage && i < visible.length; i++) {
    visible[i].style.display = "flex";
  }

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  var pageNumbers = document.getElementById("page-numbers");
  if (!pageNumbers) return;
  pageNumbers.innerHTML = "";

  for (var i = 1; i <= totalPages; i++) {
    var btn = document.createElement("button");
    btn.className = "page-num" + (i === currentPage ? " active" : "");
    btn.textContent = i;
    btn.onclick = (function(p) { return function() { showPage(p); }; })(i);
    pageNumbers.appendChild(btn);
  }

  var prevBtn = document.getElementById("prev-btn");
  var nextBtn = document.getElementById("next-btn");
  if (prevBtn) prevBtn.disabled = currentPage === 1;
  if (nextBtn) nextBtn.disabled = currentPage === totalPages;
}

function changePage(direction) {
  showPage(direction === "prev" ? currentPage - 1 : currentPage + 1);
}

document.querySelectorAll(".filter-btn").forEach(function(btn) {
  btn.addEventListener("click", function() {
    document.querySelectorAll(".filter-btn").forEach(function(b) { b.classList.remove("active"); });
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    currentPage = 1;
    showPage(1);
  });
});

if (document.querySelector(".drink-card")) showPage(1);

/*----------LOCATIONS (location.html)----------------*/
var locations = [
  { name: "BGC – Uptown Mall", city: "taguig", address: "5th Ave & 36th St, Bonifacio Global City, Taguig" },
  { name: "BGC – One Bonifacio High Street", city: "taguig", address: "One Bonifacio High Street, 5th Ave, Bonifacio Global City, Taguig" },
  { name: "Greenbelt 5", city: "makati", address: "Greenbelt 5, Ayala Center, Makati City" },
  { name: "SM North EDSA – The Block", city: "quezon city", address: "SM City North EDSA, The Block, Quezon City" },
  { name: "SM Mall of Asia", city: "pasay", address: "SM Mall of Asia, Bay City, Pasay" },
  { name: "Chowking Molino", city: "cavite", address: "Chowking Molino, Bacoor, Cavite" },
  { name: "Chowking Alabang Town Center", city: "muntinlupa", address: "Alabang Town Center, Muntinlupa City" },
  { name: "Chowking Greenfield District", city: "mandaluyong", address: "Greenfield District, Mandaluyong City" }
];

function renderLocations(list) {
  var container = document.getElementById("locationsList");
  var noResults = document.getElementById("noResults");
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = "";
    if (noResults) noResults.style.display = "block";
    return;
  }
  if (noResults) noResults.style.display = "none";

  var html = '<div class="section-label">All Locations (' + list.length + ')</div>';
  list.forEach(function(loc) {
    var mapsUrl = "https://www.google.com/maps/search/" + encodeURIComponent(loc.name + " " + loc.address);
    html += '<div class="location-card">' +
      '<div class="card-name">' + loc.name + '</div>' +
      '<div class="card-address">' + loc.address + '</div>' +
      '<a class="btn-directions" href="' + mapsUrl + '" target="_blank">📍 Get Directions</a>' +
    '</div>';
  });
  container.innerHTML = html;
}

function filterLocations() {
  var searchVal = (document.getElementById("searchInput") || {}).value || "";
  searchVal = searchVal.toLowerCase().trim();
  var cityVal = (document.getElementById("citySelect") || {}).value || "";

  var filtered = locations.filter(function(loc) {
    var matchSearch = !searchVal || loc.name.toLowerCase().indexOf(searchVal) !== -1 || loc.address.toLowerCase().indexOf(searchVal) !== -1;
    var matchCity = !cityVal || loc.city === cityVal;
    return matchSearch && matchCity;
  });

  var noResultsQuery = document.getElementById("noResultsQuery");
  if (noResultsQuery) noResultsQuery.textContent = searchVal || cityVal;

  renderLocations(filtered);
}

function onCityChange(select) {
  select.classList.toggle("has-value", !!select.value);
  filterLocations();
}

var searchInput = document.getElementById("searchInput");
var clearBtn = document.getElementById("clearBtn");

if (searchInput) {
  searchInput.addEventListener("input", function() {
    if (clearBtn) clearBtn.style.display = this.value ? "block" : "none";
    filterLocations();
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", function() {
    if (searchInput) searchInput.value = "";
    clearBtn.style.display = "none";
    filterLocations();
  });
}

if (document.getElementById("locationsList")) renderLocations(locations);

/*---------------DEVELOPER MODAL----------------- */
function openModal(name, role, desc) {
  document.getElementById("modalName").textContent = name;
  document.getElementById("modalRole").textContent = role;
  document.getElementById("modalDesc").textContent = desc || "Team member of the Milksha Philippines web project.";
  document.getElementById("devModal").classList.add("open");
}

function closeModal() {
  document.getElementById("devModal").classList.remove("open");
}

/* ----------------HAMBURGER NAV------------------ */
function toggleNav() {
  var navLinks = document.getElementById("nav-links");
  if (navLinks) navLinks.classList.toggle("open");
}

/* -------------------TOAST---------------*/
function showToast(msg) {
  var toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(function() { toast.classList.remove("show"); }, 2800);
}