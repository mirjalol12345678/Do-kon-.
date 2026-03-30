const STORAGE = {
  shopName: "shop_name",
  products: "products",
  sales: "sales",
  expenses: "expenses",
  theme: "theme"
};

const state = {
  products: [],
  sales: [],
  expenses: [],
  cart: [],
  selectedProduct: null,
  capturedImage: "",
  imageEdited: false,
  nextId: "",
  editingId: null
};

const el = (id) => document.getElementById(id);

const ui = {
  shopNameDisplay: el("shopNameDisplay"),
  shopModal: el("shopModal"),
  shopNameInput: el("shopNameInput"),
  saveShopName: el("saveShopName"),
  bottomNav: el("bottomNav"),
  sections: document.querySelectorAll(".section"),
  darkToggle: el("darkToggle"),

  productName: el("productName"),
  productPrice: el("productPrice"),
  productType: el("productType"),
  productCategory: el("productCategory"),
  productStock: el("productStock"),
  productStockLabel: el("productStockLabel"),
  productIdPreview: el("productIdPreview"),
  productList: el("productList"),
  addProduct: el("addProduct"),
  editBanner: el("editBanner"),
  cancelEdit: el("cancelEdit"),

  cameraVideo: el("cameraVideo"),
  cameraPreview: el("cameraPreview"),
  cameraLabel: el("cameraLabel"),
  cameraCanvas: el("cameraCanvas"),
  startCamera: el("startCamera"),
  capturePhoto: el("capturePhoto"),
  clearPhoto: el("clearPhoto"),

  salesSearch: el("salesSearch"),
  salesId: el("salesId"),
  salesFind: el("salesFind"),
  salesProductList: el("salesProductList"),
  selectedProduct: el("selectedProduct"),
  salesQty: el("salesQty"),
  salesUnit: el("salesUnit"),
  autoPrice: el("autoPrice"),
  addToCart: el("addToCart"),
  cartList: el("cartList"),
  grandTotal: el("grandTotal"),
  confirmSale: el("confirmSale"),
  clearCart: el("clearCart"),

  inventoryProduct: el("inventoryProduct"),
  inventoryLabel: el("inventoryLabel"),
  inventoryQty: el("inventoryQty"),
  inventoryCurrent: el("inventoryCurrent"),
  addStock: el("addStock"),
  lowStockList: el("lowStockList"),
  invTotalProducts: el("invTotalProducts"),
  invTotalPieces: el("invTotalPieces"),
  invTotalKg: el("invTotalKg"),

  totalIncome: el("totalIncome"),
  totalExpense: el("totalExpense"),
  cashBalance: el("cashBalance"),
  dailySales: el("dailySales"),
  weeklySales: el("weeklySales"),
  monthlySales: el("monthlySales"),
  profitSummary: el("profitSummary"),

  expenseAmount: el("expenseAmount"),
  expenseReason: el("expenseReason"),
  addExpense: el("addExpense"),
  historyList: el("historyList")
};

let cameraStream = null;

function loadData() {
  state.products = JSON.parse(localStorage.getItem(STORAGE.products) || "[]");
  state.sales = JSON.parse(localStorage.getItem(STORAGE.sales) || "[]");
  state.expenses = JSON.parse(localStorage.getItem(STORAGE.expenses) || "[]");
  normalizeStock();
  normalizeIds();
}

function saveProducts() {
  localStorage.setItem(STORAGE.products, JSON.stringify(state.products));
}

function saveSales() {
  localStorage.setItem(STORAGE.sales, JSON.stringify(state.sales));
}

function saveExpenses() {
  localStorage.setItem(STORAGE.expenses, JSON.stringify(state.expenses));
}

function normalizeStock() {
  let changed = false;
  state.products = state.products.map((p) => {
    if (typeof p.stock !== "number") {
      p.stock = 0;
      changed = true;
    }
    return p;
  });
  if (changed) saveProducts();
}

