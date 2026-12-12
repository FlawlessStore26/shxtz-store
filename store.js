// === รายการสินค้าใน Store SHXTZ (แก้ไขชื่อ รูปภาพ และราคาได้ตรงนี้ครับ) ===
const STORE_PRODUCTS = [
  {
    id: 'p1',
    name: 'สติกเกอร์เซ็ต SHXTZ Racing V.1',
    desc: 'PVC กันน้ำ 100% เคลือบด้าน (1 แผ่น A4)',
    price: 65,
    image: 'logo.png.png'
  },
  {
    id: 'p2',
    name: 'สติกเกอร์แต่งซิ่ง โฮโลแกรม SHXTZ',
    desc: 'PET โฮโลแกรมสะท้อนแสงวิบวับ ขนาด 10x5 ซม.',
    price: 35,
    image: 'logo.png.png'
  },
  {
    id: 'p3',
    name: 'พวงกุญแจอะคริลิค SHXTZ',
    desc: 'พิมพ์ 2 ด้าน หนา 3 มม. พร้อมห่วงโซ่ไข่ปลา',
    price: 89,
    image: 'logo.png.png'
  },
  {
    id: 'p4',
    name: 'สติกเกอร์ทีมงาน SHXTZ (รุ่นพิเศษ)',
    desc: 'งานตัดประกอบ 2 ชั้น สะท้อนแสง ทนแดดทนฝน',
    price: 99,
    image: 'logo.png.png'
  }
];

let cart = {};
const STORE_CODES = {
  "SHXTZ10": 0.10,
  "VIP15": 0.15
};
let storeDiscountRate = 0;
let storeAppliedCode = "";

