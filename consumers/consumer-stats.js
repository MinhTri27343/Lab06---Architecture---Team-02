const amqp = require('amqplib');

const RABBITMQ_URL = 'amqp://localhost';
const EXCHANGE_NAME = 'order_exchange';

async function start() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();

        await channel.assertExchange(EXCHANGE_NAME, 'fanout', { durable: false });
        const q = await channel.assertQueue('', { exclusive: true });
        await channel.bindQueue(q.queue, EXCHANGE_NAME, '');

        console.log(`📊 [Stats Service] Lắng nghe sự kiện trên hàng đợi ${q.queue}`);

        channel.consume(q.queue, (msg) => {
            if (msg.content) {
                const data = JSON.parse(msg.content.toString());
                console.log(`⏳ [Stats Service] Đang tính toán thống kê cho đơn hàng ${data.orderId}... (Mất 5 giây)`);
                
                // Simulate slow processing
                setTimeout(() => {
                    console.log(`✅ [Stats Service] Đã cập nhật xong thống kê doanh thu cho đơn hàng ${data.orderId}!`);
                }, 5000);
            }
        }, { noAck: true });

    } catch (error) {
        console.error("❌ Lỗi kết nối RabbitMQ:", error);
    }
}

start();
