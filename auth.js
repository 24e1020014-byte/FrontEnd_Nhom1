// Hàm chuyển đổi Form
function showForm(formId) {
    // 1. Ẩn tất cả các form
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-form').classList.add('hidden');
    document.getElementById('forgot-form').classList.add('hidden');

    // 2. Hiện form được chọn
    document.getElementById(formId).classList.remove('hidden');

    // 3. Scroll nhẹ lên đầu (để tránh bị nhảy trang nếu form dài ngắn khác nhau)
    window.scrollTo({ top: 100, behavior: 'smooth' });
}

// Xử lý chặn submit mặc định (để không load lại trang khi demo)
document.addEventListener('DOMContentLoaded', () => {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault(); 
            
            alert('Thành công! Đang quay trở về...'); 
            
            // Sửa dòng này:
            // window.history.back() sẽ đưa người dùng về trang lịch sử trước đó
            window.history.back(); 
        });
    });
});