import { useState } from 'react';
import './App.css';

function App() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState('');
  const [customerName, setCustomerName] = useState('Nguyen Van A');
  const [email, setEmail] = useState('');

  const handleCreateOrder = async () => {
    if (!email) {
      alert("Vui lòng nhập email nhận thông báo!");
      return;
    }

    setLoading(true);
    setMessage('');
    setOrderId('');
    
    const startTime = performance.now();

    try {
      const response = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, email })
      });
      
      const data = await response.json();
      const endTime = performance.now();
      
      if (data.success) {
        setMessage(`Thành công! Đơn hàng được xử lý trong ${(endTime - startTime).toFixed(2)} ms`);
        setOrderId(data.orderId);
      } else {
        setMessage('Có lỗi xảy ra!');
      }
    } catch (error) {
      setMessage('Không thể kết nối đến server API (Port 3000)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>🛍️ Hệ thống Đặt hàng</h1>
        <p className="subtitle">Demo Event-Driven Architecture (Real Email)</p>
        
        <div className="form-group">
          <label>Tên Khách Hàng:</label>
          <input 
            type="text" 
            value={customerName} 
            onChange={(e) => setCustomerName(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="form-group">
          <label>Email Nhận Thông Báo:</label>
          <input 
            type="email" 
            value={email} 
            placeholder="vd: abc@gmail.com"
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
          />
        </div>

        <button 
          className={`btn-order ${loading ? 'loading' : ''}`}
          onClick={handleCreateOrder}
          disabled={loading}
        >
          {loading ? 'Đang xử lý...' : 'CHỐT ĐƠN NGAY'}
        </button>

        {message && (
          <div className="alert success">
            <strong>{message}</strong>
            {orderId && <p>Mã đơn: <span className="highlight">{orderId}</span></p>}
            <small>Lưu ý: Bạn vừa được chốt đơn xong! Xem log ở backend để thấy tiến trình gửi email thật đang chạy nền.</small>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
