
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
 // EDIT AND DELETE JOBS
 // =====================================

document.getElementById("jobTableBody").addEventListener("click", async (event) => {

    const editButton = event.target.closest(".edit-job-btn");
    const deleteButton = event.target.closest(".delete-job-btn");

    // EDIT JOB
    if (editButton) {

        const jobId = editButton.dataset.id;

        window.location.href = `admin-job-editor.html?id=${encodeURIComponent(jobId)}`;

        return;
    }

    // DELETE JOB
    if (deleteButton) {

        const jobId = deleteButton.dataset.id;

        const confirmDelete = confirm("Are you sure you want to delete this job opening?");

        if (!confirmDelete) return;

        try {

            const response = await fetch(`${API_URL}/api/jobs/admin/${encodeURIComponent(jobId)}`, {

                method: "DELETE",

                credentials: "include"

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete job.");
            }

            alert("Job opening deleted successfully!");

            loadJobs();

        } catch (error) {

            console.error("Delete job error:", error);

            alert(error.message || "Something went wrong.");

        }
    }

});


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

    document.getElementById("applications").style.display =
        section === "applications" ? "block" : "none";

    navLinks.forEach(link => link.classList.remove("active"));

    if (section === "enquiries") {

        document.getElementById("enquiriesNav").classList.add("active");
        loadEnquiries();

    } else if (section === "jobs") {

        document.getElementById("jobsNav").classList.add("active");
        loadJobs();

    } else if (section === "applications") {

        document.getElementById("applicationsNav").classList.add("active");
        loadApplications();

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
document.getElementById("applicationsNav").addEventListener("click", (event) => {
    event.preventDefault();
    showSection("applications");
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
 // ADD NEW JOB
 // =====================================

document.getElementById("addJobBtn").addEventListener("click", () => {
    window.location.href = "admin-job-editor.html";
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

// =====================================
// LOAD JOB APPLICATIONS
// =====================================


async function loadApplications() {

    const tableBody = document.getElementById("applicationTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="7">Loading applications...</td>
        </tr>
    `;

    try {

        const response = await fetch(
            `${API_URL}/api/job-applications/admin/all`,
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load applications.");
        }

        const applications = data.applications || [];

        if (applications.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">No applications received yet.</td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = applications.map(application => `
            <tr>
                <td>${escapeHTML(application.fullName)}</td>

                <td>${escapeHTML(application.job?.title || "Job unavailable")}</td>

                <td>${escapeHTML(application.email)}</td>

                <td>${escapeHTML(application.phone)}</td>

                <td>${escapeHTML(application.experience || "Fresher")}</td>

                <td>
                    <a href="${API_URL}/api/job-applications/admin/${encodeURIComponent(application._id)}/resume"
                       target="_blank"
                       rel="noopener noreferrer">
                        Download Resume
                    </a>
                </td>

                <td>
                    <select
                        class="application-status-select"
                        data-id="${escapeHTML(application._id)}"
                    >
                        ${["New", "Reviewed", "Shortlisted", "Rejected"].map(status => `
                            <option value="${status}" ${application.status === status ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}
                    </select>
                </td>
            </tr>
        `).join("");

    } catch (error) {

        console.error("Application loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load applications. Please try again.</td>
            </tr>
        `;
    }
}


document.getElementById("applicationTableBody").addEventListener("change", async function (event) {

    if (!event.target.classList.contains("application-status-select")) {
        return;
    }

    const select = event.target;
    const applicationId = select.dataset.id;
    const newStatus = select.value;

    try {

        const response = await fetch(
            `${API_URL}/api/job-applications/admin/${encodeURIComponent(applicationId)}/status`,
            {
                method: "PATCH",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update status.");
        }

        alert("Application status updated successfully!");

    } catch (error) {

        console.error("Status update error:", error);

        alert(error.message || "Unable to update application status.");

        loadApplications();

    }

});

// START
checkAdmin();
