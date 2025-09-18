// script.js
const blogsDiv = document.getElementById("blogs");
const blogForm = document.getElementById("blogForm");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const paginationDiv = document.getElementById("pagination");
const messageDiv = document.getElementById("message");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");
const editModal = document.getElementById("editModal");
const closeEditModal = document.getElementById("closeEditModal");
const editBlogForm = document.getElementById("editBlogForm");
const editId = document.getElementById("editId");
const editTitle = document.getElementById("editTitle");
const editContent = document.getElementById("editContent");
const editImage = document.getElementById("editImage");

// Fetch and display all blogs on page load
async function fetchAndDisplayBlogs() {
  blogsDiv.innerHTML = `<div class="flex justify-center my-10"><svg class="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path></svg></div>`;
  try {
    // Use a high limit to fetch all blogs
    const res = await fetch("/api/blogs?limit=10");
    const data = await res.json();
    renderBlogs(data.blogs);
  } catch (err) {
    blogsDiv.innerHTML =
      '<div class="text-center text-red-600 font-semibold my-8">Failed to load blogs. Please try again later.</div>';
  }
}

function renderBlogs(blogs) {
  if (!blogs || blogs.length === 0) {
    blogsDiv.innerHTML = `<div class="flex flex-col items-center my-16">
      <svg class="h-16 w-16 text-blue-200 mb-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
      <div class="text-xl text-gray-400 font-semibold">No blogs found. Start by creating one!</div>
    </div>`;
    return;
  }
  blogsDiv.innerHTML = blogs
    .map(
      (blog) => `
        <div class="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl shadow-lg p-7 mb-8 border border-blue-100 transition hover:shadow-2xl hover:-translate-y-1 group" data-id="${
          blog.id
        }">
          <div class="flex items-center gap-4 mb-3">
            ${
              blog.image
                ? `<img src="${blog.image}" alt="Blog Image" class="w-16 h-16 object-cover rounded-full shadow border-2 border-blue-200">`
                : `<div class="w-16 h-16 flex items-center justify-center rounded-full bg-blue-100 text-blue-400 text-3xl font-bold shadow border-2 border-blue-200">📝</div>`
            }
            <div>
              <h3 class="text-xl font-bold text-blue-800 group-hover:text-purple-700 mb-1">${
                blog.title
              }</h3>
              <div class="text-xs text-gray-400">Blog ID: ${blog.id}</div>
            </div>
          </div>
          <p class="text-gray-700 mb-4 whitespace-pre-line">${blog.content}</p>
          <div class="flex gap-2 mt-2">
            <button class="px-4 py-1 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded transition edit-btn" data-id="${
              blog.id
            }">✏️ Edit</button>
            <button class="px-4 py-1 bg-red-600 hover:bg-red-700 text-white font-medium rounded transition delete-btn" data-id="${
              blog.id
            }">🗑️ Delete</button>
          </div>
        </div>
      `
    )
    .join("");

  // Attach event listeners for edit and delete buttons
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const id = btn.getAttribute("data-id");
      if (confirm("Are you sure you want to delete this blog?")) {
        await deleteBlog(id);
      }
    });
  });
  document.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = btn.getAttribute("data-id");
      openEditModal(id);
    });
  });
}

// Delete blog by id
async function deleteBlog(id) {
  try {
    const res = await fetch(`/api/blogs/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchAndDisplayBlogs();
      showMessage("Blog deleted successfully.", "green");
    } else {
      showMessage("Failed to delete blog.", "red");
    }
  } catch (err) {
    showMessage("Error deleting blog.", "red");
  }
}

// Show message
function showMessage(msg, color) {
  messageDiv.textContent = msg;
  messageDiv.style.color = color;
  setTimeout(() => {
    messageDiv.textContent = "";
  }, 2000);
}

// Open edit modal and populate with blog data
async function openEditModal(id) {
  try {
    const res = await fetch(`/api/blogs/${id}`);
    if (!res.ok) throw new Error("Failed to fetch blog");
    const blog = await res.json();
    if (editId && editTitle && editContent) {
      editId.value = blog.id;
      editTitle.value = blog.title;
      editContent.value = blog.content;
      if (editModal) editModal.style.display = "block";
    }
  } catch (err) {
    showMessage("Failed to load blog for editing.", "red");
  }
}

// Handle blog form submission (Add Post)
blogForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(blogForm);
  try {
    const res = await fetch("/api/blogs/create", {
      method: "POST",
      body: formData,
    });
    if (res.ok) {
      blogForm.reset();
      fetchAndDisplayBlogs();
      showMessage("Blog created successfully!", "green");
    } else {
      const data = await res.json().catch(() => ({}));
      showMessage(data.message || "Failed to create blog.", "red");
    }
  } catch (err) {
    showMessage("Error creating blog.", "red");
  }
});

// Search functionality
searchBtn.addEventListener("click", async (e) => {
  e.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    fetchAndDisplayBlogs();
    return;
  }
  blogsDiv.innerHTML = `<div class="flex justify-center my-10"><svg class="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path></svg></div>`;
  try {
    const res = await fetch(`/api/blogs?title=${encodeURIComponent(query)}`);
    const data = await res.json();
    renderBlogs(data.blogs);
  } catch (err) {
    blogsDiv.innerHTML =
      '<div class="text-center text-red-600 font-semibold my-8">Failed to search blogs. Please try again later.</div>';
  }
});

// Handle edit blog form submission
editBlogForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(editBlogForm);
  const id = editId.value;
  try {
    const res = await fetch(`/api/blogs/${id}`, {
      method: "PUT",
      body: formData,
    });
    if (res.ok) {
      editModal.style.display = "none";
      editBlogForm.reset();
      fetchAndDisplayBlogs();
      showMessage("Blog updated successfully!", "green");
    } else {
      const data = await res.json().catch(() => ({}));
      showMessage(data.message || "Failed to update blog.", "red");
    }
  } catch (err) {
    showMessage("Error updating blog.", "red");
  }
});

// Close edit modal functionality
closeEditModal.addEventListener("click", () => {
  editModal.style.display = "none";
  editBlogForm.reset();
});

// Close modal when clicking outside of it
editModal.addEventListener("click", (e) => {
  if (e.target === editModal) {
    editModal.style.display = "none";
    editBlogForm.reset();
  }
});

// Close regular modal functionality
closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});

// Close regular modal when clicking outside of it
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
  }
});

// Allow Enter key to trigger search
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    searchBtn.click();
  }
});

// Run on page load
window.addEventListener("DOMContentLoaded", fetchAndDisplayBlogs);