function normalizeIds() {
  let changed = false;
  const existing = new Set();
  state.products = state.products.map((p) => {
    if (!p.id || p.id.toString().length > 4) {
      p.id = generateShortId(existing);
      changed = true;
    }
    existing.add(p.id);
    return p;
  });
  if (changed) saveProducts();
}

function formatNumber(value) {
  const n = Math.round(Number(value) || 0);
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function formatPrice(value) {
  return formatNumber(value) + " so'm";
}

function formatWeight(kg) {
  if (kg >= 1) {
    const val = parseFloat(kg.toFixed(3)).toString();
    return val + " kg";
  }
  return Math.round(kg * 1000) + " g";
}

function formatStock(product) {
  if (product.type === "kg") {
    const val = Math.round((product.stock || 0) * 100) / 100;
    return val.toString() + " kg";
  }
  return formatNumber(product.stock || 0) + " dona";
}

function isLowStock(product) {
  if (product.type === "kg") return (product.stock || 0) < 2;
  return (product.stock || 0) < 10;
}

function generateShortId(existingSet) {
  const existing = existingSet || new Set(state.products.map((p) => p.id));
  let id = "";
  while (!id || existing.has(id)) {
    id = Math.floor(100 + Math.random() * 9900).toString();
  }
  return id;
}

function updateIdPreview() {
  if (state.editingId) return;
  state.nextId = generateShortId();
  ui.productIdPreview.value = state.nextId;
}

function updateStockLabel() {
  if (ui.productType.value === "kg") {
    ui.productStockLabel.textContent = "Boshlang'ich zaxira (kg)";
    ui.productStock.step = "0.01";
  } else {
    ui.productStockLabel.textContent = "Boshlang'ich zaxira (dona)";
    ui.productStock.step = "1";
  }
}

function showShopName() {
  const name = localStorage.getItem(STORAGE.shopName);
  if (!name) {
    ui.shopModal.classList.add("show");
    return;
  }
  ui.shopNameDisplay.textContent = name;
}

function loadTheme() {
  const theme = localStorage.getItem(STORAGE.theme);
  if (theme === "dark") {
    document.body.classList.add("dark");
  }
  updateThemeLabel();
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem(STORAGE.theme, document.body.classList.contains("dark") ? "dark" : "light");
  updateThemeLabel();
}

function updateThemeLabel() {
  ui.darkToggle.textContent = document.body.classList.contains("dark") ? "Yorug' rejim" : "Tungi rejim";
}

function saveShopName() {
  const name = ui.shopNameInput.value.trim();
  if (!name) return;
  localStorage.setItem(STORAGE.shopName, name);
  ui.shopNameDisplay.textContent = name;
  ui.shopModal.classList.remove("show");
}

function setActiveSection(sectionId) {
  ui.sections.forEach((section) => {
    section.classList.toggle("active", section.dataset.section === sectionId);
  });
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === sectionId);
  });
}

function renderProductList() {
  ui.productList.innerHTML = "";
  if (state.products.length === 0) {
    ui.productList.innerHTML = "<div class='list-item simple'>Mahsulotlar yo'q.</div>";
    return;
  }

  const html = state.products.map((product) => {
    const low = isLowStock(product);
    return `
      <div class="list-item" data-id="${product.id}">
        <div class="thumb">
          ${product.image ? `<img src="${product.image}" alt="${product.name}" />` : product.name.charAt(0)}
        </div>
        <div class="item-body">
          <strong>${product.name}</strong>
          <span class="subtle">ID: ${product.id}</span>
          ${product.category ? `<span class="subtle">${product.category}</span>` : ""}
          <span class="subtle">Zaxira: ${formatStock(product)}</span>
          ${low ? `<span class="badge">Kam zaxira</span>` : ""}
        </div>
        <div class="item-side">
          <span class="chip">${product.type === "kg" ? "KG" : "Dona"}</span>
          <span class="price">${formatPrice(product.price)}</span>
          <button class="btn secondary small edit-btn" data-id="${product.id}">Tahrirlash</button>
          <button class="btn secondary small delete-btn" data-id="${product.id}">O'chirish</button>
        </div>
      </div>
    `;
  }).join("");

  ui.productList.innerHTML = html;
  ui.productList.scrollTop = 0;
}

