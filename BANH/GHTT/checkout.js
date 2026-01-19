/**
 * CHECKOUT LOGIC - BAKES SAIGON (FULL INTEGRATED)
 */

// 1. Khởi tạo dữ liệu
const State = {
    qty: parseInt(localStorage.getItem('checkout_qty')) || 1,
    unitPrice: parseInt(localStorage.getItem('checkout_unit_price')) || 68000,
    shippingFee: 35000, 
    tipAmount: 0, 
    get subtotal() { return this.qty * this.unitPrice; },
    get total() { 
        return (this.subtotal || 0) + (this.shippingFee || 0) + (this.tipAmount || 0); 
    }
};

// 2. Tiện ích định dạng tiền
const formatVND = (num) => num.toLocaleString('vi-VN') + ' ₫';

// 3. Cập nhật giao diện tóm tắt đơn hàng (Cột phải)
function renderSummary() {
    const shippingText = State.shippingFee === 0 ? "Miễn phí" : formatVND(State.shippingFee);
    
    const uiMap = {
        'cart-qty': State.qty,
        'product-total-price': formatVND(State.subtotal),
        'subtotal': formatVND(State.subtotal),
        'shipping-fee': shippingText,
        'tip-fee': formatVND(State.tipAmount),
        'final-total': `<small>VND</small> ${formatVND(State.total)}`
    };

    for (const [id, value] of Object.entries(uiMap)) {
        const el = document.getElementById(id);
        if (el) {
            if (id === 'final-total') el.innerHTML = value;
            else el.textContent = value;
        }
    }
}

// 4. Chuyển đổi Vận chuyển (delivery) / Lấy hàng (pickup)
window.toggleShipping = function(type) {
    const isShipping = type === 'delivery'; 
    
    const sections = {
        shippingMethod: document.getElementById('delivery-method-section'),
        pickup: document.getElementById('pickup-location-section'),
        address: document.getElementById('shipping-address-section'),
        payment: document.getElementById('payment-section-wrapper'),
        billing: document.getElementById('billing-address-section'), 
        tip: document.getElementById('tip-section-wrapper'),
        footer: document.getElementById('checkout-footer')
    };

    if (sections.shippingMethod) sections.shippingMethod.style.display = isShipping ? 'block' : 'none';
    if (sections.pickup) sections.pickup.style.display = isShipping ? 'none' : 'block';
    if (sections.billing) sections.billing.style.display = isShipping ? 'block' : 'none';
    
    if (isShipping) {
        if (sections.address) sections.address.style.order = "1";
        if (sections.shippingMethod) sections.shippingMethod.style.order = "2";
        if (sections.payment) sections.payment.style.order = "3";
        if (sections.billing) sections.billing.style.order = "4"; 
        if (sections.tip) sections.tip.style.order = "5";
        if (sections.footer) sections.footer.style.order = "6";
    } else {
        if (sections.pickup) sections.pickup.style.order = "1";
        if (sections.payment) sections.payment.style.order = "2";
        if (sections.address) sections.address.style.order = "3";
        if (sections.tip) sections.tip.style.order = "4";
        if (sections.footer) sections.footer.style.order = "5";
    }

    document.querySelectorAll('.shipping-options .radio-card').forEach((tab, index) => {
        const shouldSelect = (isShipping && index === 0) || (!isShipping && index === 1);
        tab.classList.toggle('selected', shouldSelect);
    });

    if (!isShipping) {
        State.shippingFee = 0;
    } else {
        const activePrice = sections.shippingMethod?.querySelector('.radio-card.selected .price');
        State.shippingFee = activePrice ? parseInt(activePrice.textContent.replace(/\D/g, '')) : 35000;
    }
    renderSummary();
};

// 5. LOGIC TIỀN BOA (TIP)
window.toggleTipSection = function(checkbox) {
    const area = document.getElementById('tip-content-area');
    if (!area) return;
    area.style.display = checkbox.checked ? 'block' : 'none';
    
    if (checkbox.checked) {
        const sub = State.subtotal || 0;
        const v5 = Math.round(sub * 0.05);
        const v10 = Math.round(sub * 0.1);
        const el5 = document.getElementById('tip-5-val');
        const el10 = document.getElementById('tip-10-val');
        if(el5) el5.textContent = formatVND(v5);
        if(el10) el10.textContent = formatVND(v10);
    } else {
        State.tipAmount = 0;
        const errorEl = document.getElementById('tip-error-msg');
        if (errorEl) errorEl.style.display = 'none';
        renderSummary();
    }
};