// ฟังก์ชันสร้างรหัสตรวจสอบบิล (ป้องกันการแอบแก้ตัวเลขในลิงก์)
function makeBillSignature(str) {
  let hash = 5381;
  const secret = str + "_SHXTZ_VERIFY_2026";
  for (let i = 0; i < secret.length; i++) {
    hash = ((hash << 5) + hash) + secret.charCodeAt(i);
  }
  return Math.abs(hash).toString(36).toUpperCase();
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  grid.innerHTML = STORE_PRODUCTS.map(p => {
    const qty = cart[p.id] || 0;
    return '<div class="product-card">' +
      '<div>' +
        '<img src="' + p.image + '" alt="' + p.name + '" class="product-img" onerror="this.style.display=\'none\'">' +
        '<div class="product-body">' +
          '<div class="product-title">' + p.name + '</div>' +
          '<div class="product-desc">' + p.desc + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="product-body" style="padding-top:0;">' +
        '<div class="product-footer">' +
          '<span style="font-weight:700; font-size:16px;">฿' + p.price + '</span>' +
          '<div class="qty-box">' +
            '<button type="button" class="qty-btn" onclick="updateCart(\'' + p.id + '\', -1)">-</button>' +
            '<span style="min-width:20px; text-align:center; font-weight:600;">' + qty + '</span>' +
            '<button type="button" class="qty-btn" onclick="updateCart(\'' + p.id + '\', 1)">+</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function updateCart(id, delta) {
  const current = cart[id] || 0;
  const next = Math.max(0, current + delta);
  if (next === 0) {
    delete cart[id];
  } else {
    cart[id] = next;
  }
  renderProducts();
  calculateStoreTotal();
}

function applyStorePromo() {
  const inputEl = document.getElementById('storePromoInput');
  const msgEl = document.getElementById('storePromoMsg');
  if (!inputEl || !msgEl) return;

  const code = inputEl.value.trim().toUpperCase();
  if (STORE_CODES[code]) {
    storeDiscountRate = STORE_CODES[code];
    storeAppliedCode = code;
    msgEl.style.color = "#4ade80";
    msgEl.textContent = "✓ ใช้โค้ด " + code + " สำเร็จ! ลด " + (storeDiscountRate * 100) + "%";
  } else {
    storeDiscountRate = 0;
    storeAppliedCode = "";
    msgEl.style.color = "#f87171";
    msgEl.textContent = "✕ ไม่พบโค้ดส่วนลดนี้";
  }
  calculateStoreTotal();
}

function calculateStoreTotal() {
  const listEl = document.getElementById('cartItemsList');
  let subtotal = 0;
  let itemLines = [];

  STORE_PRODUCTS.forEach(p => {
    const qty = cart[p.id] || 0;
    if (qty > 0) {
      const itemTotal = p.price * qty;
      subtotal += itemTotal;
      itemLines.push('<div style="display:flex; justify-content:space-between;"><span>' + p.name + ' x' + qty + '</span><span style="font-weight:600;">฿' + itemTotal + '</span></div>');
    }
  });

  if (itemLines.length === 0) {
    listEl.innerHTML = '<span style="color:#a1a1aa;">ยังไม่ได้เลือกสินค้า (กดปุ่ม + ที่สินค้าด้านซ้าย)</span>';
    document.getElementById('storeShipping').textContent = '฿0';
    document.getElementById('storeTotalPrice').textContent = '฿0';
    updateStoreLineLink(0, 0, 0);
    return;
  }

  listEl.innerHTML = itemLines.join('');
  const discount = Math.floor(subtotal * storeDiscountRate);
  const afterDiscount = subtotal - discount;
  const shipping = afterDiscount >= 300 ? 0 : 50;
  const finalTotal = afterDiscount + shipping;

  document.getElementById('storeShipping').textContent = shipping === 0 ? 'ส่งฟรี! (฿0)' : '+ ฿' + shipping;
  document.getElementById('storeTotalPrice').textContent = '฿' + finalTotal.toLocaleString();

  updateStoreLineLink(subtotal, discount, shipping, finalTotal);
}

function updateStoreLineLink(subtotal, discount, shipping, finalTotal) {
  const btn = document.getElementById('storeLineBtn');
  if (!btn) return;
  const lineId = '@686bbdxs'; // <-- เปลี่ยนเป็น LINE ID ของร้านพี่เขาตรงนี้ครับ

  let orderDetails = [];
  let compactItems = [];
  STORE_PRODUCTS.forEach(p => {
    if (cart[p.id] > 0) {
      orderDetails.push('• ' + p.name + ' x ' + cart[p.id] + ' ชิ้น (฿' + (p.price * cart[p.id]) + ')');
      compactItems.push(p.id + ':' + cart[p.id]);
    }
  });

  if (orderDetails.length === 0) {
    btn.href = '#';
    btn.onclick = function(e) {
      e.preventDefault();
      alert('กรุณากดปุ่ม + เลือกสินค้าอย่างน้อย 1 รายการก่อนสั่งซื้อครับ');
    };
    return;
  }

  // สร้างข้อมูลบิลเข้ารหัสพร้อมลายเซ็นป้องกันการแก้ไข
  const rawPayload = compactItems.join(',') + '|' + (storeAppliedCode || 'NONE') + '|' + discount + '|' + shipping + '|' + finalTotal;
  const sig = makeBillSignature(rawPayload);
  const encodedBill = btoa(encodeURIComponent(rawPayload + '|' + sig));
  const baseUrl = window.location.origin + window.location.pathname;
  const verifyUrl = baseUrl + '?bill=' + encodedBill;

  const promoText = storeAppliedCode ? '• โค้ดส่วนลด: ' + storeAppliedCode + ' (-฿' + discount + ')\n' : '';
  const msg = 'สวัสดีครับ สนใจสั่งซื้อสินค้าจากร้าน SHXTZ\n' +
              orderDetails.join('\n') + '\n' +
              promoText +
              '• ค่าจัดส่ง: ฿' + shipping + '\n' +
              '• ยอดรวมสุทธิ: ฿' + finalTotal.toLocaleString() + '\n' +
              '🔎 เช็กบิลจริง: ' + verifyUrl;

  const text = encodeURIComponent(msg);
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  if (isMobile) {
    btn.href = 'https://' + 'line.me/R/oaMessage/' + lineId + '/?' + text;
    btn.onclick = null;
  } else {
    btn.href = 'https://' + 'line.me/R/ti/p/' + lineId;
    btn.onclick = function() {
      navigator.clipboard.writeText(msg);
      alert('คัดลอกรายการสั่งซื้อเรียบร้อยแล้ว! กดวาง (Ctrl+V) ในแชท LINE ได้เลยครับ');
    };
  }
}

// ตรวจสอบและแสดงหน้าต่างบิลของแท้เมื่อเจ้าของร้านกดลิงก์จากแชท LINE
function checkReceiptParam() {
  const params = new URLSearchParams(window.location.search);
  const billParam = params.get('bill');
  if (!billParam) return;

  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;';

  try {
    const decoded = decodeURIComponent(atob(billParam));
    const parts = decoded.split('|');
    if (parts.length !== 6) throw new Error('Invalid format');

    const [itemsStr, code, discountStr, shippingStr, totalStr, sig] = parts;
    const rawPayload = [itemsStr, code, discountStr, shippingStr, totalStr].join('|');
    const expectedSig = makeBillSignature(rawPayload);

    if (sig !== expectedSig) {
      throw new Error('Signature mismatch');
    }

    let itemsHtml = '';
    itemsStr.split(',').forEach(pair => {
      const [id, qty] = pair.split(':');
      const prod = STORE_PRODUCTS.find(x => x.id === id);
      const name = prod ? prod.name : id;
      const linePrice = prod ? (prod.price * Number(qty)) : 0;
      itemsHtml += '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #27272a;"><span>' + name + ' x' + qty + '</span><strong>฿' + linePrice + '</strong></div>';
    });

    modal.innerHTML = '<div style="background:#18181b;border:2px solid #4ade80;border-radius:16px;max-width:420px;width:100%;padding:24px;color:#fafafa;font-family:sans-serif;">' +
      '<div style="color:#4ade80;font-weight:700;font-size:18px;margin-bottom:4px;">✓ บิลของแท้จากระบบ SHXTZ</div>' +
      '<div style="font-size:12px;color:#a1a1aa;margin-bottom:16px;">ข้อมูลถูกต้อง 100% ไม่มีการแก้ไขตัวเลข</div>' +
      itemsHtml +
      '<div style="margin-top:12px;font-size:13px;color:#d4d4d8;">' +
        '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span>โค้ดส่วนลด (' + code + '):</span><span style="color:#4ade80;">-฿' + discountStr + '</span></div>' +
        '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span>ค่าจัดส่ง:</span><span>฿' + shippingStr + '</span></div>' +
        '<div style="display:flex;justify-content:space-between;padding:10px 0;margin-top:6px;border-top:1px solid #3f3f46;font-size:18px;font-weight:700;"><span>ยอดสุทธิที่ต้องชำระ:</span><span>฿' + Number(totalStr).toLocaleString() + '</span></div>' +
      '</div>' +
      '<button onclick="this.parentElement.parentElement.remove()" style="margin-top:16px;width:100%;padding:12px;border-radius:10px;border:none;background:#ffffff;color:#09090b;font-weight:700;cursor:pointer;">ปิดหน้าต่างตรวจสอบ</button>' +
    '</div>';
  } catch (e) {
    modal.innerHTML = '<div style="background:#18181b;border:2px solid #f87171;border-radius:16px;max-width:400px;width:100%;padding:24px;color:#fafafa;text-align:center;font-family:sans-serif;">' +
      '<div style="color:#f87171;font-weight:700;font-size:18px;margin-bottom:8px;">⚠️ คำเตือน: ลิงก์บิลถูกแก้ไข!</div>' +
      '<div style="font-size:13px;color:#a1a1aa;margin-bottom:18px;">รหัสตรวจสอบไม่ตรงกับระบบ อาจมีการแก้ไขยอดเงินหรือโค้ดส่วนลดในข้อความ</div>' +
      '<button onclick="this.parentElement.parentElement.remove()" style="width:100%;padding:12px;border-radius:10px;border:none;background:#f87171;color:#09090b;font-weight:700;cursor:pointer;">รับทราบ</button>' +
    '</div>';
  }
  document.body.appendChild(modal);
}

function toggleThemeStore() {
  document.body.classList.toggle('dark-theme');
  document.body.classList.toggle('dark-mode');
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = document.body.classList.contains('dark-theme') ? '☀️ โหมดสว่าง' : '🌙 โหมดมืด';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  calculateStoreTotal();
  checkReceiptParam();
});