function renderSalesList() {
  const term = ui.salesSearch.value.trim().toLowerCase();
  const list = state.products.filter((p) => p.name.toLowerCase().includes(term));
  ui.salesProductList.innerHTML = "";

  if (list.length === 0) {
    ui.salesProductList.innerHTML = "<div class='list-item simple'>Mahsulot topilmadi.</div>";
    return;
  }

  const html = list.map((product) => {
    const low = isLowStock(product);
    return `
      <div class="list-item" data-id="${product.id}">
        <div class="thumb">
          ${product.image ? `<img src="${product.image}" alt="${product.name}" />` : product.name.charAt(0)}
        </div>
        <div class="item-body">
          <strong>${product.name}</strong>
          <span class="subtle">ID: ${product.id}</span>
          <span class="subtle">Zaxira: ${formatStock(product)}</span>
          ${low ? `<span class="badge">Kam zaxira</span>` : ""}
        </div>
        <div class="item-side">
          <span class="chip">${product.type === "kg" ? "KG" : "Dona"}</span>
          <span class="price">${formatPrice(product.price)}</span>
        </div>
      </div>
    `;
  }).join("");

  ui.salesProductList.innerHTML = html;
  ui.salesProductList.querySelectorAll(".list-item").forEach((item) => {
    item.addEventListener("click", () => selectProduct(item.dataset.id));
  });
}

function selectProduct(id) {
  const product = state.products.find((p) => p.id === id);
  state.selectedProduct = product || null;
  if (!product) {
    ui.selectedProduct.textContent = "Mahsulot topilmadi";
    return;
  }
  ui.selectedProduct.innerHTML = `<strong>${product.name}</strong> (${product.id})`;
  updateSalesUnit(product.type);
  ui.salesQty.value = "";
  updateAutoPrice();
}

function updateSalesUnit(type) {
  if (type === "kg") {
    ui.salesUnit.innerHTML = "<option value=\"kg\">Kg</option><option value=\"g\">Gramm</option>";
  } else {
    ui.salesUnit.innerHTML = "<option value=\"piece\">Dona</option>";
  }
}

function updateAutoPrice() {
  const product = state.selectedProduct;
  const qtyValue = parseFloat(ui.salesQty.value || 0);
  if (!product || qtyValue <= 0) {
    ui.autoPrice.textContent = formatPrice(0);
    return;
  }
  const unit = ui.salesUnit.value;
  let qty = qtyValue;
  if (product.type === "kg") {
    qty = unit === "g" ? qtyValue / 1000 : qtyValue;
  }
  ui.autoPrice.textContent = formatPrice(product.price * qty);
}

function addProduct() {
  const name = ui.productName.value.trim();
  const price = Math.round(parseFloat(ui.productPrice.value || 0));
  const type = ui.productType.value;
  const category = ui.productCategory.value.trim();
  const stockRaw = parseFloat(ui.productStock.value || 0);
  if (!name || price <= 0) {
    alert("Mahsulot nomi va narxini kiriting.");
    return;
  }
  const stock = type === "kg" ? stockRaw : Math.round(stockRaw);

  if (state.editingId) {
    const product = state.products.find((p) => p.id === state.editingId);
    if (!product) return;
    product.name = name;
    product.price = price;
    product.type = type;
    product.category = category;
    product.stock = stock || 0;
    if (state.imageEdited) {
      product.image = state.capturedImage || "";
    }
    saveProducts();
    clearProductForm();
    resetEditMode();
    renderAll();
    return;
  }

  const product = {
    id: state.nextId || generateShortId(),
    name,
    price,
    type,
    category,
    image: state.capturedImage,
    stock: stock || 0,
    createdAt: new Date().toISOString()
  };

  state.products.unshift(product);
  saveProducts();
  clearProductForm();
  resetEditMode();
  renderAll();
}

