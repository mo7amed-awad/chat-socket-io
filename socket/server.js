const io = require('socket.io')(9999, { cors: { origin: "*" } });
const Redis = require('ioredis');
const redis = new Redis();

console.log("--- Socket Server Started on Port 9999 ---");

io.on('connection', (socket) => {
    // محاولة قراءة الـ userId من الـ Query أو الـ Headers (لضمان وصولها عبر Nginx)
    let userId = socket.handshake.query.userId || socket.handshake.headers['userid'];

    if (userId && userId !== 'undefined') {
        console.log(`[Connected] User ID: ${userId} (Socket ID: ${socket.id})`);
        socket.join(`user_${userId}`);
    } else {
        console.log(`[Warning] A user connected without userId!`);
    }

    socket.on('send_message', async (raw_data) => {
        try {
            let data = typeof raw_data === 'string' ? JSON.parse(raw_data) : raw_data;

            console.log(`[New Message] From: ${userId} To: ${data.receiver_id} | Content: ${data.message}`);

            const targetRoom = `user_${data.receiver_id}`;

            // الإرسال للروم المحددة
            io.to(targetRoom).emit('receive_message', data);
            console.log(`[Routing] Message emitted to room: ${targetRoom}`);

            // حفظ في Redis للـ Laravel Worker
            await redis.rpush('chat_queue', JSON.stringify(data));
        } catch (e) {
            console.log("[Error] Invalid message data received:", e.message);
        }
    });

    socket.on('disconnect', () => {
        console.log(`[Disconnected] User ID: ${userId}`);
    });
});
