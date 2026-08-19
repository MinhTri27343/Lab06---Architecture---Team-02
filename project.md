# Danh sách các Feature cho Prototype Hệ thống bán hàng (Event-Driven)

Dưới đây là danh sách các tính năng (features/services) cần xây dựng cho prototype, kèm theo ghi chú rõ ràng tính năng nào dùng để đáp ứng yêu cầu nào của thầy giáo.

## 1. Feature: Tiếp nhận đơn hàng (Order API / Producer)
*   **Mô tả:** Một API Endpoint (ví dụ: `POST /api/orders`) nhận thông tin đặt hàng từ người dùng. Nó sẽ tạo ra mã đơn hàng, nén thành một sự kiện (Event: `OrderCreated`) và ném vào Message Broker.
*   **Target Yêu cầu của thầy:** 
    *   👉 **Thể hiện asynchronous service calling (Bất đồng bộ):** API này sau khi ném Event vào Broker sẽ **lập tức trả về kết quả thành công (HTTP 200/201)** cho người dùng. Nó tuyệt đối không đứng chờ các feature bên dưới chạy xong.

## 2. Feature: Gửi email xác nhận (Email Service / Consumer 1)
*   **Mô tả:** Một service chạy ngầm (chạy nền), liên tục lắng nghe sự kiện `OrderCreated` từ Message Broker. Khi có event, nó giả lập việc gửi email (chỉ cần in ra console: *"Đã gửi email cho đơn hàng..."*).
*   **Target Yêu cầu của thầy:** 
    *   👉 **Thể hiện Fan-out:** Là 1 trong 3 service độc lập cùng nhận được event `OrderCreated` cùng lúc.

## 3. Feature: Cập nhật thống kê (Statistics Service / Consumer 2)
*   **Mô tả:** Service lắng nghe sự kiện `OrderCreated` để tính toán doanh thu, số lượng bán... Điểm đặc biệt là ta sẽ **cố tình viết code cho nó chạy rất chậm** (dùng hàm `sleep(5)` hoặc `setTimeout(5000)`).
*   **Target Yêu cầu của thầy:**
    *   👉 **Thể hiện Fan-out:** (Nhận cùng event với Email Service).
    *   👉 **Thể hiện việc xử lý chậm:** Dù service này mất 5 giây để chạy, người dùng ở **Feature 1** vẫn nhận được kết quả chốt đơn ngay lập tức (trong vài mili-giây) mà không bị treo máy.

## 4. Đề xuất Kiến trúc & Triển khai (Deployment / Tech Stack)

Với thời gian 120 phút, nhóm có thể dùng stack Node.js + RabbitMQ vì nó rất nhanh để setup và demo trực quan.

### 4.1. Tech Stack
*   **Frontend (UI):** **React.js**. Chỉ cần 1 trang đơn giản có nút "Đặt hàng".
*   **Backend API (Producer):** **Node.js + Express.js**. Dùng thư viện `amqplib` để kết nối RabbitMQ.
*   **Message Broker:** **RabbitMQ**. Chạy bằng Docker (cực nhanh, chỉ mất 1 dòng lệnh). RabbitMQ hỗ trợ cơ chế Exchange cực kỳ tốt cho bài toán "Fan-out".
*   **Background Services (Consumers):** Các file script **Node.js** chạy độc lập (chạy bằng lệnh `node fileName.js`).

### 4.2. Luồng chạy thực tế (Architecture Flow)
1. **[Client] React.js:** Người dùng bấm nút "Tạo đơn". Code React gọi fetch/axios gửi API `POST /api/orders` lên server Express.
2. **[Producer] Express.js:**
    * Nhận request, tạo mã đơn hàng ngẫu nhiên (VD: `ORD-123`).
    * Gửi một message `{"orderId": "ORD-123"}` vào một **Exchange** của RabbitMQ (Set type của Exchange là `fanout`).
    * Ngay lập tức gọi `res.status(200).json({ message: "Thành công" })` trả về cho React. Trọn vẹn quá trình này mất chưa tới 50ms.
3. **[Broker] RabbitMQ (Fan-out mechanism):**
    * Exchange loại `fanout` làm nhiệm vụ như một cái loa phát thanh. Khi nó nhận message từ Express, nó sẽ tự động **nhân bản** message đó ra và nhét vào 3 cái **Queue** (hàng đợi) đang kết nối với nó: `email_queue`, `stats_queue`, `sync_queue`.
4. **[Consumers] Node.js Workers:**
    * **Email Worker (`node email.js`):** Lắng nghe `email_queue`. Nhận message -> In log ngay lập tức.
    * **Stats Worker (`node stats.js`):** Lắng nghe `stats_queue`. Nhận message -> `setTimeout(5000)` giả lập chậm -> In log.
    * **Sync Worker (`node sync.js`):** Lắng nghe `sync_queue`. Nhận message -> `throw new Error()` giả lập lỗi hệ thống.

### 4.3. Hướng dẫn chạy và Demo (Local Deployment)
Để demo trên máy tính với Giảng viên, bạn cần mở nhiều cửa sổ Terminal (hoặc tab) cùng lúc:

1. **Khởi động RabbitMQ:**
   ```bash
   docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
   ```
2. **Chạy các Service (Mở 5 tab Terminal):**
   * *Tab 1:* Chạy ReactJS (`npm start`)
   * *Tab 2:* Chạy Express API (`node server.js`)
   * *Tab 3:* Chạy Email Consumer (`node consumer-email.js`)
   * *Tab 4:* Chạy Stats Consumer (`node consumer-stats.js`)
   * *Tab 5:* Chạy Sync Consumer (`node consumer-sync.js`)
3. **Lúc Demo:** Mở trình duyệt (React), bấm "Đặt hàng". Sau đó mở xếp 5 cái tab Terminal lên màn hình để thầy thấy: tab API nháy log 200 ngay lập tức, các tab Consumer hiện log nhận data, tab Sync hiện log báo lỗi đỏ chót nhưng không chết API.
