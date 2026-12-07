const Room = require("../models/Rooms.js");

const initializeRoomSocket = (io) => {

    // Update live participants
    const updateRoomParticipants = async (roomId) => {
        try {
            const sockets = await io.in(roomId).fetchSockets();

            const participants = sockets.map((socket) => ({
                socketId: socket.id
            }));

            io.to(roomId).emit("room-participants", participants);

        } catch (error) {
            console.error("Error updating participants:", error);
        }
    };


    // Handle client connections
    io.on("connection", (socket) => {

        let roomsToUpdate = [];

        console.log("User connected:", socket.id);

        // JOIN ROOM
        socket.on("join-room", async (roomId) => {

            try{
                const normalizeRoomId = roomId.trim().toUpperCase();

                const room = await Room.findOne({ roomCode: normalizeRoomId });

                if(!room){
                    socket.emit("join-room-error" , {
                        message: "Room does not exist"
                    });
                    return;
                }

                const isMember = room.participants.some(
                    participantId => participantId.toString() === socket.userId.toString()
                )

                if(!isMember){
                    socket.emit("join-room-error" , {
                        message: "You are not member of this room"
                    });
                    return
                }
                socket.join(normalizeRoomId);
                await updateRoomParticipants(normalizeRoomId);

                console.log(`${socket.id} joined room ${normalizeRoomId}`);

                socket.to(normalizeRoomId).emit("user-joined", {
                    socketId: socket.id,
                    message: "A new user joined the room"
                });
            }catch(error){
                console.log("Join room error: " , error.message)

                socket.emit("join-room-error", {
                    message: "Something went wrong while joining the room."
                });
                return ;
            }
        });

        // LEAVE ROOM
        socket.on("leave-room", async (roomId) => {

            socket.to(roomId).emit("user-left", {
                socketId: socket.id,
                message: "A user left the room"
            });

            socket.leave(roomId);
            await updateRoomParticipants(roomId);

            console.log(`${socket.id} left room ${roomId}`);
        });

        // DISCONNECT

        socket.on("disconnecting" , () => {
            roomsToUpdate = [...socket.rooms].filter(
                roomId => roomId !== socket.id
            );

            roomsToUpdate.forEach((roomId) => {
                socket.to(roomId).emit("user-left", {
                    socketId: socket.id,
                    message: "A user left the room"
                });
            });
        });

        socket.on("disconnect", async() => {
            console.log("User disconnected: ", socket.id);

            for(const roomId of roomsToUpdate) {
                await updateRoomParticipants(roomId);
            }
        })


        //SEND MESSAGE

        socket.on("send-message", async (data) => {

            try{

                const { roomId, message } = data;

                const normalizeRoomId = roomId.trim().toUpperCase();

                const room = await Room.findOne({
                    roomCode: normalizeRoomId
                })

                if(!room){
                    socket.emit("message-error", {
                        message: "Room does not exist"
                    });
                    return;
                }

                const isMember = room.participants.some(
                    participantId => participantId.toString() === socket.userId.toString()
                );

                if(!isMember){
                    socket.emit("message-error", {
                        message: "You are not a member of this group"
                    });
                    return;
                }

                const isJoined = socket.rooms.has(normalizeRoomId);

                if (!isJoined) {
                    socket.emit("message-error", {
                        message: "You have not joined this room"
                    });
                    return;
                }

                socket.to(normalizeRoomId).emit("receive-message", {
                    socketId: socket.id,
                    message: message,
                    sentAt: new Date()
                });
                
            } catch(error){
                console.log("Send message error:", error.message);

                socket.emit("message-error", {
                    message: "Unable to send message"
                });
            }
        });

        //TYPING INDICATOR

        socket.on("typing" , (roomId) => {
            socket.to(roomId).emit("user-typing" , {
                socketId: socket.id
            });
        });

        //STOP TYPING

        socket.on("stop-typing" , (roomId) => {
            socket.to(roomId).emit("user-stopped-typing" , {
                socketId: socket.id
            });
        });

    });

};

module.exports = initializeRoomSocket;