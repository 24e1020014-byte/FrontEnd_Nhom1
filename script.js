// 1. Khởi tạo thư viện AOS (Hiệu ứng khi cuộn trang)
if (typeof AOS !== 'undefined') {
    AOS.init({
        duration: 1000,
        once: true,
        offset: 100
    });
}

// 2. Hiệu ứng Header: Đổi màu nền khi cuộn xuống
const header = document.getElementById('main-header');
if (header) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// 3. SCRIPT STORY SLIDESHOW (STYLE FACEBOOK/INSTAGRAM)
document.addEventListener('DOMContentLoaded', () => {
    const productItems = document.querySelectorAll('.product-item');

    productItems.forEach(item => {
        const images = item.querySelectorAll('.img-slide');
        const progressContainer = item.querySelector('.story-progress');
        let interval;
        let currentIndex = 0;

        // Nếu không có ảnh hoặc thanh progress thì bỏ qua
        if (images.length === 0 || !progressContainer) return;

        // --- BƯỚC 1: TẠO CÁC THANH BAR TỰ ĐỘNG ---
        progressContainer.innerHTML = ''; // Xóa nội dung cũ (nếu có)
        images.forEach(() => {
            const bar = document.createElement('div');
            bar.classList.add('bar');
            progressContainer.appendChild(bar);
        });

        const bars = item.querySelectorAll('.story-progress .bar');

        // Hàm cập nhật trạng thái (Ảnh + Thanh Bar)
        const updateSlide = (index) => {
            // 1. Xử lý hiển thị Ảnh
            images.forEach(img => img.classList.remove('active'));
            if (images[index]) images[index].classList.add('active');

            // 2. Xử lý thanh Story Bar (Logic quan trọng)
            bars.forEach((bar, i) => {
                // Xóa hết class trạng thái trước khi xét lại
                bar.classList.remove('active', 'filled');

                if (i < index) {
                    // Những thanh ĐÃ chạy xong (nằm trước index hiện tại) -> Giữ full trắng
                    bar.classList.add('filled');
                } else if (i === index) {
                    // Thanh ĐANG chạy (bằng index hiện tại) -> Chạy animation
                    bar.classList.add('active');
                }
                // Những thanh i > index (chưa chạy tới) thì để nguyên (mờ)
            });
        };

        // --- BƯỚC 2: XỬ LÝ KHI RÊ CHUỘT VÀO (HOVER) ---
        item.addEventListener('mouseenter', () => {
            // Xóa interval cũ nếu còn tồn đọng
            if (interval) clearInterval(interval);

            // Hiện thanh progress
            progressContainer.style.opacity = '1';

            // Reset về vị trí đầu tiên và chạy ngay lập tức
            currentIndex = 0;
            updateSlide(0);

            // Cài đặt bộ đếm thời gian (2 giây chuyển 1 lần)
            interval = setInterval(() => {
                currentIndex++;
                
                // Nếu chạy hết ảnh thì quay lại từ đầu
                if (currentIndex >= images.length) {
                    currentIndex = 0;
                }
                
                updateSlide(currentIndex);
            }, 2000); // 2000ms khớp với 'transition: width 2s' trong CSS
        });

        // --- BƯỚC 3: XỬ LÝ KHI RỜI CHUỘT (LEAVE) ---
        item.addEventListener('mouseleave', () => {
            // Dừng chạy
            clearInterval(interval);

            // Ẩn thanh progress
            progressContainer.style.opacity = '0';

            // Reset ảnh về cái đầu tiên
            images.forEach(img => img.classList.remove('active'));
            if (images[0]) images[0].classList.add('active');

            // Reset thanh bar: Bỏ hết class active/filled để lần sau hover chạy lại từ đầu
            bars.forEach(bar => bar.classList.remove('active', 'filled'));
        });
    });
});