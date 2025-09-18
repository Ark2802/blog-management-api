// controllers/blogController.js
const blogModel = require("../models/blogModel");
const path = require("path");

exports.createBlog = (req, res) => {
  const { title, content } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : undefined;
  const blog = blogModel.addBlog({ title, content, image });
  res.status(201).json(blog);
};

exports.getAllBlogs = (req, res) => {
  let blogs = blogModel.getAllBlogs();
  // Bonus: search and pagination
  const { title, page = 1, limit = 10 } = req.query;
  if (title) blogs = blogModel.searchBlogs(title);
  const start = (page - 1) * limit;
  const end = start + Number(limit);
  res.json({
    total: blogs.length,
    blogs: blogs.slice(start, end),
  });
};

exports.getBlogById = (req, res) => {
  const blog = blogModel.getBlogById(Number(req.params.id));
  if (!blog) return res.status(404).json({ message: "Blog not found" });
  res.json(blog);
};

exports.updateBlog = (req, res) => {
  const { title, content } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : undefined;
  const updated = { title, content };
  if (image) updated.image = image;
  const blog = blogModel.updateBlog(Number(req.params.id), updated);
  if (!blog) return res.status(404).json({ message: "Blog not found" });
  res.json(blog);
};

exports.deleteBlog = (req, res) => {
  const success = blogModel.deleteBlog(Number(req.params.id));
  if (!success) return res.status(404).json({ message: "Blog not found" });
  res.json({ message: "Blog deleted" });
};
