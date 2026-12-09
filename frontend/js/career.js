
const API_URL = "https://techkraftiers-backend.onrender.com";

const jobListings = document.getElementById("jobListings");
const jobCount = document.getElementById("jobCount");
const jobSearch = document.getElementById("jobSearch");

const filterButtons = document.querySelectorAll(".job-filters button");

let allJobs = [];
let activeCategory = "all";


// =====================================
// LOAD PUBLISHED JOBS
// =====================================

async function loadJobs() {

    jobListings.innerHTML = `<p class="jobs-loading">Loading job openings...</p>`;

    try {

        const response = await fetch(`${API_URL}/api/jobs`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load jobs.");
        }

        allJobs = data.jobs || [];

        displayJobs();

    } catch (error) {

        console.error("Jobs loading error:", error);

        jobListings.innerHTML = `
            <div class="jobs-empty">
                <h3>Unable to Load Job Openings</h3>
                <p>Please try again later.</p>
            </div>
        `;

        jobCount.textContent = "0 Open Positions";
    }
}


// =====================================
// DISPLAY JOBS
// =====================================

function displayJobs() {

    const searchText = jobSearch.value.trim().toLowerCase();

    const filteredJobs = allJobs.filter(job => {

        const matchesCategory =
            activeCategory === "all" ||
            job.category === activeCategory;

        const matchesSearch =
            job.title.toLowerCase().includes(searchText) ||
            job.location.toLowerCase().includes(searchText) ||
            job.description.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    jobCount.textContent = `${filteredJobs.length} Open Position${filteredJobs.length === 1 ? "" : "s"}`;

    if (filteredJobs.length === 0) {

        jobListings.innerHTML = `
            <div class="jobs-empty">
                <h3>No Matching Positions Found</h3>
                <p>Try changing your search or category.</p>
            </div>
        `;

        return;
    }

    jobListings.innerHTML = filteredJobs.map(job => `

        <article class="job-card">

            <div class="job-card-content">

                <span class="job-category">
                    ${escapeHTML(job.category)}
                </span>

                <h3>${escapeHTML(job.title)}</h3>

                <div class="job-meta">
                    <span>📍 ${escapeHTML(job.location)}</span>
                    <span>💼 ${escapeHTML(job.employmentType)}</span>
                </div>

                <p class="job-description">
                    ${escapeHTML(job.description)}
                </p>

            </div>

            <div class="job-card-footer">
                <span class="job-date">
                    ${formatDate(job.postedAt)}
                </span>

                <button class="apply-job-btn" data-id="${escapeHTML(job._id)}">
                    View Details
                </button>
            </div>

        </article>

    `).join("");
}


// =====================================
// ESCAPE HTML
// =====================================

function escapeHTML(value = "") {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// =====================================
// FORMAT DATE
// =====================================

function formatDate(date) {

    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// =====================================
// SEARCH JOBS
// =====================================

jobSearch.addEventListener("input", displayJobs);


// =====================================
// FILTER JOBS
// =====================================

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        activeCategory = button.dataset.category;

        displayJobs();
    });

});


// =====================================
// INITIAL LOAD
// =====================================

loadJobs();

// =====================================
// JOB DETAILS POPUP
// =====================================

const jobModal = document.getElementById("jobModal");
const jobModalBody = document.getElementById("jobModalBody");
const closeJobModal = document.getElementById("closeJobModal");

// Open job details
jobListings.addEventListener("click", (event) => {

    const button = event.target.closest(".apply-job-btn");

    if (!button) return;

    const jobId = button.dataset.id;

    const job = allJobs.find(item => item._id === jobId);

    if (!job) return;

    jobModalBody.innerHTML = `

        <span class="job-category">
            ${escapeHTML(job.category)}
        </span>

        <h2>${escapeHTML(job.title)}</h2>

        <div class="job-meta">
            <span>📍 ${escapeHTML(job.location)}</span>
            <span>💼 ${escapeHTML(job.employmentType)}</span>
        </div>

        <h3>Job Description</h3>
        <p>${escapeHTML(job.description)}</p>

        <h3>Responsibilities</h3>
        <ul>
            ${(job.responsibilities || []).length
                ? job.responsibilities.map(item => `<li>${escapeHTML(item)}</li>`).join("")
                : "<li>Details will be shared during the application process.</li>"
            }
        </ul>

        
        <h3>Requirements</h3>
        <ul>
            ${(job.requirements || []).length
                ? job.requirements.map(item => `<li>${escapeHTML(item)}</li>`).join("")
                : "<li>Details will be shared during the application process.</li>"
            }
        </ul>

        <a
            href="job-application.html?jobId=${encodeURIComponent(job._id)}"
            class="modal-apply-btn"
        >
            Apply Now
        </a>

    `;


    jobModal.classList.add("active");
    document.body.style.overflow = "hidden";

});


// Close popup
function hideJobModal() {
    jobModal.classList.remove("active");
    document.body.style.overflow = "";
}

closeJobModal.addEventListener("click", hideJobModal);


// Close when clicking outside popup
jobModal.addEventListener("click", (event) => {

    if (event.target === jobModal) {
        hideJobModal();
    }

});


// Close with Escape key
document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        hideJobModal();
    }

});


/* =====================================
   HERO TYPING ANIMATION
===================================== */

const typingElement = document.querySelector(".typing-text");

if (typingElement) {

    const words = [
        "Dream Career",
        "New Opportunities",
        "Your Future"
    ];

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function typeEffect() {

        const currentWord = words[wordIndex];

        if (deleting) {
            charIndex--;
        } else {
            charIndex++;
        }

        typingElement.textContent =
            currentWord.substring(0, charIndex);

        let speed = deleting ? 45 : 100;

        if (!deleting && charIndex === currentWord.length) {
            deleting = true;
            speed = 1600;
        }

        else if (deleting && charIndex === 0) {
            deleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            speed = 400;
        }

        setTimeout(typeEffect, speed);
    }

    typingElement.textContent = "";
    typeEffect();
}
