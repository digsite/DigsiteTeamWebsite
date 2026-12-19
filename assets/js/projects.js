// ============================================================================
// DIGSITE PROJECTS LIST
// ============================================================================
// Only projects listed here appear on pages/projects.html.
//
// How to add a project:
//   Copy one of the { ... }, blocks below and paste it into DIGSITE_PROJECTS.
//   Fields:
//     title       (required) Name shown in the left "SELECT PROJECT" list & header
//     tagline     (optional) Short one-line summary under the preview image
//     status      (optional) Short badge such as "Released" or "In Progress"
//     images      (optional) Array of image paths or { src, alt } objects
//                            (e.g. ["../assets/images/img1.jpg", "../assets/images/img2.jpg"])
//     image       (optional) Single image path shorthand (still supported)
//     imageAlt    (optional) Alt text for single image or fallback alt text
//     description  (required) String or array of strings (one paragraph per string)
//     contributors (optional) Array of contributor names (e.g. ["Ken", "GreenKnight"])
//     links        (optional) Array of { label: "...", url: "...", icon?: "..." } buttons
//     id          (optional) URL hash slug (e.g. "halo-2-e3" -> projects.html#halo-2-e3)
//
// How to remove a project:
//   Delete its { ... }, block from DIGSITE_PROJECTS.
// ============================================================================
const DIGSITE_PROJECTS = [
  {
    id: "halofest-e3-2000",
    title: "Halo CE E3 2000 Demo - Halofest 2026",
    status: "In Progress",
    images: [
      { src: "../assets/images/e3_2000_demo.png", alt: "Image showing the Halo CE E3 2000 demo." },
      { src: "../assets/images/blindwolf_e3_2000.png", alt: "Blind Wolf in the Halo CE E3 2000 demo." },
    ],
    tagline: "Restoration of the Halo CE E3 2000 demo. Fully playable.",
    description: [
      "Experience the Halo CE demo shown off at E3 2000. This map was restored to be as close as possible to the original demo and be playable in Halo: MCC.",
      "Explore the map and find all the Golden Blindwolves on the map and you may be rewarded.",
    ],
    contributors: [
      "ConnorDawn",
      "Killzone64",
      "Why"
    ],
    links: [
      {
        label: "Steam Workshop Page",
        url: "https://www.youtube.com/@DigsiteCrew",
        icon: "../assets/images/steam_icon.png",
      },
    ],
  },
  {
    id: "project-two",
    title: "Project Two",
    status: "Placeholder",
    tagline: "Short one-line summary for your second project.",
    description: "Add details about goals, restoration process, or milestones for your second project here.",
    contributors: [
      "Contributor One",
      "Contributor Two",
    ],
    links: [],
  },
  {
    id: "project-three",
    title: "Project Three",
    status: "Placeholder",
    tagline: "Short one-line summary for your third project.",
    description: "Share background, screenshots, and download or showcase links for your third project.",
    links: [],
  },
];

