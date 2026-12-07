
/* =====================================
   TECHKRAFTIERS DYNAMIC BLOG SYSTEM
===================================== */

let article = null;
let allBlogs = [];

const params = new URLSearchParams(window.location.search);
const blogSlug = params.get("slug");

// Format publishing date
function formatDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

// Load selected article from MongoDB
async function loadArticle() {

    const layout = document.querySelector(".article-layout");

    if (!blogSlug) {
        showArticleError("No article selected.");
        return;
    }

    try {
        const response = await fetch(
            `/api/blogs/${encodeURIComponent(blogSlug)}`
        );

        const data = await response.json();

        if (!response.ok || !data.blog) {
            throw new Error("Article not found.");
        }

        article = data.blog;

        // Update page title
        document.title =
            article.title + " | Techkraftiers Academy";

        // Article category
        document.getElementById("articleCategory").textContent =
            article.category || "Technology";

        // Article title
        document.getElementById("articleTitle").textContent =
            article.title || "";

        // Article introduction
        document.getElementById("articleIntro").textContent =
            article.excerpt || "";

        // Publishing date
        document.getElementById("articleMeta").textContent =
            formatDate(article.publishedAt);

            document.getElementById("articleAuthor").textContent =
    article.author || "Techkraftiers Academy";

        // Cover image
        const articleImage =
            document.getElementById("articleImage");

        articleImage.src =
            article.coverImage || "images/logooo.jpeg";

        articleImage.alt = article.title || "Blog cover";

        articleImage.onerror = function () {
            this.src = "images/logooo.jpeg";
        };

        // Article tags
        document.getElementById("articleTags").textContent =
            article.category || "";

        // Full article content
        document.getElementById("articleContent").innerHTML =
            article.content || "<p>No article content available.</p>";

        // Reading time
        const words = article.content
            ? article.content
                .replace(/<[^>]*>/g, " ")
                .trim()
                .split(/\s+/)
                .filter(Boolean).length
            : 0;

        const readingMinutes = article.readTime ||
            Math.max(1, Math.ceil(words / 200));

        document.getElementById("readingTime").textContent =
            readingMinutes + " min read";

        // Generate article features
        generateTOC();
        await generateRelatedArticles();

    } catch (error) {

        console.error("Article loading error:", error);

        showArticleError(
            "Sorry, this article could not be loaded."
        );
    }
}


// Show error if article is unavailable
function showArticleError(message) {

    const layout = document.querySelector(".article-layout");

    if (layout) {
        layout.innerHTML = `
            <div class="article-not-found">
                <h2>Article Not Found</h2>
                <p>${message}</p>
                <a href="blogs.html">← Back to Blogs</a>
            </div>
        `;
    }

    document.title = "Article Not Found | Techkraftiers Academy";
}


/* =====================================
   AUTOMATIC TABLE OF CONTENTS
===================================== */

function generateTOC() {

    const content =
        document.getElementById("articleContent");

    const toc =
        document.getElementById("tableOfContents");

    if (!content || !toc) return;

    toc.innerHTML = "";

    const headings = content.querySelectorAll("h2, h3");

    headings.forEach((heading, index) => {

        const id = "article-section-" + index;

        heading.id = id;

        const link = document.createElement("a");

        link.href = "#" + id;
        link.textContent = heading.textContent;

        if (heading.tagName === "H3") {
            link.classList.add("toc-sub");
        }

        link.addEventListener("click", function (event) {

            event.preventDefault();

            heading.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            history.replaceState(null, "", "#" + id);

        });

        toc.appendChild(link);

    });

    if (headings.length === 0) {
        toc.textContent = "No contents available.";
    }

}


/* =====================================
   DYNAMIC RELATED ARTICLES
===================================== */

