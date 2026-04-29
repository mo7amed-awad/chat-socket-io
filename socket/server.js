const io = require('socket.io')(9999, { cors: { origin: "*" } });
const Redis = require('ioredis');
const redis = new Redis();

console.log("--- Socket Server Started on Port 9999 ---");

io.on('connection', (socket) => {
    const userId = socket.handshake.query.userId;

    if (userId) {
        console.log(`[Connected] User ID: ${userId} (Socket ID: ${socket.id})`);
        socket.join(`user_${userId}`);
    } else {
        console.log(`[Warning] A user connected without userId!`);
    }

    socket.on('send_message', async (raw_data) => {
        let data = typeof raw_data === 'string' ? JSON.parse(raw_data) : raw_data;

        console.log(`[New Message] From: ${userId} To: ${data.receiver_id} | Content: ${data.message}`);

        const targetRoom = `user_${data.receiver_id}`;

        io.to(targetRoom).emit('receive_message', data);
        console.log(`[Routing] Message emitted to room: ${targetRoom}`);

        await redis.rpush('chat_queue', JSON.stringify(data));
    });

    socket.on('disconnect', () => {
        console.log(`[Disconnected] User ID: ${userId}`);
    });
});
