// --- 1. TỪ ĐIỂN (Đặt ở ngoài cùng để dễ quản lý) ---
const translations = {
    'en': {
        'BÁNH SINH NHẬT': 'BIRTHDAY CAKES',
        'ĐẶT HÀNG TRƯỚC': 'PRE-ORDER',
        'BÁNH NƯỚNG': 'BAKED GOODS',
        'BÁNH NGỌT PHÁP': 'FRENCH PASTRIES',
        'COMBO/GIFT': 'COMBO/GIFT',
        'ĐỒ UỐNG': 'DRINKS',
        'Cà Phê': 'Coffee',
        'Trà': 'Tea',
        'Trà Sữa Hương Vị': 'Flavored Milk Tea',
        'Nước Ép': 'Juice',
        'VỀ BAKES': 'ABOUT BAKES',
        'Giỏ hàng của bạn': 'Your Cart',
        'TIẾP TỤC MUA': '❮ CONTINUE SHOPPING',
        'GIÁ': 'PRICE',
        'SỐ LƯỢNG': 'QUANTITY',
        'TỔNG CỘNG': 'TOTAL',
        'Trà Chanh Thạch Aiyu': 'Aiyu Jelly Lemon Iced Tea',
        'BỎ': 'REMOVE',
        'TỔNG': 'TOTAL',
        'Vận chuyển & thuế được tính khi thanh toán': 'Shipping & taxes calculated at checkout',
        'Cập Nhật Giỏ Hàng': 'Update Cart',
        'THỦ TỤC THANH TOÁN': 'CHECKOUT',
        'Chọn thời gian': 'Pick a Time'
    },
    'vi': {
        'BÁNH SINH NHẬT': 'BÁNH SINH NHẬT',
        'ĐẶT HÀNG TRƯỚC': 'ĐẶT HÀNG TRƯỚC',
        'BÁNH NƯỚNG': 'BÁNH NƯỚNG',
        'BÁNH NGỌT PHÁP': 'BÁNH NGỌT PHÁP',
        'COMBO/GIFT': 'COMBO/GIFT',
        'ĐỒ UỐNG': 'ĐỒ UỐNG',
        'Cà Phê': 'Cà Phê',
        'Trà': 'Trà',
        'Trà Sữa Hương Vị': 'Trà Sữa Hương Vị',
        'Nước Ép': 'Nước Ép',
        'VỀ BAKES': 'VỀ BAKES',
        'Giỏ hàng của bạn': 'Giỏ hàng của bạn',
        'TIẾP TỤC MUA': '❮ TIẾP TỤC MUA',
        'GIÁ': 'GIÁ',
        'SỐ LƯỢNG': 'SỐ LƯỢNG',
        'TỔNG CỘNG': 'TỔNG CỘNG',
        'Trà Chanh Thạch Aiyu': 'Trà Chanh Thạch Aiyu',
        'BỎ': 'BỎ',
        'TỔNG': 'TỔNG',
        'Vận chuyển & thuế được tính khi thanh toán': 'Vận chuyển & thuế được tính khi thanh toán',
        'Cập Nhật Giỏ Hàng': 'Cập Nhật Giỏ Hàng',
        'THỦ TỤC THANH TOÁN': 'THỦ TỤC THANH TOÁN',
        'Chọn thời gian': 'Pick a Time'
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const timeSelect = document.getElementById('delivery-time');
    const calendarContainer = document.getElementById('inline-calendar');
    const updateCartBtn = document.querySelector('.update-cart-btn');
    const checkoutBtn = document.querySelector('.checkout-btn');

    // Biến lưu trữ lịch để dùng cho nút Thanh toán
    let instanceFp = null; 

    // --- 2. HÀM CHUYỂN ĐỔI NGÔN NGỮ ---
    function changeLanguage(lang) {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang] && translations[lang][key]) {
                el.textContent = translations[lang][key];
            }
        });

        const mainLabel = document.querySelector('.lang-switch-main');
        const subLink = document.querySelector('.lang-submenu a');

        if (mainLabel && subLink) {
            if (lang === 'vi') {
                mainLabel.textContent = 'VN';
                subLink.textContent = 'EN';
            } else {
                mainLabel.textContent = 'EN';
                subLink.textContent = 'VN';
            }
        }

        if (timeSelect && timeSelect.options[0]) {
            timeSelect.options[0].text = translations[lang]['Chọn thời gian'];
        }
        localStorage.setItem('saved_lang', lang);
    }

    const langOption = document.querySelector('.lang-submenu a');
    if (langOption) {
        langOption.addEventListener('click', (e) => {
            e.preventDefault();
            const targetLang = langOption.textContent.trim().toLowerCase() === 'en' ? 'en' : 'vi';
            changeLanguage(targetLang);
        });
    }

    // --- 3. FORMAT TIỀN ---
    function formatCurrency(number) {
        return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + '₫';
    }

    // --- 4. TÍNH TOÁN TỔNG CỘNG ---
    function updateCartTotals() {
        const cartItems = document.querySelectorAll('.cart-item');
        let grandTotal = 0;
        cartItems.forEach(item => {
            const qtyInput = item.querySelector('.qty-input');
            const quantity = parseInt(qtyInput.value) || 0;
            const unitPriceElement = item.querySelector('.unit-price-value');
            const unitPrice = parseInt(unitPriceElement.dataset.unitPrice) || 0;
            const itemTotal = quantity * unitPrice;
            const itemTotalElement = item.querySelector('.item-total-value');
            if (itemTotalElement) itemTotalElement.textContent = formatCurrency(itemTotal);
            grandTotal += itemTotal;
        });
        const grandTotalElement = document.querySelector('.grand-total-value');
        if (grandTotalElement) grandTotalElement.textContent = formatCurrency(grandTotal).replace('₫', ' VND');
    }

    // Sự kiện nút Cập nhật giỏ hàng
    if (updateCartBtn) {
        updateCartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            updateCartTotals(); 
            console.log("Giỏ hàng đã được cập nhật.");
        });
    }

    // --- 5. LOGIC TĂNG/GIẢM SỐ LƯỢNG (Không tự nhảy tiền) ---
    const plusButtons = document.querySelectorAll('.qty-btn.plus');
    const minusButtons = document.querySelectorAll('.qty-btn.minus');

    function handleQuantityChange(event, change) {
        const container = event.currentTarget.closest('.quantity-control');
        const input = container.querySelector('.qty-input');
        if (input) {
            let newValue = (parseInt(input.value) || 1) + change;
            if (newValue >= 1) {
                input.value = newValue;
                // Đã bỏ updateCartTotals() ở đây để đúng ý bạn
            }
        }
    }
    plusButtons.forEach(btn => btn.addEventListener('click', (e) => handleQuantityChange(e, 1)));
    minusButtons.forEach(btn => btn.addEventListener('click', (e) => handleQuantityChange(e, -1)));

    // --- 6. KHỞI TẠO LỊCH (Dùng locale đề xuất của bạn) ---
    if (calendarContainer) {
        instanceFp = flatpickr("#inline-calendar", {
            inline: true,
            minDate: "today",
            maxDate: new Date().fp_incr(60),
            monthSelectorType: "static",
            dateFormat: "d-m-Y",
            disableMobile: true,
            locale: {
                firstDayOfWeek: 1,
                weekdays: {
                    shorthand: ['Su', 'Mon', 'Tu', 'We', 'Th', 'Fr', 'Sa'], 
                    longhand: ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
                }
            },
            prevArrow: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a04040" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="11 17 6 12 11 7"></polyline><polyline points="18 17 13 12 18 7"></polyline></svg>`,
            nextArrow: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a04040" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="13 17 18 12 13 7"></polyline><polyline points="6 17 11 12 6 7"></polyline></svg>`,
            onChange: function(selectedDates) {
                if (selectedDates.length > 0 && timeSelect) {
                    timeSelect.disabled = false;
                    timeSelect.style.borderColor = "#ccc";
                    const currentLang = localStorage.getItem('saved_lang') || 'vi';
                    timeSelect.options[0].text = translations[currentLang]['Chọn thời gian'];
                    timeSelect.value = ""; 
                    updateAvailableTimes(selectedDates[0], timeSelect);
                }
            }
        });
    }

    // --- 7. HÀM ẨN GIỜ QUÁ KHỨ ---
    function updateAvailableTimes(selectedDate, selectElement) {
        const now = new Date();
        const isToday = selectedDate.toDateString() === now.toDateString();
        const currentHour = now.getHours();
        Array.from(selectElement.options).forEach((option, index) => {
            if (index === 0) return;
            let [time, modifier] = option.value.split(' ');
            let hour = parseInt(time.split(':')[0]);
            if (modifier === 'PM' && hour !== 12) hour += 12;
            if (modifier === 'AM' && hour === 12) hour = 0;
            if (isToday && hour <= (currentHour + 1)) {
                option.disabled = true;
                option.style.display = "none";
            } else {
                option.disabled = false;
                option.style.display = "block";
            }
        });
    }

    // --- 8. LOGIC NÚT THANH TOÁN ---
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Kiểm tra xem đã chọn ngày chưa
            const selectedDates = instanceFp ? instanceFp.selectedDates : [];
            const selectedTime = timeSelect ? timeSelect.value : "";
            const currentLang = localStorage.getItem('saved_lang') || 'vi';

            if (selectedDates.length === 0) {
                alert(currentLang === 'vi' ? "Vui lòng chọn ngày nhận hàng!" : "Please select a delivery date!");
                return;
            }

            if (!selectedTime || selectedTime === "") {
                alert(currentLang === 'vi' ? "Vui lòng chọn thời gian nhận hàng!" : "Please pick a delivery time!");
                return;
            }

                 // Lấy dữ liệu để mang sang trang sau
             const qtyInput = document.querySelector('.qty-input');
             const quantity = qtyInput ? qtyInput.value : 1;
             const unitPrice = 68000; // Đơn giá thực tế

             // Lưu vào bộ nhớ trình duyệt
             localStorage.setItem('checkout_qty', quantity);
             localStorage.setItem('checkout_unit_price', unitPrice);

            // Chuyển hướng
            window.location.href = "thutuc.html";
        });
    }

    // KHỞI TẠO BAN ĐẦU
    const saved = localStorage.getItem('saved_lang') || 'vi';
    changeLanguage(saved);
    updateCartTotals();
});