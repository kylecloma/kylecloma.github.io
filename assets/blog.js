
/* ============================================================
   AUTOMATIC BLOG TABLE OF CONTENTS
   Reads all H2 and H3 headings in the article.
   ============================================================ */

const article = document.querySelector(".blog-content");
const toc = document.getElementById("table-of-contents");

if (article && toc) {

  const headings = article.querySelectorAll("h2, h3");

  const links = [];

  headings.forEach((heading, index) => {

    // Generate an ID if one doesn't already exist
    if (!heading.id) {
      heading.id = "section-" + (index + 1);
    }

    // Create navigation link
    const link = document.createElement("a");

    link.href = "#" + heading.id;
    link.textContent = heading.textContent;

    // Indent H3 subheadings
    if (heading.tagName === "H3") {
      link.classList.add("toc-subheading");
    }

    toc.append(link);
    links.push({ heading, link });

    // Smooth scrolling
    link.addEventListener("click", function(event) {
      event.preventDefault();

      heading.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      history.replaceState(null, "", "#" + heading.id);
    });

  });

  // Highlight the section currently being read
  const observer = new IntersectionObserver(entries => {

    const visible = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) =>
        a.boundingClientRect.top - b.boundingClientRect.top
      );

    if (visible.length > 0) {

      const current = visible[0].target;

      links.forEach(item => {
        item.link.classList.toggle(
          "active",
          item.heading === current
        );
      });

    }

  }, {
    rootMargin: "-10% 0px -75% 0px",
    threshold: 0
  });

  headings.forEach(heading => observer.observe(heading));

  // Hide the sidebar if there are no headings
  if (headings.length === 0) {
    document.querySelector(".blog-toc").style.display = "none";
  }

}