function clearProductForm() {
  ui.productName.value = "";
  ui.productPrice.value = "";
  ui.productCategory.value = "";
  ui.productStock.value = "";
  state.capturedImage = "";
  state.imageEdited = false;
  ui.cameraPreview.src = "";
  ui.cameraPreview.style.display = "none";
  ui.cameraVideo.style.display = "none";
  ui.cameraLabel.style.display = "block";
  stopCamera();
  updateStockLabel();
}

function resetEditMode() {
  state.editingId = null;
  ui.editBanner.classList.add("hidden");
  ui.cancelEdit.classList.add("hidden");
  ui.addProduct.textContent = "Mahsulot qo'shish";
  updateIdPreview();
}

function enterEdit(id) {
  const product = state.products.find((p) => p.id === id);
  if (!product) return;
  state.editingId = id;
  ui.editBanner.classList.remove("hidden");
  ui.cancelEdit.classList.remove("hidden");
  ui.addProduct.textContent = "Saqlash";
  ui.productName.value = product.name;
  ui.productPrice.value = product.price;
  ui.productType.value = product.type;
  ui.productCategory.value = product.category || "";
  ui.productStock.value = product.stock || 0;
  ui.productIdPreview.value = product.id;
  updateStockLabel();
  state.capturedImage = product.image || "";
  state.imageEdited = false;
  if (product.image) {
    ui.cameraPreview.src = product.image;
    ui.cameraPreview.style.display = "block";
    ui.cameraLabel.style.display = "none";
    ui.cameraVideo.style.display = "none";
  } else {
    ui.cameraPreview.style.display = "none";
    ui.cameraLabel.style.display = "block";
  }
  stopCamera();
}

function removeProduct(id) {
  if (!confirm("Mahsulotni o'chirasizmi?")) return;
  state.products = state.products.filter((p) => p.id !== id);
  saveProducts();
  renderAll();
}

function addToCart() {
  const product = state.selectedProduct;
  const qtyValue = parseFloat(ui.salesQty.value || 0);
  if (!product || qtyValue <= 0) {
    alert("Mahsulot va miqdorni kiriting.");
    return;
  }

  const unit = ui.salesUnit.value;
  let qty = qtyValue;
  if (product.type === "kg") {
    qty = unit === "g" ? qtyValue / 1000 : qtyValue;
  } else {
    qty = Math.round(qtyValue);
  }

  const existing = state.cart.find((item) => item.productId === product.id);
  if (existing) {
    existing.qty += qty;
    existing.total = existing.qty * existing.price;
  } else {
    state.cart.push({
      productId: product.id,
      name: product.name,
      type: product.type,
      qty,
      price: product.price,
      image: product.image,
      total: product.price * qty
    });
  }

  ui.salesQty.value = "";
  updateAutoPrice();
  renderCart();
}

function renderCart() {
  ui.cartList.innerHTML = "";
  let total = 0;

  if (state.cart.length === 0) {
    ui.cartList.innerHTML = "<div class='list-item simple'>Savat bo'sh.</div>";
    ui.grandTotal.textContent = formatPrice(0);
    return;
  }

  const html = state.cart.map((item, index) => {
    total += item.total;
    const qtyText = item.type === "kg" ? formatWeight(item.qty) : formatNumber(item.qty) + " dona";
    const unitPrice = item.type === "kg"
      ? `${formatPrice(item.price)} / kg`
      : `${formatPrice(item.price)} / dona`;
    return `
      <div class="cart-item">
        <div class="thumb">
          ${item.image ? `<img src="${item.image}" alt="${item.name}" />` : item.name.charAt(0)}
        </div>
        <div class="cart-body">
          <strong>${item.name}</strong>
          <span class="subtle">${qtyText}</span>
          <span class="subtle">${unitPrice}</span>
        </div>
        <div class="cart-side">
          <div class="price">${formatPrice(item.total)}</div>
          <button class="btn secondary small remove-item" data-index="${index}">O'chirish</button>
        </div>
      </div>
    `;
  }).join("");

  ui.cartList.innerHTML = html;
  ui.cartList.querySelectorAll(".remove-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cart.splice(Number(btn.dataset.index), 1);
      renderCart();
    });
  });
  ui.grandTotal.textContent = formatPrice(total);
}

