const amqp = require('amqplib');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const RABBITMQ_URL = 'amqp://localhost';
const EXCHANGE_NAME = 'order_exchange';

// Cấu hình Nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

async function start() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();

        await channel.assertExchange(EXCHANGE_NAME, 'fanout', { durable: false });

        // Let RabbitMQ assign a random queue name
        const q = await channel.assertQueue('', { exclusive: true });

        // Bind queue to exchange
        await channel.bindQueue(q.queue, EXCHANGE_NAME, '');

        console.log(`✉️  [Email Service] Lắng nghe sự kiện trên hàng đợi ${q.queue}`);

        channel.consume(q.queue, async (msg) => {
            if (msg.content) {
                const data = JSON.parse(msg.content.toString());

                if (data.email) {
                    console.log(`✉️ [Email Service] Bắt đầu gửi email xác nhận cho: ${data.email} ...`);

                    try {
                        const mailOptions = {
                            from: '"Hệ thống Đặt hàng" <flazerfa123@gmail.com>',
                            to: data.email,
                            subject: `Xác nhận đơn hàng ${data.orderId}`,
                            text: `Xin chào ${data.customerName},\n\nĐơn hàng ${data.orderId} của bạn đã được đặt thành công vào lúc ${data.timestamp}!\n\nCảm ơn bạn đã mua sắm.`
                        };

                        const info = await transporter.sendMail(mailOptions);
                        console.log(`✅ [Email Service] Gửi thành công tới ${data.email} | Message ID: ${info.messageId}`);
                    } catch (error) {
                        console.error(`❌ [Email Service] Gửi thất bại tới ${data.email}:`, error.message);
                    }
                } else {
                    console.log(`⚠️ [Email Service] Đơn hàng ${data.orderId} không có email. Bỏ qua.`);
                }
            }
        }, { noAck: true });

    } catch (error) {
        console.error("❌ Lỗi kết nối RabbitMQ:", error);
    }
}

start();