window.selectTip = function(element, percent) {
    const allBoxes = document.querySelectorAll('.tip-box');
    allBoxes.forEach(box => box.classList.remove('selected'));
    element.classList.add('selected');
    const errorEl = document.getElementById('tip-error-msg');
    if (errorEl) errorEl.style.display = 'none';
    const sub = State.subtotal || 0;
    let amount = (percent === 0) ? 0 : Math.round((sub * percent) / 100);
    const input = document.getElementById('custom-tip-input');
    if (input) {
        input.value = amount > 0 ? amount.toLocaleString('vi-VN') : "";
        const addBtn = document.querySelector('.add-tip-button');
        if (addBtn) {
            if (amount > 0) addBtn.classList.add('active'); 
            else addBtn.classList.remove('active');
        }
    }
    State.tipAmount = amount;
    renderSummary();
};

window.handleCustomInput = function(val) {
    const addBtn = document.querySelector('.add-tip-button');
    const errorEl = document.getElementById('tip-error-msg');
    const cleanVal = val.replace(/\D/g, ''); 
    if (errorEl) errorEl.style.display = 'none';
    document.querySelectorAll('.tip-box').forEach(btn => btn.classList.remove('selected'));
    if (addBtn) {
        if (cleanVal.length > 0 && parseInt(cleanVal) > 0) {
            addBtn.classList.add('active'); 
        } else {
            addBtn.classList.remove('active');
        }
    }
};

window.adjustTip = function(change) {
    const input = document.getElementById('custom-tip-input');
    if (!input) return;
    let current = parseInt(input.value.replace(/\D/g, '')) || 0;
    let nextValue = Math.max(0, current + change);
    input.value = nextValue > 0 ? nextValue.toLocaleString('vi-VN') : "";
    window.handleCustomInput(input.value);
};

window.applyCustomTip = function() {
    const input = document.getElementById('custom-tip-input');
    const errorEl = document.getElementById('tip-error-msg');
    const btn = document.querySelector('.add-tip-button');
    if (!input) return;
    const requestedAmount = parseInt(input.value.replace(/\D/g, '')) || 0;
    const maxTip = (State.subtotal || 0) + (State.shippingFee || 0);
    if (requestedAmount > maxTip) {
        input.value = "";
        if (errorEl) {
            errorEl.textContent = `Nhập tiền boa nhỏ hơn ${maxTip.toLocaleString('vi-VN')} ₫`;
            errorEl.style.display = 'block';
        }
        if (btn) btn.classList.remove('active');
        State.tipAmount = 0;
        renderSummary();
    } else {
        if (errorEl) errorEl.style.display = 'none';
        State.tipAmount = requestedAmount;
        renderSummary();
        if (btn && requestedAmount > 0) {
            const oldText = btn.textContent;
            btn.textContent = "Đã thêm";
            setTimeout(() => { btn.textContent = oldText; }, 1000);
        }
    }
};

// 6. Chọn phương thức thanh toán & Đổi chữ nút
window.selectPayment = function(element) {
    if (!element) return;
    const container = element.closest('.payment-methods-container');
    container.querySelectorAll('.payment-card').forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');
    const radio = element.querySelector('input[type="radio"]');
    if (radio) radio.checked = true;
    const submitBtn = document.querySelector('.pay-now-btn');
    if (submitBtn && radio) {
        if (radio.value === 'onepay') submitBtn.textContent = 'Thanh toán ngay';
        else submitBtn.textContent = 'Hoàn thành đơn đặt hàng';
    }
};

// 7. CHỌN ĐỊA CHỈ THANH TOÁN (BILLING METHOD) - MỚI THÊM
window.selectBillingMethod = function(element, isDifferent) {
    // UI: Đổi trạng thái 'selected' cho card
    const cards = element.parentElement.querySelectorAll('.radio-card');
    cards.forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');
    
    // Radio: Tick vào ô input ẩn bên trong
    const radio = element.querySelector('input[type="radio"]');
    if (radio) radio.checked = true;

    // Logic Ẩn/Hiện form nhập liệu dựa trên tham số 'isDifferent'
    const extraFields = document.getElementById('extra-billing-fields');
    if (extraFields) {
        extraFields.style.display = isDifferent ? 'block' : 'none';
    }
};


// 8. Chọn card (Phí ship hoặc Cửa hàng)
window.selectCard = function(element, group) {
    const container = element.closest('.method-container');
    if (!container) return;
    container.querySelectorAll('.radio-card').forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');

    if (group === 'delivery') {
        const priceEl = element.querySelector('.price');
        if (priceEl) {
            State.shippingFee = parseInt(priceEl.textContent.replace(/\D/g, '')) || 0;
            renderSummary();
        }
    } else if (group === 'pickup') {
        State.shippingFee = 0;
        renderSummary();
    }
};

// 9. Khởi tạo
document.addEventListener('DOMContentLoaded', () => {
    window.toggleShipping('delivery'); 
    const defaultPayment = document.querySelector('.payment-card.selected');
    if (defaultPayment) {
        window.selectPayment(defaultPayment);
    }
});