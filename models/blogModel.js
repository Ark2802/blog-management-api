// models/blogModel.js
const fs = require("fs");
const path = require("path");
const dbPath = path.join(__dirname, "../db.json");

function readDB() {
  const data = fs.readFileSync(dbPath, "utf-8");
  return JSON.parse(data);
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function getAllBlogs() {
  return readDB().blogs;
}

function getBlogById(id) {
  return getAllBlogs().find((blog) => blog.id === id);
}

function addBlog(blog) {
  const db = readDB();
  const blogs = db.blogs;
  blog.id = blogs.length ? blogs[blogs.length - 1].id + 1 : 1;
  blogs.push(blog);
  writeDB(db);
  return blog;
}

function updateBlog(id, updated) {
  const db = readDB();
  const blogs = db.blogs;
  const idx = blogs.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  blogs[idx] = { ...blogs[idx], ...updated, id };
  writeDB(db);
  return blogs[idx];
}

function deleteBlog(id) {
  const db = readDB();
  const blogs = db.blogs;
  const idx = blogs.findIndex((b) => b.id === id);
  if (idx === -1) return false;
  blogs.splice(idx, 1);
  writeDB(db);
  return true;
}

function searchBlogs(title) {
  return getAllBlogs().filter((blog) =>
    blog.title.toLowerCase().includes(title.toLowerCase())
  );
}

module.exports = {
  getAllBlogs,
  getBlogById,
  addBlog,
  updateBlog,
  deleteBlog,
  searchBlogs,
};
