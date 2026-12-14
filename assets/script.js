
/* ==========================================================
   SIMPLE WEBSITE SCRIPT
   1. Automatically updates the footer year
   2. Highlights the current section in the navigation bar
   ========================================================== */

// Automatically update the copyright year
document.getElementById("year").textContent =
  new Date().getFullYear();

// Highlight the section currently being viewed
const sections = document.querySelectorAll(".page-section");
const navLinks = document.querySelectorAll(".top-nav a");

function updateActiveSection() {
  let currentSection = "about";

  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= 160) {
      currentSection = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === "#" + currentSection
    );
  });
}

// Update while scrolling
window.addEventListener("scroll", updateActiveSection, {
  passive: true
});

// Update when the page loads
updateActiveSection();

/* ========================================
   PROFESSOR PHOTO POPUP
   ======================================== */

function openPhoto(imagePath) {
  const modal = document.getElementById("photo-modal");
  const image = document.getElementById("modal-image");

  image.src = imagePath;
  modal.classList.add("open");

  document.body.style.overflow = "hidden";
}

function closePhoto() {
  document.getElementById("photo-modal").classList.remove("open");

  document.body.style.overflow = "";
}

// Close popup when pressing Escape
document.addEventListener("keydown", function(event) {
  if (event.key === "Escape") {
    closePhoto();
  }
});


/* ==========================================
   AUTOMATIC BLOG LIST
   ========================================== */

// CHANGE THIS to your GitHub username and repository
const GITHUB_USER = "kylecloma";
const GITHUB_REPO = "kylecloma.github.io";

async function loadBlogPosts() {
  const container = document.getElementById("blog-posts");

  if (!container) return;

  try {
    // Find all files inside /blog
    const response = await fetch(
      `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/blog`
    );

    if (!response.ok) throw new Error("GitHub API error");

    const files = await response.json();

    // Only include HTML files
    const htmlFiles = files.filter(file =>
      file.name.endsWith(".html") &&
      file.type === "file"
    );

    // Read title and date from each HTML file
    const posts = await Promise.all(
      htmlFiles.map(async file => {
        const res = await fetch(file.download_url);
        if (!res.ok) throw new Error("Could not read post");

        const html = await res.text();

        const doc = new DOMParser().parseFromString(
          html, "text/html"
        );

        return {
          title: doc.querySelector("title")?.textContent
            || file.name,

          date: doc.querySelector('meta[name="date"]')
            ?.getAttribute("content") || "",

          url: `blog/${encodeURIComponent(file.name)}`
        };
      })
    );

    // Newest posts first
    posts.sort((a, b) => b.date.localeCompare(a.date));

    container.replaceChildren();

    posts.forEach(post => {
      const article = document.createElement("article");
      article.className = "entry";

      const date = document.createElement("div");
      date.className = "entry-date";
      date.textContent = post.date
        ? new Date(post.date + "T00:00:00")
            .toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric"
            })
        : "";

      const heading = document.createElement("h3");
      const link = document.createElement("a");

      link.href = post.url;
      link.textContent = post.title;

      heading.append(link);
      article.append(heading, date);
      container.append(article);
    });

    if (!posts.length) {
      container.textContent = "No posts yet.";
    }

  } catch (error) {
    console.error(error);
    container.textContent = "Unable to load blog posts.";
  }
}

loadBlogPosts();

/* ==========================================
   IMAGE LIGHTBOX
   ========================================== */

function openImage(path) {
  const lightbox = document.getElementById("image-lightbox");
  const image = document.getElementById("lightbox-image");

  image.src = path;
  image.classList.remove("zoomed");

  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeImage() {
  const lightbox = document.getElementById("image-lightbox");

  lightbox.classList.remove("open");
  document.getElementById("lightbox-image").classList.remove("zoomed");

  document.body.style.overflow = "";
}

// Click the image to zoom to its original size
document.getElementById("lightbox-image")?.addEventListener("click", function(event) {
  event.stopPropagation();
  this.classList.toggle("zoomed");
});

// Press Escape to close
document.addEventListener("keydown", function(event) {
  if (event.key === "Escape") {
    closeImage();
  }
});
