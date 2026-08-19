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

        console.log(`🔄 [Sync Service] Lắng nghe sự kiện trên hàng đợi ${q.queue}`);

        channel.consume(q.queue, (msg) => {
            if (msg.content) {
                const data = JSON.parse(msg.content.toString());
                console.log(`🔄 [Sync Service] Đang thử đồng bộ đơn hàng ${data.orderId} sang hệ thống ERP...`);
                
                // Simulate failure that crashes the process
                setTimeout(() => {
                    console.error(`💥 [Sync Service - FATAL ERROR] Lỗi kết nối tới hệ thống ERP! Crash process!`);
                    // Throws an unhandled exception to demonstrate process crashing
                    throw new Error("ERP System Timeout or Connection Refused");
                }, 1000);
            }
        }, { noAck: true });

    } catch (error) {
        console.error("❌ Lỗi kết nối RabbitMQ:", error);
    }
}

start();