function clearCart() {
  state.cart = [];
  renderCart();
}

function confirmSale() {
  if (state.cart.length === 0) {
    alert("Savat bo'sh.");
    return;
  }

  for (const item of state.cart) {
    const product = state.products.find((p) => p.id === item.productId);
    if (!product) continue;
    const newStock = (product.stock || 0) - item.qty;
    if (newStock < 0) {
      alert(`${product.name} uchun zaxira yetarli emas.`);
      return;
    }
  }

  const total = state.cart.reduce((sum, item) => sum + item.total, 0);
  const sale = {
    id: `S-${Date.now()}`,
    createdAt: new Date().toISOString(),
    total,
    items: state.cart.map((item) => ({ ...item }))
  };

  state.cart.forEach((item) => {
    const product = state.products.find((p) => p.id === item.productId);
    if (product) product.stock = (product.stock || 0) - item.qty;
  });

  state.sales.unshift(sale);
  saveSales();
  saveProducts();
  clearCart();
  renderAll();
  alert("Savdo muvaffaqiyatli saqlandi.");
}

function refreshInventorySelect() {
  ui.inventoryProduct.innerHTML = "";
  if (state.products.length === 0) {
    ui.inventoryProduct.innerHTML = "<option value=\"\">Mahsulot yo'q</option>";
    ui.inventoryProduct.disabled = true;
    return;
  }
  ui.inventoryProduct.disabled = false;
  ui.inventoryProduct.innerHTML = state.products
    .map((p) => `<option value="${p.id}">${p.name} (${p.type === "kg" ? "kg" : "dona"})</option>`)
    .join("");
  updateInventoryForm();
}

function updateInventoryForm() {
  const product = state.products.find((p) => p.id === ui.inventoryProduct.value);
  if (!product) {
    ui.inventoryLabel.textContent = "Miqdor";
    ui.inventoryQty.step = "1";
    ui.inventoryCurrent.textContent = "Joriy zaxira: 0";
    return;
  }
  if (product.type === "kg") {
    ui.inventoryLabel.textContent = "Vazn (kg)";
    ui.inventoryQty.step = "0.01";
  } else {
    ui.inventoryLabel.textContent = "Miqdor (dona)";
    ui.inventoryQty.step = "1";
  }
  ui.inventoryCurrent.textContent = `Joriy zaxira: ${formatStock(product)}`;
}

function addStock() {
  const product = state.products.find((p) => p.id === ui.inventoryProduct.value);
  const qtyRaw = parseFloat(ui.inventoryQty.value || 0);
  if (!product || qtyRaw <= 0) {
    alert("Mahsulot va miqdorni kiriting.");
    return;
  }
  const qty = product.type === "kg" ? qtyRaw : Math.round(qtyRaw);
  product.stock = (product.stock || 0) + qty;
  saveProducts();
  ui.inventoryQty.value = "";
  renderAll();
  alert("Kirim muvaffaqiyatli saqlandi.");
}

function renderLowStock() {
  const lowItems = state.products.filter(isLowStock);
  if (lowItems.length === 0) {
    ui.lowStockList.innerHTML = "<div class='list-item simple'>Kam zaxira yo'q.</div>";
    return;
  }
  ui.lowStockList.innerHTML = lowItems.map((product) => `
    <div class="list-item simple">
      <div class="item-body">
        <strong>${product.name}</strong>
        <span class="subtle">Zaxira: ${formatStock(product)}</span>
      </div>
    </div>
  `).join("");
}

