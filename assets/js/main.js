// ============================================================================
// BACKGROUND VIDEOS FOR THE HOME PAGE
// ============================================================================
// Only videos in this list will appear in the Home page background.
//
// How to add a video:
//   Add a new { url: "...", title: "..." } line inside BACKGROUND_VIDEOS below.
//   You can paste any standard YouTube link (watch?v=..., youtu.be/...,
//   shorts/...) or just the 11-character video ID. Make sure every line except
//   (or including) the last ends with a comma.
//
// How to remove a video:
//   Delete its { url: "...", title: "..." }, line from the list.
// ============================================================================
const BACKGROUND_VIDEOS = [
  { url: "https://www.youtube.com/watch?v=1Xsciz4uVUc", title: "Cutting Room Corps: Chaingun WIP" },
  { url: "https://www.youtube.com/watch?v=URuCpidUUjk", title: "Cutting Room Corps: 3P Weapon Animations" },
  { url: "https://www.youtube.com/watch?v=66Ck4s16gBk", title: "Cutting Room Corps: Assault Rifle GL" },
  { url: "https://www.youtube.com/watch?v=gyQD69MuBCE", title: "Cutting Room Corps: Concussion Gun Warthog Blast" },
  { url: "https://www.youtube.com/watch?v=fdD6FFu9n5g", title: "Cutting Room Corps: Concussion Gun Jump" },
];

function extractYouTubeId(input) {
  if (!input || typeof input !== "string") {
    return null;
  }
  const trimmed = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const vParam = parsed.searchParams.get("v");
    if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) {
      return vParam;
    }
    const segments = parsed.pathname.split("/").filter(Boolean);
    const candidate = segments[segments.length - 1];
    if (candidate && /^[A-Za-z0-9_-]{11}$/.test(candidate)) {
      return candidate;
    }
  } catch {
    return null;
  }
  return null;
}