async function generateRelatedArticles() {

    const container =
        document.getElementById("relatedArticles");

    if (!container) return;

    container.innerHTML = "";

    try {

        const response = await fetch("/api/blogs");

        const data = await response.json();

        if (!response.ok) {
            throw new Error("Could not load related articles.");
        }

        allBlogs = data.blogs || [];

        // Prefer articles from the same category
        const otherBlogs = allBlogs.filter(
            blog => blog.slug !== article.slug
        );

        const sameCategory = otherBlogs.filter(
            blog => blog.category === article.category
        );

        const selectedBlogs = [
            ...sameCategory,
            ...otherBlogs.filter(
                blog => blog.category !== article.category
            )
        ].slice(0, 3);

        if (selectedBlogs.length === 0) {
            container.innerHTML =
                "<p>No related articles available yet.</p>";
            return;
        }

        selectedBlogs.forEach(blog => {

            const card = document.createElement("a");

            card.className = "related-card";

            card.href =
                "blog-detail.html?slug=" +
                encodeURIComponent(blog.slug);

            const imageContainer =
                document.createElement("div");

            imageContainer.className = "related-image";

            const image = document.createElement("img");

            image.src =
                blog.coverImage || "images/logooo.jpeg";

            image.alt = blog.title || "Related article";

            image.onerror = function () {
                this.src = "images/logooo.jpeg";
            };

            imageContainer.appendChild(image);

            const content =
                document.createElement("div");

            content.className = "related-card-content";

            const category = document.createElement("span");
            category.textContent = blog.category || "Technology";

            const title = document.createElement("h3");
            title.textContent = blog.title || "";

            const date = document.createElement("small");

            date.textContent =
                formatDate(blog.publishedAt) + "  → Read Article";

            content.appendChild(category);
            content.appendChild(title);
            content.appendChild(date);

            card.appendChild(imageContainer);
            card.appendChild(content);

            container.appendChild(card);

        });

    } catch (error) {

        console.error("Related articles error:", error);

        container.innerHTML =
            "<p>Unable to load related articles.</p>";
    }

}


/* =====================================
   READING PROGRESS BAR
===================================== */

window.addEventListener("scroll", () => {

    const progressBar =
        document.getElementById("readingProgressBar");

    if (!progressBar) return;

    const scrollTop = window.scrollY;

    const totalHeight =
        document.documentElement.scrollHeight -
        window.innerHeight;

    const progress = totalHeight > 0
        ? (scrollTop / totalHeight) * 100
        : 0;

    progressBar.style.width = progress + "%";

});


/* =====================================
   SOCIAL SHARING
===================================== */

function shareArticle(platform) {

    const url = encodeURIComponent(window.location.href);

    const title = encodeURIComponent(
        article?.title || "Techkraftiers Academy Blog"
    );

    let shareUrl = "";

    if (platform === "whatsapp") {
        shareUrl =
            "https://wa.me/?text=" + title + "%20" + url;
    }

    if (platform === "linkedin") {
        shareUrl =
            "https://www.linkedin.com/sharing/share-offsite/?url=" + url;
    }

    if (platform === "facebook") {
        shareUrl =
            "https://www.facebook.com/sharer/sharer.php?u=" + url;
    }

    if (shareUrl) {
        window.open(shareUrl, "_blank", "noopener,noreferrer");
    }

}


/* =====================================
   COPY ARTICLE LINK
===================================== */

function copyArticleLink() {

    if (navigator.clipboard?.writeText) {

        navigator.clipboard.writeText(window.location.href)
            .then(() => alert("Article link copied!"))
            .catch(() => alert("Unable to copy the link."));

    } else {

        alert("Please copy the article URL from your browser.");

    }

}


/* =====================================
   ENQUIRY FORM
===================================== */


const enquiryForm = document.getElementById("articleEnquiryForm");

if (enquiryForm) {
    enquiryForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const name = document.getElementById("enquiryName").value.trim();
        const phone = document.getElementById("enquiryPhone").value.trim();
        const email = document.getElementById("enquiryEmail").value.trim();
        const message = document.getElementById("enquiryMessage").value.trim();

        const submitButton = enquiryForm.querySelector('button[type="submit"]');
        const successMessage = document.getElementById("enquirySuccess");

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {
            const response = await fetch("/api/enquiries", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
    name,
    phone,
    email,
    message,
    blogTitle: article?.title || ""
})
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to submit enquiry.");
            }

            enquiryForm.reset();

            if (successMessage) {
                successMessage.textContent = "Your enquiry has been submitted successfully!";
                successMessage.style.display = "block";
            } else {
                alert("Your enquiry has been submitted successfully!");
            }

        } catch (error) {
            console.error("Enquiry error:", error);
            alert(error.message || "Something went wrong. Please try again.");
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Enquiry →";
        }
    });
}



/* =====================================
   START BLOG DETAIL PAGE
===================================== */

loadArticle();
