
// =====================================
// BACKEND URL
// =====================================

const API_URL = "https://techkraftiers-backend.onrender.com";


// =====================================
// ELEMENTS
// =====================================

const jobForm = document.getElementById("jobForm");
const message = document.getElementById("formMessage");

const saveDraftBtn = document.getElementById("saveDraftBtn");
const publishBtn = document.getElementById("publishBtn");

const params = new URLSearchParams(window.location.search);
const editId = params.get("id");

let saving = false;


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
            return false;
        }

        return true;

    } catch (error) {

        window.location.href = "admin-login.html";
        return false;
    }
}


// =====================================
// SHOW MESSAGE
// =====================================

function showMessage(text, color) {

    message.textContent = text;
    message.style.color = color;
}


// =====================================
// LOAD JOB FOR EDITING
// =====================================

async function loadJobForEditing() {

    if (!editId) return;

    try {

        const response = await fetch(`${API_URL}/api/jobs/admin/all`, {
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load jobs.");
        }

        const job = data.jobs.find(item => item._id === editId);

        if (!job) {
            throw new Error("Job opening not found.");
        }

        document.getElementById("editorHeading").textContent = "Edit Job Opening";

        document.getElementById("jobTitle").value = job.title || "";
        document.getElementById("jobDescription").value = job.description || "";
        document.getElementById("jobCategory").value = job.category || "";
        document.getElementById("employmentType").value = job.employmentType || "";
        document.getElementById("jobLocation").value = job.location || "";

        document.getElementById("jobResponsibilities").value =
            (job.responsibilities || []).join("\n");

        document.getElementById("jobRequirements").value =
            (job.requirements || []).join("\n");

        if (job.status === "published") {
            publishBtn.textContent = "Update & Publish";
        }

    } catch (error) {

        showMessage(error.message, "red");
    }
}


// =====================================
// SAVE JOB
// =====================================

async function saveJob(status) {

    if (saving) return;

    if (!jobForm.reportValidity()) return;

    saving = true;

    saveDraftBtn.disabled = true;
    publishBtn.disabled = true;

    const clickedButton = status === "published"
        ? publishBtn
        : saveDraftBtn;

    const originalText = clickedButton.textContent;

    clickedButton.textContent = "Saving...";

    try {

        const jobData = {

            title: document.getElementById("jobTitle").value.trim(),

            category: document.getElementById("jobCategory").value,

            employmentType: document.getElementById("employmentType").value,

            location: document.getElementById("jobLocation").value.trim(),

            description: document.getElementById("jobDescription").value.trim(),

            responsibilities: document.getElementById("jobResponsibilities")
                .value.split("\n").map(item => item.trim()).filter(Boolean),

            requirements: document.getElementById("jobRequirements")
                .value.split("\n").map(item => item.trim()).filter(Boolean),

            status
        };

        const url = editId
            ? `${API_URL}/api/jobs/admin/${encodeURIComponent(editId)}`
            : `${API_URL}/api/jobs/admin`;

        const response = await fetch(url, {

            method: editId ? "PUT" : "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(jobData)

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save job opening.");
        }

        showMessage(data.message || "Job saved successfully!", "green");

        setTimeout(() => {
            window.location.href = "admin-dashboard.html";
        }, 1000);

    } catch (error) {

        showMessage(error.message, "red");

        saving = false;

        saveDraftBtn.disabled = false;
        publishBtn.disabled = false;

        clickedButton.textContent = originalText;
    }
}


// =====================================
// BUTTON EVENTS
// =====================================

saveDraftBtn.addEventListener("click", () => {
    saveJob("draft");
});

publishBtn.addEventListener("click", () => {
    saveJob("published");
});


// =====================================
// START EDITOR
// =====================================

async function startEditor() {

    const loggedIn = await checkAdmin();

    if (!loggedIn) return;

    await loadJobForEditing();
}

startEditor();
