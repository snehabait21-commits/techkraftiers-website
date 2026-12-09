
const API_URL = "https://techkraftiers-backend.onrender.com";

const applicationForm = document.getElementById("applicationForm");
const message = document.getElementById("applicationMessage");
const submitButton = document.getElementById("submitApplication");


// =====================================
// GET JOB ID FROM URL
// =====================================

const params = new URLSearchParams(window.location.search);
const jobId = params.get("jobId");

document.getElementById("jobId").value = jobId || "";


// =====================================
// SUBMIT APPLICATION
// =====================================

applicationForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!jobId) {
        message.textContent = "Job information is missing. Please select a job first.";
        message.style.color = "red";
        return;
    }

    const resume = document.getElementById("resume").files[0];

    if (!resume) {
        message.textContent = "Please upload your resume.";
        message.style.color = "red";
        return;
    }

    if (resume.size > 5 * 1024 * 1024) {
        message.textContent = "Resume must be smaller than 5 MB.";
        message.style.color = "red";
        return;
    }

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const extension = resume.name.substring(resume.name.lastIndexOf(".")).toLowerCase();

    if (!allowedExtensions.includes(extension)) {
        message.textContent = "Only PDF, DOC and DOCX files are allowed.";
        message.style.color = "red";
        return;
    }

    const formData = new FormData(applicationForm);

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    message.textContent = "";

    try {

        const response = await fetch(`${API_URL}/api/job-applications`, {

            method: "POST",

            body: formData

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to submit application.");
        }

        message.textContent = data.message || "Application submitted successfully!";
        message.style.color = "green";

        applicationForm.reset();

        document.getElementById("jobId").value = jobId;

        submitButton.textContent = "Application Submitted";

    } catch (error) {

        console.error("Application submission error:", error);

        message.textContent = error.message || "Something went wrong. Please try again.";
        message.style.color = "red";

        submitButton.disabled = false;
        submitButton.textContent = "Submit Application";

    }

});