function renderInventorySummary() {
  const totalProducts = state.products.length;
  const totalPieces = state.products
    .filter((p) => p.type === "piece")
    .reduce((sum, p) => sum + (p.stock || 0), 0);
  const totalKg = state.products
    .filter((p) => p.type === "kg")
    .reduce((sum, p) => sum + (p.stock || 0), 0);

  ui.invTotalProducts.textContent = totalProducts + " ta";
  ui.invTotalPieces.textContent = formatNumber(totalPieces) + " dona";
  const kgRounded = Math.round(totalKg * 100) / 100;
  ui.invTotalKg.textContent = kgRounded.toString() + " kg";
}

function addExpense() {
  const amount = Math.round(parseFloat(ui.expenseAmount.value || 0));
  const reason = ui.expenseReason.value.trim();
  if (amount <= 0 || !reason) {
    alert("Summa va sabab kiriting.");
    return;
  }
  state.expenses.unshift({
    id: `E-${Date.now()}`,
    amount,
    reason,
    createdAt: new Date().toISOString()
  });
  saveExpenses();
  ui.expenseAmount.value = "";
  ui.expenseReason.value = "";
  renderAll();
}

function renderCash() {
  const totalIncome = state.sales.reduce((sum, s) => sum + s.total, 0);
  const totalExpense = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  const balance = totalIncome - totalExpense;

  ui.totalIncome.textContent = formatPrice(totalIncome);
  ui.totalExpense.textContent = formatPrice(totalExpense);
  ui.cashBalance.textContent = formatPrice(balance);

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfDay);
  startOfWeek.setDate(startOfDay.getDate() - 6);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const daily = sumSalesBetween(startOfDay, now);
  const weekly = sumSalesBetween(startOfWeek, now);
  const monthly = sumSalesBetween(startOfMonth, now);

  ui.dailySales.textContent = formatPrice(daily);
  ui.weeklySales.textContent = formatPrice(weekly);
  ui.monthlySales.textContent = formatPrice(monthly);
  ui.profitSummary.textContent = formatPrice(balance);
}

function sumSalesBetween(start, end) {
  return state.sales
    .filter((sale) => {
      const date = new Date(sale.createdAt);
      return date >= start && date <= end;
    })
    .reduce((sum, sale) => sum + sale.total, 0);
}

function renderHistory() {
  const records = [
    ...state.sales.map((sale) => ({ type: "sale", data: sale })),
    ...state.expenses.map((exp) => ({ type: "expense", data: exp }))
  ].sort((a, b) => new Date(b.data.createdAt) - new Date(a.data.createdAt));

  if (records.length === 0) {
    ui.historyList.innerHTML = "<div class='list-item simple'>Tarix yo'q.</div>";
    return;
  }

  ui.historyList.innerHTML = records.map((record) => {
    if (record.type === "sale") {
      const sale = record.data;
      const detailLines = sale.items.map((it) => {
        const qty = it.type === "kg" ? formatWeight(it.qty) : formatNumber(it.qty) + " dona";
        return `${it.name} — ${qty} — ${formatPrice(it.total)}`;
      });
      return `
        <div class="list-item history-item">
          <div class="item-body">
            <strong>Savdo</strong>
            <span class="subtle">${new Date(sale.createdAt).toLocaleString()}</span>
            <div class="history-lines">
              ${detailLines.map((line) => `<div class="history-line">${line}</div>`).join("")}
            </div>
          </div>
          <div class="item-side">
            <span class="price">${formatPrice(sale.total)}</span>
          </div>
        </div>
      `;
    }
    const exp = record.data;
    return `
      <div class="list-item history-item">
        <div class="item-body">
          <strong>Chiqim</strong>
          <span class="subtle">${new Date(exp.createdAt).toLocaleString()}</span>
          <div class="history-lines">
            <div class="history-line">${exp.reason}</div>
          </div>
        </div>
        <div class="item-side">
          <span class="price">${formatPrice(exp.amount)}</span>
        </div>
      </div>
    `;
  }).join("");
}

