# Hướng dẫn chạy Prototype Hệ thống Bán hàng (Event-Driven Architecture)

Dự án này là một prototype demo cơ chế **Event-Driven Architecture (EDA)** cho bài toán "Xử lý sau khi tạo đơn hàng". 
Hệ thống bao gồm:
- **Client (Frontend):** ReactJS (Vite)
- **Producer (API Server):** Node.js + Express
- **Message Broker:** RabbitMQ
- **Consumers (Background Workers):** 3 Script Node.js độc lập

---

## 🛠 Yêu cầu hệ thống (Prerequisites)
1. **Node.js** (Phiên bản 16 trở lên)
2. **Docker Desktop** (Dùng để chạy RabbitMQ nhanh nhất)

---

## 🚀 Bước 1: Khởi động Message Broker (RabbitMQ)
Bật Docker Desktop lên. Mở Terminal / PowerShell và chạy lệnh sau để tải và chạy RabbitMQ:

```bash
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```
*(Lưu ý: Nếu bạn đã chạy lệnh này rồi và container tên `rabbitmq` đã tồn tại, bạn chỉ cần vào Docker Desktop bấm nút Play để bật lại).*

---

## 🚀 Bước 2: Khởi động toàn bộ hệ thống (Chỉ cần 1 Terminal)

Để demo cực kỳ nhanh gọn và "ngầu" trước mặt Giảng viên, tôi đã cấu hình sẵn để bạn chỉ cần gõ **đúng 1 lệnh** là cả 5 hệ thống (React, Node API, và 3 cái Consumers) sẽ chạy lên cùng lúc với các màu sắc phân biệt rất đẹp mắt.

Mở 1 tab Terminal (hoặc Command Prompt) tại thư mục `prototype` và chạy:

```bash
npm run dev
```

*(Sau khi chạy, web sẽ mở tại: `http://localhost:5173`. Các log của hệ thống sẽ nhảy liên tục trong cùng cái màn hình Terminal này với nhiều màu khác nhau: Xanh, Đỏ, Tím, Vàng...)*

---

## 🎭 Bước 3: Kịch bản Demo cho Giảng viên

1. Mở trình duyệt web truy cập `http://localhost:5173`.
2. Mở xếp 5 cửa sổ Terminal hiển thị song song trên màn hình.
3. Bấm nút **"CHỐT ĐƠN NGAY"** trên web.

### 🌟 Các điểm cần nhấn mạnh lúc demo để ăn điểm:
*   **Chứng minh Asynchronous (Bất đồng bộ):** Ngay khi bấm nút, web lập tức báo "Thành công" và hiển thị thời gian phản hồi (chỉ vài chục ms). Không bắt người dùng chờ các hệ thống phụ trợ.
*   **Chứng minh Fan-out:** Từ 1 cú click, nhìn vào 3 cửa sổ Terminal của 3 Consumer, bạn sẽ thấy cả 3 đều "bắt" được message cùng 1 thời điểm.
*   **Chứng minh tính chịu lỗi (Fault tolerance) & Xử lý chậm:**
    *   Chỉ vào Terminal Sync: Nó sẽ in ra dòng chữ đỏ **💥 FATAL ERROR** (Giả lập sập server).
    *   Chỉ vào Terminal Stats: Nó sẽ hiện chữ *Đang tính toán...*, phải đợi đúng 5 giây sau mới báo Thành công.
    *   **Kết luận:** Dù hệ thống đồng bộ bị sập, hệ thống thống kê chạy chậm như rùa, thì luồng **Tạo Đơn Hàng chính** của khách (ở Terminal API và trên Web) vẫn thành công trót lọt và không hề bị ảnh hưởng.
"# Lab06---Architecture---Team-02" 