function shuffleVideos(videos) {
  const copy = videos.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

document.addEventListener("DOMContentLoaded", () => {
  const bgTarget = document.getElementById("digsite-bg-video");
  const bgFallback = document.getElementById("digsite-bg-fallback");
  const bgCurtain = document.getElementById("digsite-bg-curtain");
  const prevBtn = document.getElementById("prev-video-btn");
  const nextBtn = document.getElementById("next-video-btn");
  const toggleBtn = document.getElementById("toggle-bg-btn");
  const videoLinkEl = document.getElementById("digsite-video-link");
  const counterEl = document.getElementById("video-counter");

  const validVideos = BACKGROUND_VIDEOS.map((entry) => {
    const id = extractYouTubeId(entry.url || entry.id);
    return id ? { id, title: entry.title || "Digsite Video" } : null;
  }).filter(Boolean);

  if (!bgTarget || !prevBtn || !nextBtn || validVideos.length === 0) {
    return;
  }

  // YouTube rejects embeds with Error 153 when opened over file:// because no HTTP Referer header is sent.
  const isLocalFile = window.location.protocol === "file:";

  const playlist = shuffleVideos(validVideos);
  let currentIndex = 0;
  let ytPlayer = null;
  let apiRequested = false;
  let isStopped = isLocalFile;
  let isTransitioning = false;
  let transitionTimer = null;
  let endWatchInterval = null;

  function setCurtainVisible(visible) {
    if (!bgCurtain) {
      return;
    }
    bgCurtain.classList.toggle("is-visible", visible);
  }

  function stopEndWatcher() {
    if (endWatchInterval) {
      clearInterval(endWatchInterval);
      endWatchInterval = null;
    }
  }

  function startEndWatcher() {
    stopEndWatcher();
    endWatchInterval = setInterval(() => {
      if (isStopped || isTransitioning || !ytPlayer || typeof ytPlayer.getDuration !== "function") {
        return;
      }
      const duration = ytPlayer.getDuration();
      const current = ytPlayer.getCurrentTime();
      // Begin fading the blue curtain over the final frames before YouTube's end screen appears.
      if (duration > 1.5 && duration - current <= 0.65) {
        stepVideo(1);
      }
    }, 120);
  }

  function setVideoVisible(visible) {
    const iframe = document.getElementById("digsite-bg-video");
    if (!iframe) {
      return;
    }
    if (visible) {
      iframe.classList.add("is-playing");
    } else {
      iframe.classList.remove("is-playing");
    }
  }

  function updateToggleButton() {
    document.body.classList.toggle("is-bg-stopped", isStopped);
    if (!toggleBtn) {
      return;
    }
    if (isLocalFile) {
      toggleBtn.hidden = true;
      return;
    }
    toggleBtn.hidden = false;
    toggleBtn.textContent = isStopped ? "Play" : "Stop";
    toggleBtn.setAttribute("aria-pressed", String(isStopped));
    toggleBtn.title = isStopped ? "Play background video" : "Stop background video";
  }

  function updateMetadata(index) {
    const video = playlist[index];
    const watchUrl = `https://www.youtube.com/watch?v=${video.id}`;
    const hqUrl = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
    const maxresUrl = `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`;

    if (bgFallback) {
      bgFallback.onload = () => {
        // YouTube returns a 120x90 placeholder if maxresdefault does not exist.
        if (bgFallback.naturalWidth <= 120 && bgFallback.src !== hqUrl) {
          bgFallback.src = hqUrl;
        }
      };
      bgFallback.onerror = () => {
        if (bgFallback.src !== hqUrl) {
          bgFallback.src = hqUrl;
        }
      };
      bgFallback.src = maxresUrl;
      bgFallback.alt = `${video.title} preview`;
    }
    if (videoLinkEl) {
      videoLinkEl.textContent = video.title;
      videoLinkEl.href = watchUrl;
      videoLinkEl.title = `Watch "${video.title}" on YouTube`;
    }
    if (counterEl) {
      counterEl.textContent = `${index + 1} / ${playlist.length}`;
    }
  }

  function initYouTubePlayer(videoId) {
    if (isStopped || isLocalFile || !window.YT || !window.YT.Player) {
      return;
    }

    const playerVars = {
      autoplay: 1,
      mute: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
    };

    if (window.location.origin && window.location.origin.startsWith("http")) {
      playerVars.origin = window.location.origin;
    }

    ytPlayer = new window.YT.Player("digsite-bg-video", {
      width: "100%",
      height: "100%",
      videoId,
      playerVars,
      events: {
        onReady: (event) => {
          const iframe = event.target.getIframe();
          if (iframe) {
            iframe.setAttribute("tabindex", "-1");
            iframe.setAttribute("title", "DigsiteCrew background video");
          }
          event.target.mute();
          if (event.target.getPlayerState() !== window.YT.PlayerState.PLAYING) {
            event.target.playVideo();
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING && !isStopped) {
            setVideoVisible(true);
            setCurtainVisible(false);
            startEndWatcher();
          } else if (event.data === YTState.ENDED && !isStopped && !isTransitioning) {
            stepVideo(1);
          }
        },
      },
    });
  }

  function ensurePlayerStarted() {
    if (isLocalFile || isStopped) {
      return;
    }
    if (ytPlayer && typeof ytPlayer.loadVideoById === "function") {
      ytPlayer.loadVideoById(playlist[currentIndex].id);
      return;
    }
    if (window.YT && window.YT.Player) {
      initYouTubePlayer(playlist[currentIndex].id);
      return;
    }
    if (!apiRequested) {
      apiRequested = true;
      window.onYouTubeIframeAPIReady = () => {
        initYouTubePlayer(playlist[currentIndex].id);
      };
      const apiScript = document.createElement("script");
      apiScript.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(apiScript);
    }
  }

  function stopBackgroundVideo() {
    isStopped = true;
    isTransitioning = false;
    clearTimeout(transitionTimer);
    stopEndWatcher();
    setCurtainVisible(false);
    updateToggleButton();
    setVideoVisible(false);

    // Destroy the YouTube iframe completely so low-end hardware does no background video decoding.
    if (ytPlayer && typeof ytPlayer.destroy === "function") {
      ytPlayer.destroy();
      ytPlayer = null;
    }
  }

  function startBackgroundVideo() {
    isStopped = false;
    updateToggleButton();
    ensurePlayerStarted();
  }

  function stepVideo(delta) {
    currentIndex = (currentIndex + delta + playlist.length) % playlist.length;
    updateMetadata(currentIndex);

    if (isStopped || isLocalFile || !ytPlayer || typeof ytPlayer.loadVideoById !== "function") {
      return;
    }

    isTransitioning = true;
    stopEndWatcher();
    setCurtainVisible(true);
    clearTimeout(transitionTimer);

    transitionTimer = setTimeout(() => {
      if (isStopped || !ytPlayer || typeof ytPlayer.loadVideoById !== "function") {
        isTransitioning = false;
        setCurtainVisible(false);
        return;
      }
      setVideoVisible(false);
      ytPlayer.loadVideoById(playlist[currentIndex].id);
      isTransitioning = false;
    }, 460);
  }

  prevBtn.addEventListener("click", () => stepVideo(-1));
  nextBtn.addEventListener("click", () => stepVideo(1));

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      if (isStopped) {
        startBackgroundVideo();
      } else {
        stopBackgroundVideo();
      }
    });
  }

  updateMetadata(currentIndex);
  updateToggleButton();
  ensurePlayerStarted();
});
