
// =====================================
// BACKEND URL
// =====================================

const API_URL = "https://techkraftiers-backend.onrender.com";


// =====================================
// ADMIN AUTHENTICATION
// =====================================

async function checkAdmin() {
    try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
            credentials: "include"
        });

        if (!response.ok) {
            window.location.href = "admin-login.html";
            return;
        }

        const data = await response.json();

        document.getElementById("adminName").textContent =
            data.admin.name;

        loadBlogs();

    } catch (error) {
        console.error("Admin check failed:", error);
        window.location.href = "admin-login.html";
    }
}


// =====================================
// LOAD BLOGS
// =====================================

async function loadBlogs() {
    try {
        const response = await fetch(`${API_URL}/api/admin/blogs`, {
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Unable to load blogs");
        }

        const data = await response.json();
        const blogs = data.blogs || [];

        document.getElementById("totalBlogs").textContent = blogs.length;

        document.getElementById("publishedBlogs").textContent =
            blogs.filter(blog => blog.status === "published").length;

        document.getElementById("draftBlogs").textContent =
            blogs.filter(blog => blog.status === "draft").length;

        const tableBody = document.getElementById("blogTableBody");

        if (blogs.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">No blogs yet. Create your first blog!</td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = blogs.map(blog => `
            <tr>
                <td>${escapeHTML(blog.title)}</td>
                <td>${escapeHTML(blog.category)}</td>
                <td>${escapeHTML(blog.status)}</td>
                <td>${new Date(blog.createdAt).toLocaleDateString()}</td>
                <td>
                    <button class="edit-blog-btn" data-id="${escapeHTML(blog._id)}">
                        Edit
                    </button>

                    <button class="delete-blog-btn" data-id="${escapeHTML(blog._id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        console.error(error);

        document.getElementById("blogTableBody").innerHTML = `
            <tr><td colspan="5">Unable to load blogs.</td></tr>
        `;
    }
}


// =====================================
// LOAD JOB OPENINGS
// =====================================

async function loadJobs() {

    const tableBody = document.getElementById("jobTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="6">Loading job openings...</td>
        </tr>
    `;

    try {

        const response = await fetch(`${API_URL}/api/jobs/admin/all`, {
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load jobs");
        }

        const jobs = data.jobs || [];

        if (jobs.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No job openings yet. Add your first opening!</td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = jobs.map(job => `
            <tr>
                <td>${escapeHTML(job.title)}</td>
                <td>${escapeHTML(job.category)}</td>
                <td>${escapeHTML(job.employmentType)}</td>
                <td>${escapeHTML(job.location)}</td>
                <td>${escapeHTML(job.status)}</td>
                <td>
                    <button class="edit-job-btn" data-id="${escapeHTML(job._id)}">
                        Edit
                    </button>

                    <button class="delete-job-btn" data-id="${escapeHTML(job._id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("");

    } catch (error) {

        console.error("Job loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load job openings.</td>
            </tr>
        `;
    }
}

// =====================================
// LOAD ENQUIRIES
// =====================================

async function loadEnquiries() {
    const tableBody = document.getElementById("enquiryTableBody");

    tableBody.innerHTML = `
        <tr><td colspan="7">Loading enquiries...</td></tr>
    `;

    try {
        const response = await fetch(`${API_URL}/api/admin/enquiries`, {
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load enquiries");
        }

        const enquiries = data.enquiries || [];

        if (enquiries.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">No enquiries received yet.</td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = enquiries.map(enquiry => `
            <tr>
                <td>${escapeHTML(enquiry.name)}</td>

                <td>
                    ${escapeHTML(enquiry.email)}
                    <br>
                    ${escapeHTML(enquiry.phone || "No phone")}
                </td>

                <td>${escapeHTML(enquiry.blogTitle || "General")}</td>

                <td>${escapeHTML(enquiry.message)}</td>

                <td>${new Date(enquiry.createdAt).toLocaleDateString()}</td>

                <td>
                    <select class="enquiry-status" data-id="${escapeHTML(enquiry._id)}">
                        <option value="new" ${enquiry.status === "new" ? "selected" : ""}>New</option>
                        <option value="read" ${enquiry.status === "read" ? "selected" : ""}>Read</option>
                        <option value="replied" ${enquiry.status === "replied" ? "selected" : ""}>Replied</option>
                    </select>
                </td>

                <td>
                    <button class="delete-enquiry-btn" data-id="${escapeHTML(enquiry._id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Enquiry loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load enquiries.</td>
            </tr>
        `;
    }
}


// =====================================
// UPDATE ENQUIRY STATUS
// =====================================

document.getElementById("enquiryTableBody").addEventListener("change", async (event) => {

    const statusSelect = event.target.closest(".enquiry-status");

    if (!statusSelect) return;

    const enquiryId = statusSelect.dataset.id;
    const status = statusSelect.value;

    try {
        const response = await fetch(
            `${API_URL}/api/admin/enquiries/${encodeURIComponent(enquiryId)}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update status");
        }

        alert("Enquiry status updated successfully!");

    } catch (error) {
        console.error(error);
        alert(error.message || "Something went wrong.");
        loadEnquiries();
    }
});


// =====================================
// DELETE ENQUIRY
// =====================================

document.getElementById("enquiryTableBody").addEventListener("click", async (event) => {

    const deleteButton = event.target.closest(".delete-enquiry-btn");

    if (!deleteButton) return;

    const enquiryId = deleteButton.dataset.id;

    if (!confirm("Are you sure you want to delete this enquiry?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/admin/enquiries/${encodeURIComponent(enquiryId)}`,
            {
                method: "DELETE",
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete enquiry");
        }

        alert("Enquiry deleted successfully!");
        loadEnquiries();

    } catch (error) {
        console.error(error);
        alert(error.message || "Something went wrong.");
    }
});


// =====================================
// SIDEBAR NAVIGATION
// =====================================

const blogsSection = document.getElementById("blogs");
const enquiriesSection = document.getElementById("enquiries");
const jobsSection = document.getElementById("jobs");

const navLinks = document.querySelectorAll(".sidebar nav a");


function showSection(section) {

    blogsSection.style.display = section === "blogs" ? "block" : "none";
    enquiriesSection.style.display = section === "enquiries" ? "block" : "none";
    jobsSection.style.display = section === "jobs" ? "block" : "none";

    navLinks.forEach(link => link.classList.remove("active"));

    if (section === "enquiries") {
        document.getElementById("enquiriesNav").classList.add("active");
        loadEnquiries();

        } else if (section === "jobs") {
    document.getElementById("jobsNav").classList.add("active");
    loadJobs();



    } else {
        document.querySelector('.sidebar nav a[href="#blogs"]').classList.add("active");
        loadBlogs();
    }
}


document.getElementById("enquiriesNav").addEventListener("click", (event) => {
    event.preventDefault();
    showSection("enquiries");
});

document.getElementById("jobsNav").addEventListener("click", (event) => {
    event.preventDefault();
    showSection("jobs");
});

document.querySelector('.sidebar nav a[href="#blogs"]').addEventListener("click", (event) => {
    event.preventDefault();
    showSection("blogs");
});

document.querySelector('.sidebar nav a[href="#"]').addEventListener("click", (event) => {
    event.preventDefault();
    showSection("blogs");
});


// =====================================
// ADD NEW BLOG
// =====================================

document.getElementById("addBlogBtn").addEventListener("click", () => {
    window.location.href = "admin-blog-editor.html";
});

document.getElementById("addBlogNav").addEventListener("click", () => {
    window.location.href = "admin-blog-editor.html";
});


// =====================================
// LOGOUT
// =====================================

document.getElementById("logoutBtn").addEventListener("click", async () => {
    try {
        await fetch(`${API_URL}/api/auth/logout`, {
            method: "POST",
            credentials: "include"
        });

        window.location.href = "admin-login.html";

    } catch (error) {
        alert("Unable to log out. Please try again.");
    }
});


// =====================================
// BLOG EDIT AND DELETE
// =====================================

document.getElementById("blogTableBody").addEventListener("click", async (event) => {

    const editButton = event.target.closest(".edit-blog-btn");
    const deleteButton = event.target.closest(".delete-blog-btn");

    if (editButton) {
        const blogId = editButton.dataset.id;

        window.location.href =
            `admin-blog-editor.html?id=${encodeURIComponent(blogId)}`;

        return;
    }

    if (deleteButton) {
        const blogId = deleteButton.dataset.id;

        if (!confirm("Are you sure you want to delete this blog?")) {
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/api/admin/blogs/${encodeURIComponent(blogId)}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete blog");
            }

            alert("Blog deleted successfully!");
            loadBlogs();

        } catch (error) {
            console.error(error);
            alert(error.message || "Something went wrong.");
        }
    }
});


// =====================================
// HTML ESCAPE
// =====================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// START
checkAdmin();
