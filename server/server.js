const express = require('express');
const cors = require('cors');
const amqp = require('amqplib');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;
const RABBITMQ_URL = 'amqp://localhost';
const EXCHANGE_NAME = 'order_exchange';

let channel;

// Connect to RabbitMQ
async function connectRabbitMQ() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        channel = await connection.createChannel();
        await channel.assertExchange(EXCHANGE_NAME, 'fanout', { durable: false });
        console.log("✅ Connected to RabbitMQ and asserted exchange:", EXCHANGE_NAME);
    } catch (error) {
        console.error("❌ Failed to connect to RabbitMQ. Is Docker running?");
        console.error(error);
    }
}

connectRabbitMQ();

// API Create Order
app.post('/api/orders', async (req, res) => {
    try {
        const orderId = 'ORD-' + Math.floor(Math.random() * 100000);
        const orderData = {
            eventId: Date.now().toString(),
            orderId: orderId,
            customerName: req.body.customerName || "Khách Hàng Ẩn Danh",
            email: req.body.email || "",
            timestamp: new Date().toISOString()
        };

        if (channel) {
            // Publish message to the fanout exchange
            channel.publish(EXCHANGE_NAME, '', Buffer.from(JSON.stringify(orderData)));
            console.log(`📤 [Producer] Đã phát sự kiện OrderCreated:`, orderData.orderId);
        } else {
            console.warn("⚠️ RabbitMQ channel is not available. Không thể gửi sự kiện.");
        }

        // IMMEDIATELY respond to user without waiting for background tasks
        res.status(200).json({
            success: true,
            message: "Đặt hàng thành công! Đơn hàng của bạn đang được xử lý.",
            orderId: orderId
        });
    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 API Server is running on http://localhost:${PORT}`);
});