function renderAll() {
  renderProductList();
  renderSalesList();
  renderCart();
  renderLowStock();
  renderInventorySummary();
  renderCash();
  renderHistory();
  refreshInventorySelect();
}

async function startCamera() {
  if (cameraStream) return;
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
      audio: false
    });
    ui.cameraVideo.srcObject = cameraStream;
    ui.cameraVideo.style.display = "block";
    ui.cameraPreview.style.display = "none";
    ui.cameraLabel.style.display = "none";
  } catch (err) {
    alert("Kameraga ruxsat berilmadi.");
  }
}

function stopCamera() {
  if (!cameraStream) return;
  cameraStream.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  ui.cameraVideo.srcObject = null;
  ui.cameraVideo.style.display = "none";
}

async function capturePhoto() {
  if (!cameraStream) {
    await startCamera();
  }
  if (!cameraStream) return;
  if (ui.cameraVideo.videoWidth === 0) {
    setTimeout(capturePhoto, 300);
    return;
  }
  ui.cameraCanvas.width = ui.cameraVideo.videoWidth;
  ui.cameraCanvas.height = ui.cameraVideo.videoHeight;
  const ctx = ui.cameraCanvas.getContext("2d");
  ctx.drawImage(ui.cameraVideo, 0, 0, ui.cameraCanvas.width, ui.cameraCanvas.height);
  state.capturedImage = ui.cameraCanvas.toDataURL("image/jpeg", 0.85);
  state.imageEdited = true;
  ui.cameraPreview.src = state.capturedImage;
  ui.cameraPreview.style.display = "block";
  ui.cameraVideo.style.display = "none";
  ui.cameraLabel.style.display = "none";
}

function clearPhoto() {
  state.capturedImage = "";
  state.imageEdited = true;
  ui.cameraPreview.src = "";
  ui.cameraPreview.style.display = "none";
  ui.cameraLabel.style.display = "block";
  stopCamera();
}

function bindEvents() {
  ui.saveShopName.addEventListener("click", saveShopName);
  ui.shopNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveShopName();
    }
  });
  ui.darkToggle.addEventListener("click", toggleTheme);

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => setActiveSection(btn.dataset.section));
  });

  ui.productType.addEventListener("change", () => {
    updateStockLabel();
    updateIdPreview();
  });
  ui.addProduct.addEventListener("click", addProduct);
  ui.cancelEdit.addEventListener("click", () => {
    clearProductForm();
    resetEditMode();
  });
  ui.startCamera.addEventListener("click", startCamera);
  ui.capturePhoto.addEventListener("click", capturePhoto);
  ui.clearPhoto.addEventListener("click", clearPhoto);

  ui.productList.addEventListener("click", (e) => {
    const deleteBtn = e.target.closest(".delete-btn");
    if (deleteBtn) {
      removeProduct(deleteBtn.dataset.id);
      return;
    }
    const editBtn = e.target.closest(".edit-btn");
    if (editBtn) {
      enterEdit(editBtn.dataset.id);
    }
  });

  ui.salesSearch.addEventListener("input", renderSalesList);
  ui.salesFind.addEventListener("click", () => selectProduct(ui.salesId.value.trim()));
  ui.salesId.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      selectProduct(ui.salesId.value.trim());
    }
  });
  ui.salesQty.addEventListener("input", updateAutoPrice);
  ui.salesUnit.addEventListener("change", updateAutoPrice);
  ui.addToCart.addEventListener("click", addToCart);
  ui.confirmSale.addEventListener("click", confirmSale);
  ui.clearCart.addEventListener("click", clearCart);

  ui.inventoryProduct.addEventListener("change", updateInventoryForm);
  ui.addStock.addEventListener("click", addStock);

  ui.addExpense.addEventListener("click", addExpense);
}

function init() {
  loadData();
  updateIdPreview();
  updateStockLabel();
  showShopName();
  loadTheme();
  updateSalesUnit("piece");
  bindEvents();
  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
