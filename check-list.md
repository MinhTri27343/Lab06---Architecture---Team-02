# Check-list Bài tập: Event-Driven Architecture (120 phút)

**Thông tin chung:**
- **Thời gian:** 120 phút (Cực kỳ ngắn, cần làm nhanh, ưu tiên tính đơn giản).
- **Nhân sự:** 3 thành viên.
- **Mục tiêu:** Chạy được prototype chứng minh các tính chất của EDA (Bất đồng bộ, Fan-out, Chịu lỗi). Không cần UI/UX đẹp, không cần logic nghiệp vụ phức tạp (chỉ cần `console.log` hoặc `sleep`).

---

## PHẦN 1: KICK-OFF & THỐNG NHẤT (15 - 20 phút)
*Mục tiêu: Chốt kiến trúc, công nghệ và cấu trúc dữ liệu để 3 người ráp code không bị "đụng" nhau.*

- [ ] **Chốt Công nghệ & Ngôn ngữ (Nên chọn cái cả nhóm rành nhất):**
  - Ngôn ngữ: (VD: Node.js, Python, Java...)
  - Framework web: (VD: Express, FastAPI, Spring Boot...)
- [ ] **Chốt Message Broker (Cực kỳ quan trọng):**
  - *Lựa chọn 1 (Khuyên dùng cho 120p):* In-memory Queue/Event Emitter (Node.js `events`, Python `queue`). Không cần cài cắm phức tạp, dễ code, dễ demo ngay trên 1 máy.
  - *Lựa chọn 2 (Nếu nhóm đã quen):* Dùng Redis Pub/Sub hoặc RabbitMQ (dùng Docker compose cho nhanh).
- [ ] **Chốt Cấu trúc Event (Message Payload):**
  - Tên Event: `OrderCreated`
  - Dữ liệu chuẩn (JSON): Nhóm thống nhất 1 format chung để Producer gửi và Consumer đọc không bị lỗi.
    ```json
    {
      "eventId": "12345",
      "orderId": "ORD-001",
      "customerName": "Nguyen Van A",
      "timestamp": "2026-08-19T14:00:00"
    }
    ```
- [ ] **Chốt Cấu trúc thư mục & Git:**
  - Tạo 1 repo Github chung.
  - Phân chia rõ thư mục (VD: `producer/`, `consumer-email/`, `consumer-stats/`...) để mỗi người code 1 thư mục, tránh conflict lúc push code.

---

## PHẦN 2: PHÂN CHIA TASKS CHO 3 THÀNH VIÊN (60 - 70 phút)

### 🧑‍💻 Thành viên 1: Producer & API (Core)
- [ ] Khởi tạo project gốc, thiết lập file kết nối Message Broker.
- [ ] Viết API `POST /orders` (Tạo đơn hàng).
- [ ] Logic API: 
  - Sinh mã đơn hàng ngẫu nhiên.
  - Phát (Publish) sự kiện `OrderCreated` vào Broker.
  - **Quan trọng:** Trả về HTTP Status 200/201 ngay lập tức cho client (Chứng minh tính *Asynchronous*).
- [ ] Hỗ trợ fix bug kết nối mạng/broker (nếu có).

### 🧑‍💻 Thành viên 2: Consumers (Happy Path) & Cấu hình Fan-out
- [ ] Cấu hình Message Broker sao cho 1 event `OrderCreated` bắn ra được nhiều luồng (Fan-out).
- [ ] Viết Consumer 1 (Gửi Email): 
  - Lắng nghe event `OrderCreated`.
  - Giả lập độ trễ: Cho `sleep` khoảng 2-3 giây.
  - In ra console: `[Email Service] Da gui email cho don hang ORD-001`.
- [ ] Viết Consumer 2 (Thống kê):
  - Lắng nghe event `OrderCreated`.
  - Giả lập độ trễ: Cho `sleep` khoảng 5 giây.
  - In ra console: `[Stat Service] Da cap nhat thong ke cho don hang ORD-001`.

### 🧑‍💻 Thành viên 3: Consumer (Error Path) & Documentation
- [ ] Viết Consumer 3 (Đồng bộ dữ liệu - Cố tình lỗi):
  - Lắng nghe event `OrderCreated`.
  - Logic: Random 50% văng lỗi (throw Exception), 50% chạy thành công.
  - In ra console: `[Sync Service] LOI: Khong the dong bo don hang ORD-001`.
  - *(Mục đích: Để lúc demo chứng minh cái này sập nhưng API tạo đơn vẫn trả về 200, và Email/Stat vẫn chạy bình thường).*
- [ ] Viết file **README.md**:
  - Hướng dẫn cách cài đặt (npm install, pip install...).
  - Hướng dẫn cách chạy project.
  - Hướng dẫn cách test/gọi API bằng Postman/cURL.
- [ ] Vẽ sơ đồ kiến trúc ngắn gọn (dùng draw.io hoặc excalidraw).

---

## PHẦN 3: TÍCH HỢP & CHUẨN BỊ DEMO (20 - 30 phút)
*Mục tiêu: Đảm bảo luồng chạy trơn tru, không lỗi vặt lúc demo với Giảng viên.*

- [ ] Ghép code của cả 3 người lên nhánh `main`.
- [ ] Clone code về 1 máy tính sẽ dùng để demo. Chạy thử toàn bộ.
- [ ] **Kịch bản Demo (Chạy thử theo kịch bản này):**
  1. Mở Terminal lên, chạy tất cả các service.
  2. Dùng Postman gọi API Tạo đơn hàng.
  3. Chỉ cho GV thấy: "API trả kết quả 200 Success trong 10ms" -> **Chứng minh Asynchronous.**
  4. Mở cửa sổ Terminal/Log lên, chỉ cho GV thấy: 
     - Log Email hiện ra sau 2s.
     - Log Thống kê hiện ra sau 5s.
     -> **Chứng minh Fan-out (1 sự kiện, 2 thằng nhận).**
  5. Tiếp tục chỉ vào log của dịch vụ Đồng bộ: "Dịch vụ đồng bộ báo lỗi đỏ chót, nhưng API của em nãy giờ vẫn tạo đơn thành công, các dịch vụ khác vẫn chạy" -> **Chứng minh tính Chịu lỗi.**

---

## PHẦN 4: DELIVERABLES (Kiểm tra lại trước khi nộp)
- [ ] Đã có Source code prototype.
- [ ] Đã có file README hướng dẫn chạy & demo.
- [ ] Đã có sơ đồ/mô tả kiến trúc (có thể bỏ chung vào README).
- [ ] Mô tả ngắn gọn cách chia component và cơ chế (Ví dụ: Dùng EventEmitter trong Nodejs).
- [ ] (Tuỳ chọn) Chụp lại màn hình terminal lúc chạy thành công thả vào file README làm minh chứng.
