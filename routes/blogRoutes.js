// routes/blogRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const blogController = require("../controllers/blogController");
const validateBlog = require("../middlewares/validateBlog");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

router.post(
  "/create",
  upload.single("image"),
  validateBlog,
  blogController.createBlog
);
router.get("/", blogController.getAllBlogs);
router.get("/:id", blogController.getBlogById);
router.put(
  "/:id",
  upload.single("image"),
  validateBlog,
  blogController.updateBlog
);
router.delete("/:id", blogController.deleteBlog);

module.exports = router;
