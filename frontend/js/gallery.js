
document.addEventListener("DOMContentLoaded", function () {

    const track = document.querySelector(".home-gallery .gallery-grid");
    const filters = document.querySelectorAll(".gallery-filter");

    if (!track) return;

    // Duplicate photos for seamless continuous movement
    const originalItems = Array.from(track.children);

    originalItems.forEach(item => {
        const clone = item.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
    });

    // Gallery category filters
    filters.forEach(button => {
        button.addEventListener("click", function () {

            filters.forEach(filter => filter.classList.remove("active"));
            this.classList.add("active");

            const selected = this.dataset.filter;

            track.querySelectorAll(".gallery-item").forEach(item => {
                const category = item.dataset.category;

                item.style.display =
                    selected === "all" || category === selected
                        ? ""
                        : "none";
            });
        });
    });

});

track.querySelectorAll("video").forEach(video => {
    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    video.play().catch(() => {
        // Browser may delay autoplay until interaction
    });
});