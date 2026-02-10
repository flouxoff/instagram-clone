require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const path = require("path");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const { setupSocket } = require("./socket/socketHandler");

// Import des routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");
const storyRoutes = require("./routes/storyRoutes");
const messageRoutes = require("./routes/messageRoutes");

const app = express();
const server = http.createServer(app);

// Configuration Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Connecter la base de données
connectDB();

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Configuration des routes API
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/messages", messageRoutes);

// Route de santé
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Instagram Clone API is running" });
});

// Configuration Socket.io
setupSocket(io);

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route non trouvée",
  });
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Erreur serveur",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// Démarrer le serveur
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🐍 Instagram Clone Backend Server                   ║
║                                                       ║
║   Status: ✅ Running                                   ║
║   Port: ${PORT}                                           ║
║   Mode: ${process.env.NODE_ENV || "development"}                            ║
║                                                       ║
║   API Endpoints:                                      ║
║   - Auth: /api/auth                                   ║
║   - Users: /api/users                                 ║
║   - Posts: /api/posts                                 ║
║   - Stories: /api/stories                             ║
║   - Messages: /api/messages                            ║
║                                                       ║
║   WebSocket: ✅ Enabled                                ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

// Gestion de l'arrêt gracieux
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  server.close(() => {
    console.log("Process terminated");
    process.exit(0);
  });
});

module.exports = { app, server, io };
