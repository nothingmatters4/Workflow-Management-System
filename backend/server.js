require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const { helmet, corsConfig } = require('./middlewares/security');
const errorHandler = require('./middlewares/error');
const http = require('http'); // 🚀 NEW: Native Node HTTP module
const { Server } = require('socket.io'); // 🚀 NEW: Socket.io
const startCronJobs = require('./services/cron.service');
const path = require('path');

// Route imports
const authRoutes = require('./routes/auth.routes');
const workflowRoutes = require('./routes/workflow.routes'); // Assume this connects to the workflow controller
const taskRoutes = require('./routes/task.routes');
const userRoutes = require('./routes/user.routes');

const app = express();

// 🚀 UPGRADE: Wrap Express in an HTTP server
const server = http.createServer(app);

// 🚀 UPGRADE: Attach WebSockets with CORS permissions
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Your Vite frontend
    methods: ["GET", "POST"]
  }
});

// --- REAL-TIME SOCKET LOGIC ---
io.on('connection', (socket) => {
  console.log('⚡ A user connected to WebSockets:', socket.id);

  // 1. Join a specific project's chat room
  socket.on('join_project', (projectId) => {
    socket.join(projectId);
    console.log(`User joined project room: ${projectId}`);
  });

  // 2. Listen for new messages, save to DB, and broadcast to the room
  socket.on('send_message', async (data) => {
    try {
      const Message = require('./models/Message');
      // Save to database
      const newMessage = await Message.create({
        workflowId: data.projectId,
        sender: data.userId,
        text: data.text
      });
      
      // Populate the sender's name so the frontend can display it
      const populatedMessage = await newMessage.populate('sender', 'name role');
      
      // Broadcast to everyone in that exact project room
      io.to(data.projectId).emit('receive_message', populatedMessage);
    } catch (error) {
      console.error("Socket Message Error:", error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Security and Utility Middlewares
app.use(helmet);
app.use(corsConfig);
app.use(express.json()); // Body parser


// Mount Routers
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes); // <-- Just one of these!
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

// Static files (Put this BEFORE the error handler)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Centralized Error Handling (Must be absolute last middleware)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB Connected');
    
    // 🚀 CRITICAL FIX: Use server.listen, NOT app.listen!
    server.listen(PORT, () => {
      console.log(`🚀 Server & WebSockets running in ${process.env.NODE_ENV} mode on port ${PORT}`);
      startCronJobs();
    });
  })
  .catch(err => {
    console.error('Database connection failed:', err);
    process.exit(1);
  });