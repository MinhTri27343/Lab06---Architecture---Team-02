## Phần 1: Tìm hiểu lý thuyết
- Trình bày kiến trúc Event - Driven đủ cho bài toán ở phần 2

## Phần 2
- Bài toán: 
+ Hệ thống đơn hàng 
User -> Tạo đơn hàng 
User --> Đặt hàng (ko cần db phải cập nhật hết từ việc lưu đơn hàng, kiểm kê số lượng, gửi email thông báo mà có thể gửi ngay kết quả cho user lun) 
--> Ý nghĩa: Việc chốt đơn là việc chính, phải làm cho nhanh để lấy tiền. Còn ba cái việc phụ (gửi mail, tích điểm...) thì cứ cho làm ngầm ở dưới, chậm tí cũng được, sập tí cũng không sao, tuyệt đối không được vì mấy việc phụ đó mà làm hỏng việc chốt đơn của khách 

+ fan