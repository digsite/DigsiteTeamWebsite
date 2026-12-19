# Digsite Website

Static HTML, CSS, and JavaScript website for **Digsite**.

## Folder Layout

```text
Website/
├── index.html                  # Home page (Halo 3-inspired menu + background video)
├── README.md                   # Documentation for maintaining the site
├── pages/
│   ├── projects.html           # Projects page
│   ├── socials.html            # Socials page
│   └── about.html              # About Us & Team credits
└── assets/
    ├── css/
    │   └── styles.css          # Shared styles across all pages
    ├── js/
    │   ├── main.js             # Home page background video list & controls
    │   └── projects.js         # Projects page project list & selector logic
    └── images/                 # Logos and page backgrounds
```

---

## Managing Home Page Background Videos

The Home page (`index.html`) shuffles a curated list of YouTube videos and automatically advances to the next video when the current one finishes. Visitors can also swap videos manually using the `<` and `>` buttons in the bottom-left menu bar.

### Where to Edit

Open **`assets/js/main.js`** and find the `BACKGROUND_VIDEOS` list at the very top of the file:

```js
const BACKGROUND_VIDEOS = [
  { url: "https://www.youtube.com/watch?v=YTy8acAPrMk", title: "Halo 2 Combo Animations" },
  { url: "https://www.youtube.com/watch?v=57DoNDDp3r8", title: "Digsite Reveal - VKMT Showcase 2022" },
  ...
];
```

Only videos included in `BACKGROUND_VIDEOS` will appear on the Home page.

### How to Add a Video

1. Open `assets/js/main.js`.
2. Add a new line inside `BACKGROUND_VIDEOS` with the YouTube link (`url`) and the display name (`title`) shown in the menu footer:

   ```js
   const BACKGROUND_VIDEOS = [
     { url: "https://www.youtube.com/watch?v=YTy8acAPrMk", title: "Halo 2 Combo Animations" },
     { url: "https://www.youtube.com/watch?v=NEW_VIDEO_ID", title: "My New Video Title" },
   ];
   ```

3. Save the file.

**Accepted `url` formats:**
- Standard watch link: `https://www.youtube.com/watch?v=YTy8acAPrMk` (extra query params like `&t=30s` are fine)
- Short link: `https://youtu.be/YTy8acAPrMk`
- Shorts link: `https://www.youtube.com/shorts/YTy8acAPrMk`
- Raw 11-character video ID: `YTy8acAPrMk`

> [!NOTE]
> Make sure every entry line ends with a comma `,` and any quotes inside `title` are escaped (`\"`) or avoided.

### How to Remove a Video

1. Open `assets/js/main.js`.
2. Delete the entire `{ url: "...", title: "..." },` line for the video you want to remove.
3. Save the file. (Keep at least one entry in `BACKGROUND_VIDEOS`.)

---

## Managing Projects (`pages/projects.html`)

The Projects page uses a Halo 3–style **Select Project** layout: the left column lists all projects, and the right panel shows the selected project's banner images, tagline, description, contributors, and links.

### Where to Edit

Open **`assets/js/projects.js`** and find the `DIGSITE_PROJECTS` array at the top of the file. Every project object in `DIGSITE_PROJECTS` automatically appears in the **Select Project** list.

### Supported Project Fields

| Field | Required | Description |
| --- | --- | --- |
| `title` | Yes | Project name shown in the left list and right header. |
| `description` | Yes | A single string or an array of strings (one paragraph per string). |
| `tagline` | No | Short one-line summary shown right beneath the preview banner. |
| `status` | No | Short badge next to the title (for example, `"Released"` or `"In Progress"`). |
| `images` | No | Array of image paths (`"../assets/images/..."`) or `{ src: "...", alt: "..." }` objects. When multiple images are provided, left/right arrows appear automatically. |
| `image` | No | Single image path shorthand (relative from `pages/projects.html`, for example `"../assets/images/my_project.jpg"`). |
| `imageAlt` | No | Alt text when using single `image`. |
| `contributors` | No | Array of contributor names displayed under a **Contributors** heading. |
| `links` | No | Array of `{ label: "...", url: "...", icon?: "..." }` buttons displayed at the bottom of the panel (`icon` is an optional image path). |
| `id` | No | Custom URL hash slug (for example, `"halo-2-e3"` makes `pages/projects.html#halo-2-e3` open directly to that project). |

### How to Add a Project

1. *(Optional)* Place any preview image inside `assets/images/` (for example, `assets/images/my_project.jpg`).
2. Open `assets/js/projects.js` and add a new object to `DIGSITE_PROJECTS`:

   ```js
   {
     id: "my-new-project",
     title: "My New Project",
     status: "In Progress",
     images: [
       { src: "../assets/images/my_project_1.jpg", alt: "Main view from My New Project" },
       { src: "../assets/images/my_project_2.jpg", alt: "Gameplay view from My New Project" },
     ],
     tagline: "A short one-line hook for the project.",
     description: [
       "First paragraph explaining what this project restores or builds.",
       "Second paragraph with extra details or instructions.",
     ],
     contributors: [
       "Contributor One",
       "Contributor Two",
     ],
     links: [
       { label: "Steam Workshop", url: "https://steamcommunity.com", icon: "../assets/images/steam_icon.png" },
       { label: "Showcase Video", url: "https://www.youtube.com/@DigsiteCrew" },
     ],
   },
   ```

3. Save the file. (Minimal projects only need `title` and `description`—any omitted optional fields are skipped automatically.)

### How to Reorder or Remove a Project

- **Reorder:** Move the `{ ... },` block up or down inside `DIGSITE_PROJECTS` (the first entry is selected by default when the page loads).
- **Remove:** Delete its `{ ... },` block from `DIGSITE_PROJECTS` and save.

---

## Previewing Locally

YouTube blocks embedded playback (`Error 153`) when `index.html` is opened directly from disk using `file://`. To test the live background video locally, start a simple HTTP server inside the `Website` folder:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser. (If opened via `file://`, the page automatically falls back to showing the video's thumbnail behind the blue overlay.)
