# Daily Site Limiter (Chrome Extension)

Extension Chrome xây dựng theo **Manifest V3** cho phép giới hạn thời gian truy cập theo ngày cho nhiều website. Khi hết hạn mức, extension gửi thông báo hệ thống và chuyển hướng tab sang trang chặn (`blocked.html`).

## Tính năng chính
- Thêm, chỉnh sửa (ghi đè số phút) và xóa nhiều domain cùng lúc.
- Tự động chuẩn hóa domain (`https://`, `www.`, đường dẫn) và khớp cả subdomain (ví dụ `m.facebook.com` khớp `facebook.com`).
- Đếm thời gian thực theo từng giây trên tab đang hoạt động.
- Gửi thông báo Chrome khi chạm mốc hết giờ và chặn truy cập ngay trên tab hiện tại lẫn tab mở/điều hướng mới.
- Tự động reset thời gian đã dùng khi sang ngày mới (`YYYY-MM-DD`).

## Cấu trúc thư mục

```text
website-blocker/
├── manifest.json
├── background.js
├── popup.html
├── popup.js
├── blocked.html
├── README.md
├── LICENSE
└── .gitignore

```

## Cài đặt (Developer Mode)
- Clone hoặc tải mã nguồn repository này về máy.
- Mở Chrome và truy cập chrome://extensions/.
- Bật Developer mode (góc trên bên phải).
- Chọn Load unpacked và trỏ tới thư mục chứa dự án.
- Ghim icon Daily Site Limiter lên thanh công cụ để sử dụng.

## Lưu trữ & quyền riêng tư
- Toàn bộ danh sách giới hạn (limits), thời gian đã dùng (usage) và ngày gần nhất (lastDate) được lưu cục bộ trong chrome.storage.local.
- Không gửi dữ liệu ra máy chủ bên ngoài.

## Lưu ý kỹ thuật
- Service Worker của Manifest V3 có thể tạm dừng khi trình duyệt nhàn rỗi; bộ đếm và trạng thái chặn vẫn đồng bộ qua chrome.storage.local khi người dùng quay lại.
- chrome.notifications.create hiện dùng SVG data URI cho iconUrl — nếu gặp lỗi hiển thị icon trên một số bản Chrome, hãy thay bằng file PNG (ví dụ icons/icon128.png) và khai báo trong manifest.json.
- Chưa có cơ chế khóa chống mở chrome://extensions để tắt extension hoặc sửa chrome.storage.

## Roadmap gợi ý
- Thêm nút reset thủ công / bộ lọc tạm dừng theo khung giờ.
- Cảnh báo trước khi hết giờ (ví dụ còn 1 phút).
- Xuất/nhập cấu hình danh sách domain (JSON).
- Thêm unit test cho normalizeDomain() và logic kiểm tra hết hạn.

## Đóng góp
Mở Issue hoặc Pull Request kèm mô tả ngắn, bước tái hiện (nếu là bug) và phiên bản Chrome đã kiểm thử.

## Giấy phép
MIT — xem chi tiết tại file LICENSE.