function getProjectSlug(project, index) {
  if (project.id && typeof project.id === "string") {
    return project.id.trim().toLowerCase();
  }
  const base = (project.title || `project-${index + 1}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || `project-${index + 1}`;
}

function normalizeProjectImages(project) {
  const list = [];
  if (Array.isArray(project.images)) {
    project.images.forEach((entry, idx) => {
      if (typeof entry === "string" && entry.trim()) {
        list.push({
          src: entry.trim(),
          alt: `${project.title || "Project"} image ${idx + 1}`,
        });
      } else if (entry && typeof entry.src === "string" && entry.src.trim()) {
        list.push({
          src: entry.src.trim(),
          alt: entry.alt || `${project.title || "Project"} image ${idx + 1}`,
        });
      }
    });
  }
  if (list.length === 0 && typeof project.image === "string" && project.image.trim()) {
    list.push({
      src: project.image.trim(),
      alt: project.imageAlt || `${project.title || "Project"} preview`,
    });
  }
  return list;
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

document.addEventListener("DOMContentLoaded", () => {
  const listEl = document.getElementById("project-select-list");
  const detailEl = document.getElementById("project-detail");

  if (!listEl || !detailEl || !Array.isArray(DIGSITE_PROJECTS) || DIGSITE_PROJECTS.length === 0) {
    return;
  }

  let selectedIndex = 0;

  // Allow deep-linking to a project via URL hash (e.g. projects.html#project-two).
  const initialHash = window.location.hash.replace(/^#/, "").toLowerCase();
  if (initialHash) {
    const matchIndex = DIGSITE_PROJECTS.findIndex(
      (project, idx) => getProjectSlug(project, idx) === initialHash
    );
    if (matchIndex !== -1) {
      selectedIndex = matchIndex;
    }
  }

  function renderDetail(project) {
    detailEl.innerHTML = "";

    const images = normalizeProjectImages(project);
    if (images.length > 0) {
      let imageIndex = 0;
      const carousel = createEl("div", "project-media-carousel");
      const mediaWrap = createEl("div", "project-detail-media");
      const img = document.createElement("img");
      mediaWrap.appendChild(img);

      let counterEl = null;
      if (images.length > 1) {
        counterEl = createEl("span", "project-media-counter");
        mediaWrap.appendChild(counterEl);
      }

      function renderImage(nextIdx) {
        imageIndex = (nextIdx + images.length) % images.length;
        const current = images[imageIndex];
        img.src = current.src;
        img.alt = current.alt;
        if (counterEl) {
          counterEl.textContent = `${imageIndex + 1} / ${images.length}`;
        }
      }

      if (images.length > 1) {
        const prevImgBtn = createEl("button", "project-media-btn", "\u2039");
        prevImgBtn.type = "button";
        prevImgBtn.setAttribute("aria-label", "Previous image");
        prevImgBtn.title = "Previous image";
        prevImgBtn.addEventListener("click", () => renderImage(imageIndex - 1));

        const nextImgBtn = createEl("button", "project-media-btn", "\u203A");
        nextImgBtn.type = "button";
        nextImgBtn.setAttribute("aria-label", "Next image");
        nextImgBtn.title = "Next image";
        nextImgBtn.addEventListener("click", () => renderImage(imageIndex + 1));

        carousel.appendChild(prevImgBtn);
        carousel.appendChild(mediaWrap);
        carousel.appendChild(nextImgBtn);
      } else {
        carousel.appendChild(mediaWrap);
      }

      renderImage(0);
      detailEl.appendChild(carousel);
    }

    if (project.tagline) {
      detailEl.appendChild(createEl("p", "project-detail-tagline", project.tagline));
    }

    const headerRow = createEl("div", "project-detail-header");
    headerRow.appendChild(createEl("h2", "project-detail-title", project.title || "Untitled Project"));
    if (project.status) {
      headerRow.appendChild(createEl("span", "project-status-badge", project.status));
    }
    detailEl.appendChild(headerRow);

    const paragraphs = Array.isArray(project.description)
      ? project.description
      : project.description
        ? [project.description]
        : [];

    if (paragraphs.length > 0) {
      const descWrap = createEl("div", "project-detail-description");
      paragraphs.forEach((text) => {
        if (text) {
          descWrap.appendChild(createEl("p", "", text));
        }
      });
      detailEl.appendChild(descWrap);
    }

    const contributors = Array.isArray(project.contributors)
      ? project.contributors.map((name) => (typeof name === "string" ? name.trim() : "")).filter(Boolean)
      : [];

    if (contributors.length > 0) {
      const contribSection = createEl("div", "project-contributors-section");
      contribSection.appendChild(createEl("h3", "project-contributors-heading", "Contributors"));
      const ul = createEl("ul", "project-detail-contributors");
      contributors.forEach((name) => {
        ul.appendChild(createEl("li", "", name));
      });
      contribSection.appendChild(ul);
      detailEl.appendChild(contribSection);
    }

    if (Array.isArray(project.links) && project.links.length > 0) {
      const linksWrap = createEl("div", "project-detail-links");
      project.links.forEach((link) => {
        if (!link || !link.url || !link.label) {
          return;
        }
        const a = createEl("a", "project-link-btn");
        a.href = link.url;
        if (/^https?:\/\//i.test(link.url)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        if (typeof link.icon === "string" && link.icon.trim()) {
          const iconImg = document.createElement("img");
          iconImg.className = "project-link-icon";
          iconImg.src = link.icon.trim();
          iconImg.alt = "";
          iconImg.setAttribute("aria-hidden", "true");
          a.appendChild(iconImg);
        }
        a.appendChild(createEl("span", "", link.label));
        linksWrap.appendChild(a);
      });
      if (linksWrap.children.length > 0) {
        detailEl.appendChild(linksWrap);
      }
    }
  }

  function selectProject(index, updateHash = false) {
    selectedIndex = (index + DIGSITE_PROJECTS.length) % DIGSITE_PROJECTS.length;
    const project = DIGSITE_PROJECTS[selectedIndex];

    const buttons = listEl.querySelectorAll(".project-option");
    buttons.forEach((btn, idx) => {
      const active = idx === selectedIndex;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-selected", String(active));
    });

    renderDetail(project);

    if (updateHash) {
      const slug = getProjectSlug(project, selectedIndex);
      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState(null, "", `#${slug}`);
      }
    }
  }

  DIGSITE_PROJECTS.forEach((project, idx) => {
    const li = document.createElement("li");
    const btn = createEl("button", "project-option", project.title || `Project ${idx + 1}`);
    btn.type = "button";
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", "false");

    btn.addEventListener("click", () => selectProject(idx, true));
    btn.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextIdx = (idx + 1) % DIGSITE_PROJECTS.length;
        selectProject(nextIdx, true);
        listEl.querySelectorAll(".project-option")[nextIdx]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        const prevIdx = (idx - 1 + DIGSITE_PROJECTS.length) % DIGSITE_PROJECTS.length;
        selectProject(prevIdx, true);
        listEl.querySelectorAll(".project-option")[prevIdx]?.focus();
      }
    });

    li.appendChild(btn);
    listEl.appendChild(li);
  });

  selectProject(selectedIndex, false);
});
