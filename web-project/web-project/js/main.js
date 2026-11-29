/* Kẹo Con – main.js (jQuery 3 + Bootstrap 5) */
$(function () {
  /* ===== Tiện ích ===== */
  const money = n => Number(n).toLocaleString("vi-VN") + " VNĐ";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const load = (k, d) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? d }
    catch { return d }
  };
  const go = u => setTimeout(() => location.href = u, 900);
  const user = () => load("kc_session", null);

  /* Thông báo nổi: thành phần Toast của Bootstrap */
  function toast(msg) {
    $("#tmsg").text(msg);
    bootstrap.Toast.getOrCreateInstance($("#t")[0], { delay: 2000 }).show();
  }
  const save = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true }
    catch { toast("Bộ nhớ trình duyệt đã đầy!"); return false }
  };

  /* ===== Dữ liệu sản phẩm ===== */
  const PRODUCTS = [
    ["KẸO MÚT", 60000], ["KẸO DẺO", 60000], ["KẸO SÔ CÔ LA", 120000],
    ["KẸO CỨNG", 50000], ["KẸO BẠC HÀ", 50000], ["KẸO POP ROCKS", 50000],
    ["KẸO KÉO", 60000], ["KẸO NOUGAT", 100000]
  ].map(([name, price], i) => ({
    id: "p" + (i + 1), name, price,
    img: `images/product-0${i + 1}.jpg`,
    desc: "Kẹo nhập khẩu chính hãng, hương vị thơm ngon, phù hợp làm quà tặng."
  }));

  /* Một ô của lưới Bootstrap chứa thẻ sản phẩm */
  const col = p => `<div class="col"><a class="kcard" href="product.html?id=${p.id}">
      <img src="${p.img}" alt="${esc(p.name)}">
      <div class="lab">${esc(p.name)}</div>
      <div class="price">${money(p.price)} 🛒</div></a></div>`;

  /* ===== Giỏ hàng ===== */
  const cart = () => load("kc_cart", []);
  const setCart = c => { save("kc_cart", c); updateCount() };

  function updateCount(bump) {
    const $c = $("#cc");
    $c.text(cart().reduce((s, c) => s + c.qty, 0));
    if (bump) { $c.removeClass("bump"); void $c[0].offsetWidth; $c.addClass("bump") }
  }
  function addToCart(id, now) {
    const c = cart(), size = $("#sz .on").text(), qty = +$("#qn").text(),
          x = c.find(i => i.id == id && i.size == size);
    x ? x.qty += qty : c.push({ id, size, qty });
    setCart(c); updateCount(true);
    if (now) location.href = "cart.html"; else toast("Đã thêm vào giỏ hàng");
  }
  function cartQty(i, d) {
    const c = cart(); c[i].qty = Math.max(1, c[i].qty + d); setCart(c); renderCart();
  }
  function cartDel(i) { const c = cart(); c.splice(i, 1); setCart(c); renderCart() }
  function checkout() {
    if (!user()) {
      toast("Vui lòng đăng nhập để thanh toán"); go("login.html"); return;
    }
    setCart([]); toast("Đặt hàng thành công (demo)"); renderCart();
  }
  function renderCart() {
    const rows = cart().map((c, i) => ({ ...c, i, p: PRODUCTS.find(p => p.id == c.id) }))
                       .filter(r => r.p);
    if (!rows.length) {
      $("#cartbox").html('<p class="text-center">Giỏ hàng trống. ' +
        '<a href="products.html"><u>Tiếp tục mua sắm</u></a></p>');
      return;
    }
    const total = rows.reduce((s, r) => s + r.p.price * r.qty, 0);
    const trs = $.map(rows, r => `<tr><td>${esc(r.p.name)} (${r.size})</td>
      <td>${money(r.p.price)}</td>
      <td><button class="pill" data-act="qty" data-i="${r.i}" data-d="-1">−</button>
          <b>${r.qty}</b>
          <button class="pill" data-act="qty" data-i="${r.i}" data-d="1">+</button></td>
      <td>${money(r.p.price * r.qty)}</td>
      <td><button class="pill" data-act="del" data-i="${r.i}">✕</button></td></tr>`);
    $("#cartbox").html(`<div class="table-responsive"><table class="table align-middle">
      <tr><th>Sản phẩm</th><th>Đơn giá</th><th>SL</th><th>Thành tiền</th><th></th></tr>
      ${trs.join("")}</table></div>
      <h2 class="text-end">Tổng: ${money(total)}</h2>
      <p class="text-end"><button class="btn btn-kc" data-act="checkout">Thanh toán</button></p>`);
  }
  $("#cartbox").on("click", "[data-act]", function () {
    const $b = $(this), i = +$b.data("i");
    switch ($b.data("act")) {
      case "qty": cartQty(i, +$b.data("d")); break;
      case "del": cartDel(i); break;
      case "checkout": checkout(); break;
    }
  });

  /* ===== Trang Sản phẩm: tìm kiếm và sắp xếp ===== */
  function renderProducts() {
    const q = $.trim($("#pq").val()).toLowerCase(), s = $("#ps").val();
    const l = PRODUCTS.filter(p => p.name.toLowerCase().includes(q));
    if (s == "asc")  l.sort((a, b) => a.price - b.price);
    if (s == "desc") l.sort((a, b) => b.price - a.price);
    if (s == "name") l.sort((a, b) => a.name.localeCompare(b.name, "vi"));
    $("#pg").html(l.map(col).join("") ||
                  '<p class="col-12 text-center">Không tìm thấy sản phẩm.</p>');
    $("#pcount").text(`${l.length}/${PRODUCTS.length} sản phẩm`);
    reveal();
  }
  function initProducts() {
    $("#pq").val(new URLSearchParams(location.search).get("q") || "");
    $("#pq").on("input", renderProducts);
    $("#ps").on("change", renderProducts);
    renderProducts();
  }

  /* ===== Chi tiết sản phẩm ===== */
  function initProduct() {
    const id = new URLSearchParams(location.search).get("id"),
          p = PRODUCTS.find(x => x.id === id);
    if (!p) {
      $("#app").html('<h1>Không tìm thấy sản phẩm</h1><p class="links">' +
        '<a href="products.html"><u>← Về danh sách sản phẩm</u></a></p>');
      return;
    }
    document.title = p.name + " – Kẹo Con";
    $("#app").html(`<div class="row g-4">
      <div class="col-md-5"><div class="kcard"><img src="${p.img}" alt="${esc(p.name)}">
        <div class="lab">${esc(p.name)}</div>
        <div class="price">${money(p.price)}</div></div></div>
      <div class="col-md-7"><div class="box">
        <h2 class="mt-0">${esc(p.name)}</h2>
        <p>Mã sản phẩm: ${p.id}<br>Giá: ${money(p.price)} / Loại</p>
        <div id="sz" class="d-flex flex-wrap gap-2">${["500g", "800g", "1kg"].map((s, i) =>
          `<button class="pill${i ? "" : " on"}" data-size>${s}</button>`).join("")}</div>
        <h3>Số lượng</h3>
        <div><button class="pill" data-qty="-1">−</button>
          <b id="qn" class="px-3">1</b>
          <button class="pill" data-qty="1">+</button></div>
        <p class="d-flex flex-wrap gap-3 mt-3">
          <button class="btn btn-kc" data-add="${p.id}">Thêm vào giỏ hàng</button>
          <button class="btn btn-kc" data-add="${p.id}" data-now="1">Mua ngay</button></p>
      </div></div></div>
      <ul class="nav nav-tabs" role="tablist">
        <li class="nav-item"><button class="nav-link active" data-bs-toggle="tab"
          data-bs-target="#tab-desc" type="button" role="tab">MÔ TẢ</button></li>
        <li class="nav-item"><button class="nav-link" data-bs-toggle="tab"
          data-bs-target="#tab-ship" type="button" role="tab">GIAO HÀNG VÀ ĐỔI TRẢ</button></li>
      </ul>
      <div class="tab-content">
        <div class="tab-pane fade show active pane" id="tab-desc">${esc(p.desc)}</div>
        <div class="tab-pane fade pane" id="tab-ship">Giao nhanh nội thành trong 2 giờ,
          tỉnh khác 2–4 ngày. Đổi trả trong 3 ngày nếu sản phẩm lỗi hoặc hư hỏng do
          vận chuyển.</div>
      </div>
      <h2 class="mt-4">Có thể bạn thích</h2>
      <div class="row row-cols-2 row-cols-md-4 g-4">${PRODUCTS.filter(x => x.id !== id)
        .slice(0, 4).map(col).join("")}</div>`);
  }
  $("#app").on("click", "[data-size]", function () {
    $("#sz .pill").removeClass("on"); $(this).addClass("on");
  });
  $("#app").on("click", "[data-qty]", function () {
    const $n = $("#qn");
    $n.text(Math.max(1, +$n.text() + +$(this).data("qty")));
  });
  $("#app").on("click", "[data-add]", function () {
    addToCart($(this).data("add"), $(this).data("now"));
  });

  /* ===== Tài khoản và biểu mẫu ===== */
  $("form[data-f]").on("submit", function (e) {
    e.preventDefault();
    const v = {};
    $.each($(this).serializeArray(), (_, f) => v[f.name] = f.value);
    const k = $(this).data("f"), users = load("kc_users", []),
          mail = (v.email || "").trim().toLowerCase();
    if (v.email && !/^\S+@\S+\.\S+$/.test(mail)) return toast("Email không hợp lệ");
    if (k == "register") {
      if (v.name.trim().length < 2) return toast("Họ tên quá ngắn");
      if (v.password.length < 6) return toast("Mật khẩu tối thiểu 6 ký tự");
      if (v.password != v.confirm) return toast("Mật khẩu nhập lại không khớp");
      if (users.some(u => u.email == mail)) return toast("Email này đã được đăng kí");
      users.push({ name: v.name.trim(), email: mail, password: v.password });
      save("kc_users", users); toast("Đăng kí thành công!"); go("login.html");
    }
    if (k == "login") {
      const u = users.find(u => u.email == mail && u.password == v.password);
      if (!u) return toast("Sai email hoặc mật khẩu");
      save("kc_session", { name: u.name, email: u.email });
      toast("Xin chào " + u.name); go("index.html");
    }
    if (k == "change") {
      const s = user();
      if (!s) { toast("Bạn cần đăng nhập trước"); return go("login.html") }
      const u = users.find(u => u.email == s.email);
      if (!u || u.password != v.old) return toast("Mật khẩu cũ không đúng");
      if (v.password.length < 6) return toast("Mật khẩu mới tối thiểu 6 ký tự");
      if (v.password != v.confirm) return toast("Mật khẩu nhập lại không khớp");
      u.password = v.password; save("kc_users", users);
      this.reset(); toast("Đổi mật khẩu thành công!");
    }
    if (k == "feedback") {
      if (v.message.trim().length < 10) return toast("Nội dung góp ý tối thiểu 10 ký tự");
      const l = load("kc_feedback", []);
      l.push({ ...v, time: new Date().toLocaleString("vi-VN") });
      save("kc_feedback", l); this.reset(); toast("Cảm ơn bạn đã góp ý!");
    }
  });

  /* ===== Hiệu ứng và giao diện chung ===== */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { $(e.target).addClass("in"); io.unobserve(e.target) }
  }), { threshold: .1 });
  function reveal() {
    $("main h1, main .promo, main .news, main .kcard, main .accordion-item, " +
      ".about, .form").each(function () {
      if (!$(this).data("r")) {
        $(this).data("r", 1).addClass("reveal"); io.observe(this);
      }
    });
  }

  const page = $("body").data("page"),
        file = location.pathname.split("/").pop() || "index.html";

  /* Đánh dấu mục menu đang xem */
  $("#nav .nav-link").each(function () {
    $(this).toggleClass("active",
      $(this).attr("href") == (file == "product.html" ? "products.html" : file));
  });

  /* Đăng xuất: hộp thoại Modal của Bootstrap */
  $("body").append(`<div class="modal fade" id="logoutModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
      <div class="modal-header"><h5 class="modal-title">Đăng xuất</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button></div>
      <div class="modal-body">Bạn có chắc muốn đăng xuất không?</div>
      <div class="modal-footer"><button class="pill" data-bs-dismiss="modal">Ở lại</button>
        <button class="btn btn-kc" id="doLogout">Đăng xuất</button></div>
    </div></div></div>`);
  const s = user();
  if (s) {
    $("#acc").html(`<i class="ic">👤</i>${esc(s.name)} (Thoát)`).attr("href", "#")
      .on("click", e => {
        e.preventDefault();
        bootstrap.Modal.getOrCreateInstance($("#logoutModal")[0]).show();
      });
  }
  $("#doLogout").on("click", () => { localStorage.removeItem("kc_session"); location.reload() });

  /* Cuộn mượt tới neo trong trang (#promo, #news) */
  $('a[href*="#"]').on("click", function (e) {
    const [path, hash] = $(this).attr("href").split("#");
    if (!hash || (path !== "" && path !== file)) return;
    const $t = $("#" + hash);
    if ($t.length) {
      e.preventDefault();
      $("html, body").animate({ scrollTop: $t.offset().top - 10 }, 500);
    }
  });

  /* Nút lên đầu trang: hiện/ẩn bằng fadeIn/fadeOut khi cuộn */
  const $top = $('<button id="toTop" class="btn btn-kc" aria-label="Lên đầu trang">↑</button>')
    .hide().appendTo("body");
  let topShown = false;
  $(window).on("scroll", () => {
    const show = $(window).scrollTop() > 300;
    if (show !== topShown) { topShown = show; show ? $top.fadeIn(200) : $top.fadeOut(200) }
  });
  $top.on("click", () => $("html, body").animate({ scrollTop: 0 }, 400));

  /* ===== Khởi tạo theo từng trang ===== */
  updateCount();
  if (page == "home") $("#featured").html(PRODUCTS.slice(0, 4).map(col).join(""));
  if (page == "products") initProducts();
  if (page == "product") initProduct();
  if (page == "cart") renderCart();
  reveal();
});
