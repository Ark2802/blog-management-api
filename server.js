// Entry point for Blog Management API
const express = require("express");
const path = require("path");
const blogRoutes = require("./routes/blogRoutes");
const imageRoutes = require("./routes/imageRoutes");
const logger = require("./middlewares/logger");

const app = express();

// Inbuilt middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "public")));

// Custom logger middleware (bonus)
app.use(logger);

// Routers
app.use("/api/blogs", blogRoutes);
app.use("/api/images", imageRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
