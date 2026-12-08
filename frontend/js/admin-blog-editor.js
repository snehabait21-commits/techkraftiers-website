
const API_URL = "https://techkraftiers-backend.onrender.com";

const blogForm = document.getElementById("blogForm");
const message = document.getElementById("formMessage");
const imageInput = document.getElementById("coverImageFile");
const imagePreview = document.getElementById("imagePreview");
const featuredCheckbox = document.getElementById("isFeatured");

const saveDraftBtn = document.getElementById("saveDraftBtn");
const publishBtn = document.getElementById("publishBtn");

const params = new URLSearchParams(window.location.search);
const editId = params.get("id");

let currentImageUrl = "";
let saving = false;

// Check admin login
async function checkAdmin() {
    try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
            credentials: "include"
        });

        if (!response.ok) {
            window.location.href = "admin-login.html";
            return false;
        }

        return true;
    } catch (error) {
        window.location.href = "admin-login.html";
        return false;
    }
}

// Show selected image preview
imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
        imageInput.value = "";
        showMessage("Image must be smaller than 5 MB.", "red");
        return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
        imageInput.value = "";
        showMessage("Please select a JPG, PNG or WEBP image.", "red");
        return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
        imagePreview.innerHTML = `<img src="${event.target.result}" alt="Cover preview">`;
    };

    reader.readAsDataURL(file);
});

// Upload image to backend
async function uploadImage() {
    const file = imageInput.files[0];

    if (!file) return currentImageUrl;

    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`${API_URL}/api/admin/upload`, {
        method: "POST",
        credentials: "include",
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
    }

    return data.imageUrl;
}

// Load blog details when editing
async function loadBlogForEditing() {
    if (!editId) return;

    try {
        const response = await fetch(`${API_URL}/api/admin/blogs`, {
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load blogs.");
        }

        const blog = data.blogs.find(item => item._id === editId);

        if (!blog) {
            throw new Error("Blog not found.");
        }

        document.getElementById("editorHeading").textContent = "Edit Blog";
        document.getElementById("blogTitle").value = blog.title || "";
        document.getElementById("blogExcerpt").value = blog.excerpt || "";
        document.getElementById("blogContent").value = blog.content || "";
        document.getElementById("blogCategory").value = blog.category || "";
        document.getElementById("blogAuthor").value = blog.author || "";
        document.getElementById("readTime").value = blog.readTime || 5;
        featuredCheckbox.checked = blog.isFeatured === true;

        currentImageUrl = blog.coverImage || "";

        if (currentImageUrl) {
            imagePreview.innerHTML = `
                <img src="${currentImageUrl}" alt="Current cover image">
            `;
        }

    } catch (error) {
        showMessage(error.message, "red");
    }
}

// Display messages
function showMessage(text, color) {
    message.textContent = text;
    message.style.color = color;
}

// Save blog as draft or publish
async function saveBlog(status) {
    if (saving) return;

    if (!blogForm.reportValidity()) return;

    saving = true;
    saveDraftBtn.disabled = true;
    publishBtn.disabled = true;

    const clickedButton = status === "published"
        ? publishBtn
        : saveDraftBtn;

    clickedButton.textContent = "Saving...";

    try {
        currentImageUrl = await uploadImage();

        const blogData = {
            title: document.getElementById("blogTitle").value.trim(),
            excerpt: document.getElementById("blogExcerpt").value.trim(),
            content: document.getElementById("blogContent").value.trim(),
            category: document.getElementById("blogCategory").value,
            author: document.getElementById("blogAuthor").value.trim(),
            coverImage: currentImageUrl,
            isFeatured: featuredCheckbox.checked,
            readTime: Number(document.getElementById("readTime").value) || 5,
            status
        };

        const url = editId
            ? `${API_URL}/api/admin/blogs/${encodeURIComponent(editId)}`
            : `${API_URL}/api/admin/blogs`;

        const response = await fetch(url, {
            method: editId ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(blogData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save blog.");
        }

        showMessage(data.message, "green");

        setTimeout(() => {
            window.location.href = "admin-dashboard.html";
        }, 1000);

    } catch (error) {
        showMessage(error.message, "red");

        saving = false;
        saveDraftBtn.disabled = false;
        publishBtn.disabled = false;

        saveDraftBtn.textContent = "Save as Draft";
        publishBtn.textContent = "Publish Blog";
    }
}

saveDraftBtn.addEventListener("click", () => {
    saveBlog("draft");
});

publishBtn.addEventListener("click", () => {
    saveBlog("published");
});

// Start editor
async function startEditor() {
    const loggedIn = await checkAdmin();

    if (!loggedIn) return;

    await loadBlogForEditing();
}

startEditor();
