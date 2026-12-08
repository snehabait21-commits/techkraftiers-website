
const API_URL = "https://techkraftiers-backend.onrender.com";

const filterButtons = document.querySelectorAll(".filter-btn");
const blogGrid = document.getElementById("blogGrid");
const searchInput = document.getElementById("blogSearch");
const noResults = document.getElementById("noResults");

let allBlogs = [];
let activeCategory = "all";

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getCategorySlug(category) {
    const categories = {
        "Data Science": "data-science",
        "Data Analytics": "data-analytics",
        "Digital Marketing": "digital-marketing",
        "Artificial Intelligence": "ai",
        "Machine Learning": "machine-learning",
        "Cyber Security": "cyber-security",
        "Web Development": "web-development",
        "Career Guidance": "career",
        "Technology": "technology"
    };

    return categories[category] || category.toLowerCase().replace(/\s+/g, "-");
}

function renderBlogs() {
    const searchText = searchInput.value.toLowerCase().trim();

    const filteredBlogs = allBlogs.filter(blog => {
        const category = getCategorySlug(blog.category);
        const text = `${blog.title} ${blog.excerpt} ${blog.category}`.toLowerCase();

        const matchesCategory =
            activeCategory === "all" ||
            category === activeCategory;

        return matchesCategory && text.includes(searchText);
    });

    blogGrid.innerHTML = filteredBlogs.map(blog => {
        const slug = encodeURIComponent(blog.slug);
        const image = blog.coverImage || "images/logooo.jpeg";

        const date = blog.publishedAt
            ? new Date(blog.publishedAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            })
            : "";

        return `
            <article class="blog-card" data-category="${escapeHTML(getCategorySlug(blog.category))}">

                <a href="blog-detail.html?slug=${slug}" class="blog-card-image">
                    <img src="${escapeHTML(image)}" alt="${escapeHTML(blog.title)}"
                         onerror="this.src='images/logooo.jpeg'">
                    <span class="image-arrow">↗</span>
                </a>

                <div class="blog-card-content">

                    <span class="blog-category">
                        ${escapeHTML(blog.category)}
                    </span>

                    <h3>
                        <a href="blog-detail.html?slug=${slug}">
                            ${escapeHTML(blog.title)}
                        </a>
                    </h3>

                    <p>${escapeHTML(blog.excerpt)}</p>

                    <div class="blog-card-footer">
                        <span>📅 ${date}</span>
                        <a href="blog-detail.html?slug=${slug}">
                            Read More →
                        </a>
                    </div>

                </div>
            </article>
        `;
    }).join("");

    noResults.style.display =
        filteredBlogs.length === 0 ? "block" : "none";
}

async function loadBlogs() {
    try {
        const response = await fetch(`${API_URL}/api/blogs`);

        if (!response.ok) {
            throw new Error("Unable to load published blogs");
        }

        const data = await response.json();
        allBlogs = data.blogs || [];

        renderBlogs();

    } catch (error) {
        console.error("Blog loading error:", error);

        blogGrid.innerHTML = "";
        noResults.textContent = "Unable to load articles. Please try again later.";
        noResults.style.display = "block";
    }
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");
        activeCategory = button.dataset.category;

        renderBlogs();
    });
});

searchInput.addEventListener("input", renderBlogs);


// Load Featured Article
async function loadFeaturedBlog() {
    const featuredCard = document.getElementById("featuredBlog");

    try {
        const response = await fetch(`${API_URL}/api/blogs/featured`);
        const data = await response.json();

        if (!response.ok || !data.blog) {
            featuredCard.style.display = "none";
            return;
        }

        const blog = data.blog;

        featuredCard.href =
            `blog-detail.html?slug=${encodeURIComponent(blog.slug)}`;

        document.getElementById("featuredImage").src =
            blog.coverImage || "images/logooo.jpeg";

        document.getElementById("featuredImage").alt = blog.title;

        document.getElementById("featuredCategory").textContent =
            blog.category;

        document.getElementById("featuredTitle").textContent =
            blog.title;

        document.getElementById("featuredExcerpt").textContent =
            blog.excerpt;

        document.getElementById("featuredDate").textContent =
            blog.publishedAt
                ? new Date(blog.publishedAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                })
                : "";

        document.getElementById("featuredAuthor").textContent =
            blog.author || "Techkraftiers Academy";

    } catch (error) {
        console.error("Featured blog error:", error);
        featuredCard.style.display = "none";
    }
}

loadFeaturedBlog();
loadBlogs();
