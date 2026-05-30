// MUSA Spotify Clone Controller Logic

document.addEventListener("DOMContentLoaded", () => {
  // Audio Player Core
  const audio = new Audio();
  
  // App State variables
  let isPlaying = false;
  let activeSong = null;
  let currentPlaylist = [...songsDatabase]; // active source list
  let currentPlaylistId = "all"; // 'all', 'liked', or playlist UUID
  let playQueue = [];
  let shuffleEnabled = false;
  let repeatMode = 0; // 0 = no repeat, 1 = repeat playlist, 2 = repeat track
  let volume = localStorage.getItem("musa-volume") !== null ? parseFloat(localStorage.getItem("musa-volume")) : 0.7;
  let isMuted = false;
  let preMuteVolume = 0.7;
  
  // Liked songs database
  let likedSongs = new Set(JSON.parse(localStorage.getItem("musa-liked")) || []);
  
  // Custom Playlists database
  let customPlaylists = JSON.parse(localStorage.getItem("musa-playlists")) || [];
  
  // Navigation stack history
  let pageHistory = ["home"];
  let historyIndex = 0;
  
  // UI References
  const pages = {
    home: document.getElementById("page-home"),
    search: document.getElementById("page-search"),
    playlist: document.getElementById("page-playlist"),
    library: document.getElementById("page-library")
  };
  
  const navLinks = {
    home: document.getElementById("nav-home"),
    search: document.getElementById("nav-search"),
    library: document.getElementById("nav-library")
  };
  
  // Bottom Player references
  const playerPlayBtn = document.getElementById("control-play");
  const playerPrevBtn = document.getElementById("control-prev");
  const playerNextBtn = document.getElementById("control-next");
  const playerShuffleBtn = document.getElementById("control-shuffle");
  const playerRepeatBtn = document.getElementById("control-repeat");
  const playerCover = document.getElementById("player-cover");
  const playerTitle = document.getElementById("player-title");
  const playerArtist = document.getElementById("player-artist");
  const playerLikeBtn = document.getElementById("player-like");
  const playerTimeline = document.getElementById("player-timeline");
  const playerVolume = document.getElementById("player-volume");
  const timelineProgressFill = document.getElementById("timeline-progress-fill");
  const volumeProgressFill = document.getElementById("volume-progress-fill");
  const timeCurrent = document.getElementById("time-current");
  const timeDuration = document.getElementById("time-duration");
  const muteBtn = document.getElementById("control-mute");
  
  // Sidebars & Toggles
  const visualizerSidebar = document.getElementById("visualizer-sidebar");
  const queueSidebar = document.getElementById("queue-sidebar");
  const toggleVisualizerBtn = document.getElementById("toggle-visualizer");
  const toggleQueueBtn = document.getElementById("toggle-queue");
  const visualizerCloseBtn = document.getElementById("visualizer-close-btn");
  const queueCloseBtn = document.getElementById("queue-close-btn");
  
  // Dynamic Views
  const welcomeGreeting = document.getElementById("welcome-greeting");
  const localTracksSubtitle = document.getElementById("local-tracks-subtitle");
  const quickPlayGrid = document.getElementById("quick-play-grid");
  const featuredTracksGrid = document.getElementById("featured-tracks-grid");
  const allSongsTableBody = document.getElementById("all-songs-table-body");
  
  // Search DOM
  const headerSearchContainer = document.getElementById("header-search-container");
  const searchInput = document.getElementById("search-input");
  const searchClearBtn = document.getElementById("search-clear-btn");
  const searchResultsSection = document.getElementById("search-results-section");
  const searchGenresSection = document.getElementById("search-genres-section");
  const searchSongsTableBody = document.getElementById("search-songs-table-body");
  
  // Playlist DOM
  const playlistViewTitle = document.getElementById("playlist-view-title");
  const playlistViewDescription = document.getElementById("playlist-view-description");
  const playlistViewCount = document.getElementById("playlist-view-count");
  const playlistSongsTableBody = document.getElementById("playlist-songs-table-body");
  const playlistActionPlay = document.getElementById("playlist-action-play");
  const playlistActionLike = document.getElementById("playlist-action-like");
  const playlistActionDelete = document.getElementById("playlist-action-delete");
  const sidebarPlaylistsContainer = document.getElementById("sidebar-playlists-container");
  const playlistLargeCover = document.getElementById("playlist-large-cover");
  
  // Library DOM
  const libraryPlaylistsGrid = document.getElementById("library-playlists-grid");
  
  // Modal DOM
  const playlistModal = document.getElementById("playlist-modal");
  const playlistModalOverlay = document.getElementById("playlist-modal-overlay");
  const playlistModalClose = document.getElementById("playlist-modal-close");
  const modalPlaylistsContainer = document.getElementById("modal-playlists-container");
  const modalCreatePlaylistBtn = document.getElementById("modal-create-playlist-btn");
  const createPlaylistBtn = document.getElementById("create-playlist-btn");
  
  // Fullscreen DOM
  const fullscreenPlayer = document.getElementById("fullscreen-player");
  const fsCloseBtn = document.getElementById("fs-close");
  const toggleFullscreenBtn = document.getElementById("toggle-fullscreen");
  const fsPlayBtn = document.getElementById("fs-play");
  const fsPrevBtn = document.getElementById("fs-prev");
  const fsNextBtn = document.getElementById("fs-next");
  const fsShuffleBtn = document.getElementById("fs-shuffle");
  const fsRepeatBtn = document.getElementById("fs-repeat");
  const fsCover = document.getElementById("fs-cover");
  const fsTitle = document.getElementById("fs-title");
  const fsArtist = document.getElementById("fs-artist");
  const fsTimeline = document.getElementById("fs-player-timeline");
  const fsTimelineProgressFill = document.getElementById("fs-timeline-progress-fill");
  const fsTimeCurrent = document.getElementById("fs-time-current");
  const fsTimeDuration = document.getElementById("fs-time-duration");
  const fsBg = document.getElementById("fullscreen-bg");
  
  // active row ID trackers to sync display play indicators
  let selectedSongForModal = null;
  
  // ----------------------------------------------------
  // INITIALIZATION
  // ----------------------------------------------------
  
  function init() {
    // Volume level
    audio.volume = volume;
    playerVolume.value = volume * 100;
    volumeProgressFill.style.width = `${volume * 100}%`;
    updateVolumeIcon();
    
    // Greeting based on time
    const hour = new Date().getHours();
    if (hour < 12) welcomeGreeting.textContent = "Good Morning";
    else if (hour < 18) welcomeGreeting.textContent = "Good Afternoon";
    else welcomeGreeting.textContent = "Good Evening";
    
    // Fill sidebar and dashboard data
    renderSidebarPlaylists();
    renderHomeView();
    updateLikedSongsCounts();
    
    // Bind all player bar controls
    setupPlayerControls();
    
    // Bind navigation
    setupNavigation();
    
    // Bind sidebars
    setupSidebars();
    
    // Bind search
    setupSearch();
    
    // Bind custom playlist actions
    setupPlaylistActions();
    
    // Bind modals
    setupModals();
    
    // Canvas visualizer initialization
    initVisualizerCanvas();
  }
  
  // ----------------------------------------------------
  // MUSIC PLAYER FUNCTIONALITY
  // ----------------------------------------------------
  
  function selectAndPlaySong(song, playlistSource = songsDatabase) {
    activeSong = song;
    currentPlaylist = [...playlistSource];
    
    // Update player panel
    playerCover.src = song.cover;
    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;
    
    // Extract embedded cover art
    extractEmbeddedMetadata(song);
    
    // Sidebar card synchronizing
    const sidebarSongCard = document.getElementById("sidebar-song-card");
    const sidebarCardCover = document.getElementById("sidebar-card-cover");
    const sidebarCardTitle = document.getElementById("sidebar-card-title");
    const sidebarCardArtist = document.getElementById("sidebar-card-artist");
    sidebarCardCover.src = song.cover;
    sidebarCardTitle.textContent = song.title;
    sidebarCardArtist.textContent = song.artist;
    sidebarSongCard.style.display = "flex";
    
    // Like button state
    if (likedSongs.has(song.id)) {
      playerLikeBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
      playerLikeBtn.classList.add("liked");
    } else {
      playerLikeBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
      playerLikeBtn.classList.remove("liked");
    }
    
    // Set Audio URL
    audio.src = song.url;
    audio.load();
    
    // Attempt play
    audio.play().then(() => {
      setPlayState(true);
    }).catch(err => {
      console.warn("Auto-play blocked or relative file load failed. User click required.", err);
      setPlayState(false);
    });
    
    // Sync queue displays
    renderQueueList();
    
    // Sync table highlighting
    highlightActiveRow();
    
    // Sync fullscreen panel if open
    updateFullscreenPlayerDisplay();
  }
  
  function togglePlay() {
    if (!activeSong) {
      // Pick first song in list
      if (currentPlaylist.length > 0) {
        selectAndPlaySong(currentPlaylist[0], currentPlaylist);
      }
      return;
    }
    
    if (isPlaying) {
      audio.pause();
      setPlayState(false);
    } else {
      audio.play().then(() => {
        setPlayState(true);
      }).catch(err => console.error("Play failed", err));
    }
  }
  
  function setPlayState(playing) {
    isPlaying = playing;
    const playIcon = '<i class="fa-solid fa-play"></i>';
    const pauseIcon = '<i class="fa-solid fa-pause"></i>';
    
    if (playing) {
      playerPlayBtn.innerHTML = pauseIcon;
      fsPlayBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
      document.body.classList.add("playing");
      
      // Mini visualizer on player bar
      document.getElementById("mini-visualizer-indicator").style.display = "flex";
    } else {
      playerPlayBtn.innerHTML = playIcon;
      fsPlayBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
      document.body.classList.remove("playing");
      document.getElementById("mini-visualizer-indicator").style.display = "none";
    }
    
    // Highlight play/pause icon on currently active table rows
    highlightActiveRow();
  }
  
  function playNext() {
    if (playQueue.length > 0) {
      const nextSong = playQueue.shift();
      selectAndPlaySong(nextSong, currentPlaylist);
      return;
    }
    
    if (currentPlaylist.length === 0) return;
    
    let nextIndex = 0;
    if (shuffleEnabled) {
      nextIndex = Math.floor(Math.random() * currentPlaylist.length);
    } else if (activeSong) {
      const currentIndex = currentPlaylist.findIndex(s => s.id === activeSong.id);
      if (currentIndex !== -1) {
        nextIndex = currentIndex + 1;
        if (nextIndex >= currentPlaylist.length) {
          nextIndex = repeatMode === 1 ? 0 : -1; // repeat playlist or stop
        }
      }
    }
    
    if (nextIndex !== -1 && currentPlaylist[nextIndex]) {
      selectAndPlaySong(currentPlaylist[nextIndex], currentPlaylist);
    } else {
      audio.pause();
      audio.currentTime = 0;
      setPlayState(false);
    }
  }
  
  function playPrevious() {
    if (currentPlaylist.length === 0) return;
    
    // If song is past 3 seconds, restart it
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    
    let prevIndex = 0;
    if (shuffleEnabled) {
      prevIndex = Math.floor(Math.random() * currentPlaylist.length);
    } else if (activeSong) {
      const currentIndex = currentPlaylist.findIndex(s => s.id === activeSong.id);
      if (currentIndex !== -1) {
        prevIndex = currentIndex - 1;
        if (prevIndex < 0) {
          prevIndex = repeatMode === 1 ? currentPlaylist.length - 1 : 0;
        }
      }
    }
    
    if (currentPlaylist[prevIndex]) {
      selectAndPlaySong(currentPlaylist[prevIndex], currentPlaylist);
    }
  }
  
  function toggleShuffle() {
    shuffleEnabled = !shuffleEnabled;
    playerShuffleBtn.classList.toggle("active-btn", shuffleEnabled);
    fsShuffleBtn.classList.toggle("active-btn", shuffleEnabled);
    showToast(shuffleEnabled ? "Shuffle Play ON" : "Shuffle Play OFF");
  }
  
  function toggleRepeat() {
    repeatMode = (repeatMode + 1) % 3;
    const repeatBadge = playerRepeatBtn.querySelector(".repeat-badge");
    
    if (repeatMode === 0) {
      playerRepeatBtn.classList.remove("active-btn");
      fsRepeatBtn.classList.remove("active-btn");
      repeatBadge.style.display = "none";
      showToast("Repeat OFF");
    } else if (repeatMode === 1) {
      playerRepeatBtn.classList.add("active-btn");
      fsRepeatBtn.classList.add("active-btn");
      repeatBadge.style.display = "none";
      showToast("Repeat Playlist ON");
    } else if (repeatMode === 2) {
      playerRepeatBtn.classList.add("active-btn");
      fsRepeatBtn.classList.add("active-btn");
      repeatBadge.style.display = "flex";
      showToast("Repeat Track ON");
    }
  }
  
  function toggleMute() {
    isMuted = !isMuted;
    if (isMuted) {
      preMuteVolume = audio.volume > 0 ? audio.volume : 0.7;
      audio.volume = 0;
      playerVolume.value = 0;
      volumeProgressFill.style.width = "0%";
    } else {
      audio.volume = preMuteVolume;
      playerVolume.value = preMuteVolume * 100;
      volumeProgressFill.style.width = `${preMuteVolume * 100}%`;
    }
    updateVolumeIcon();
  }
  
  function updateVolumeIcon() {
    const vol = audio.volume;
    let iconClass = "fa-volume-xmark";
    
    if (isMuted || vol === 0) {
      iconClass = "fa-volume-xmark";
    } else if (vol < 0.3) {
      iconClass = "fa-volume-off";
    } else if (vol < 0.7) {
      iconClass = "fa-volume-low";
    } else {
      iconClass = "fa-volume-high";
    }
    
    muteBtn.innerHTML = `<i class="fa-solid ${iconClass}"></i>`;
  }
  
  // Setup audio node events
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    const progress = (audio.currentTime / audio.duration) * 100;
    playerTimeline.value = progress;
    timelineProgressFill.style.width = `${progress}%`;
    
    fsTimeline.value = progress;
    fsTimelineProgressFill.style.width = `${progress}%`;
    
    timeCurrent.textContent = formatTime(audio.currentTime);
    fsTimeCurrent.textContent = formatTime(audio.currentTime);
  });
  
  audio.addEventListener("durationchange", () => {
    timeDuration.textContent = formatTime(audio.duration || 0);
    fsTimeDuration.textContent = formatTime(audio.duration || 0);
  });
  
  audio.addEventListener("ended", () => {
    if (repeatMode === 2) {
      audio.currentTime = 0;
      audio.play().then(() => setPlayState(true));
    } else {
      playNext();
    }
  });
  
  function formatTime(secs) {
    if (isNaN(secs)) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  }
  
  function setupPlayerControls() {
    playerPlayBtn.addEventListener("click", togglePlay);
    playerPrevBtn.addEventListener("click", playPrevious);
    playerNextBtn.addEventListener("click", playNext);
    playerShuffleBtn.addEventListener("click", toggleShuffle);
    playerRepeatBtn.addEventListener("click", toggleRepeat);
    
    // Timeline slider interactions
    playerTimeline.addEventListener("input", (e) => {
      const seekTime = (e.target.value / 100) * (audio.duration || 0);
      audio.currentTime = seekTime;
      timelineProgressFill.style.width = `${e.target.value}%`;
    });
    
    // Volume slider interactions
    playerVolume.addEventListener("input", (e) => {
      const vol = e.target.value / 100;
      audio.volume = vol;
      volume = vol;
      isMuted = vol === 0;
      updateVolumeIcon();
      volumeProgressFill.style.width = `${e.target.value}%`;
      localStorage.setItem("musa-volume", vol);
    });
    
    muteBtn.addEventListener("click", toggleMute);
    
    // Like button
    playerLikeBtn.addEventListener("click", () => {
      if (!activeSong) return;
      toggleLikeSong(activeSong.id);
    });
    
    // Fullscreen buttons
    toggleFullscreenBtn.addEventListener("click", () => {
      fullscreenPlayer.style.display = "flex";
      updateFullscreenPlayerDisplay();
    });
    fsCloseBtn.addEventListener("click", () => {
      fullscreenPlayer.style.display = "none";
    });
    fsPlayBtn.addEventListener("click", togglePlay);
    fsPrevBtn.addEventListener("click", playPrevious);
    fsNextBtn.addEventListener("click", playNext);
    fsShuffleBtn.addEventListener("click", toggleShuffle);
    fsRepeatBtn.addEventListener("click", toggleRepeat);
    fsTimeline.addEventListener("input", (e) => {
      const seekTime = (e.target.value / 100) * (audio.duration || 0);
      audio.currentTime = seekTime;
      fsTimelineProgressFill.style.width = `${e.target.value}%`;
    });
  }
  
  function updateFullscreenPlayerDisplay() {
    if (!activeSong) return;
    fsCover.src = activeSong.cover;
    fsTitle.textContent = activeSong.title;
    fsArtist.textContent = activeSong.artist;
    
    // Change background gradient based on seeded hash
    const hash = activeSong.title.charCodeAt(0) + (activeSong.artist.charCodeAt(0) || 0);
    const hues = [200, 260, 320, 10, 140, 50];
    const baseHue = hues[hash % hues.length];
    fsBg.style.background = `radial-gradient(circle at bottom left, hsl(${baseHue}, 50%, 15%) 0%, #000 100%)`;
  }
  
  // ----------------------------------------------------
  // PAGE NAVIGATION SYSTEM
  // ----------------------------------------------------
  
  function navigateTo(pageId, extraParam = null) {
    // Hide all pages
    Object.keys(pages).forEach(k => {
      pages[k].style.display = "none";
    });
    
    // Reset active nav style
    Object.keys(navLinks).forEach(k => {
      navLinks[k].classList.remove("active");
    });
    
    // Show request page
    pages[pageId].style.display = "block";
    
    // Update navigation active highlight
    if (navLinks[pageId]) {
      navLinks[pageId].classList.add("active");
    }
    
    // Header Search visibility toggle
    if (pageId === "search") {
      headerSearchContainer.style.display = "block";
      searchInput.focus();
    } else {
      headerSearchContainer.style.display = "none";
    }
    
    // Add page to stack
    if (pageHistory[historyIndex] !== pageId) {
      // clip forward history if we were in the middle of stack
      pageHistory = pageHistory.slice(0, historyIndex + 1);
      pageHistory.push(pageId);
      historyIndex = pageHistory.length - 1;
    }
    
    // View specific page builders
    if (pageId === "playlist" && extraParam) {
      renderPlaylistView(extraParam);
    } else if (pageId === "library") {
      renderLibraryView();
    }
    
    // Scroll view back to top
    document.getElementById("main-scroll-container").scrollTop = 0;
  }
  
  function setupNavigation() {
    navLinks.home.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("home");
    });
    
    navLinks.search.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("search");
    });
    
    navLinks.library.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("library");
    });
    
    // Header navigation arrows
    document.getElementById("arrow-prev").addEventListener("click", () => {
      if (historyIndex > 0) {
        historyIndex--;
        navigateTo(pageHistory[historyIndex]);
      }
    });
    
    document.getElementById("arrow-next").addEventListener("click", () => {
      if (historyIndex < pageHistory.length - 1) {
        historyIndex++;
        navigateTo(pageHistory[historyIndex]);
      }
    });
    
    // Quick link Liked Songs in Sidebar
    document.getElementById("playlist-liked-link").addEventListener("click", () => {
      navigateTo("playlist", "liked");
    });
  }
  
  // ----------------------------------------------------
  // VIEW RENDERING HELPERS
  // ----------------------------------------------------
  
  function renderHomeView() {
    // Render Quick Play Top 6 Grid
    quickPlayGrid.innerHTML = "";
    // Seed 6 songs from Cloudinary + popular ones
    const top6 = songsDatabase.slice(0, 6);
    top6.forEach(song => {
      // Trigger lazy ID3 tag cover art extraction for home cards
      extractEmbeddedMetadata(song);
      
      const card = document.createElement("div");
      card.className = "quick-card";
      card.innerHTML = `
        <img src="${song.cover}" alt="Cover">
        <div class="quick-card-details">
          <span class="quick-card-title">${song.title}</span>
          <button class="quick-play-btn" title="Play Now"><i class="fa-solid fa-play"></i></button>
        </div>
      `;
      
      card.addEventListener("click", (e) => {
        if (e.target.closest(".quick-play-btn")) {
          e.stopPropagation();
          selectAndPlaySong(song, songsDatabase);
        } else {
          selectAndPlaySong(song, songsDatabase);
        }
      });
      quickPlayGrid.appendChild(card);
    });
    
    // Render Cloudinary Featured Section
    featuredTracksGrid.innerHTML = "";
    const featured = songsDatabase.filter(s => s.featured);
    featured.forEach(song => {
      const card = document.createElement("div");
      card.className = "music-card";
      card.innerHTML = `
        <div class="card-img-container">
          <img src="${song.cover}" alt="Album Art">
          <button class="card-play-btn" title="Play"><i class="fa-solid fa-play"></i></button>
        </div>
        <div class="music-card-info">
          <span class="music-card-title">${song.title}</span>
          <span class="music-card-desc">by ${song.artist} &bull; ${song.album}</span>
        </div>
      `;
      card.addEventListener("click", (e) => {
        if (e.target.closest(".card-play-btn")) {
          e.stopPropagation();
          selectAndPlaySong(song, featured);
        } else {
          selectAndPlaySong(song, featured);
        }
      });
      featuredTracksGrid.appendChild(card);
    });
    
    // Render Local Songs Table List
    allSongsTableBody.innerHTML = "";
    const localSongs = songsDatabase.filter(s => !s.featured);
    localTracksSubtitle.textContent = `Library contains ${localSongs.length} local files. Click to stream.`;
    
    localSongs.forEach((song, idx) => {
      const tr = document.createElement("tr");
      tr.id = `row-${song.id}`;
      tr.className = activeSong && activeSong.id === song.id ? "active-row" : "";
      
      const isLiked = likedSongs.has(song.id);
      const rowNum = idx + 1;
      
      tr.innerHTML = `
        <td class="col-num">
          <span class="col-num-text">${rowNum}</span>
          <span class="col-num-play"><i class="fa-solid fa-play"></i></span>
        </td>
        <td class="col-title">
          <img src="${song.cover}" alt="Cover">
          <div class="col-title-details">
            <span class="col-title-main">${song.title}</span>
            <span class="col-title-artist">${song.artist}</span>
          </div>
        </td>
        <td class="col-album">${song.album}</td>
        <td class="col-date">May 30, 2026</td>
        <td class="col-duration">${song.duration}</td>
        <td class="col-action">
          <button class="row-action-btn like-row-btn ${isLiked ? "liked-active" : ""}" title="Like"><i class="${isLiked ? "fa-solid" : "fa-regular"} fa-heart"></i></button>
          <button class="row-action-btn add-to-playlist-row-btn" title="Add to playlist"><i class="fa-solid fa-plus"></i></button>
        </td>
      `;
      
      // Row Click play
      tr.addEventListener("click", (e) => {
        if (e.target.closest(".row-action-btn")) return; // ignore action clicks
        selectAndPlaySong(song, localSongs);
      });
      
      // Row actions
      tr.querySelector(".like-row-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleLikeSong(song.id);
      });
      
      tr.querySelector(".add-to-playlist-row-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        openPlaylistModal(song);
      });
      
      allSongsTableBody.appendChild(tr);
    });
  }
  
  function highlightActiveRow() {
    // Clear all tables active row
    document.querySelectorAll(".songs-table tbody tr").forEach(tr => {
      tr.classList.remove("active-row");
      const playIcon = tr.querySelector(".col-num-play i");
      if (playIcon) playIcon.className = "fa-solid fa-play";
    });
    
    if (!activeSong) return;
    
    // Highlight in all matching rows
    const rows = document.querySelectorAll(`[id="row-${activeSong.id}"]`);
    rows.forEach(tr => {
      tr.classList.add("active-row");
      const playIcon = tr.querySelector(".col-num-play i");
      if (playIcon) {
        playIcon.className = isPlaying ? "fa-solid fa-pause animate-pulse" : "fa-solid fa-play";
      }
    });
  }
  
  // ----------------------------------------------------
  // PLAYLIST ENGINE
  // ----------------------------------------------------
  
  function renderPlaylistView(playlistId) {
    currentPlaylistId = playlistId;
    playlistSongsTableBody.innerHTML = "";
    
    let plTitle = "";
    let plDesc = "";
    let plSongs = [];
    let plCoverUrl = "";
    
    if (playlistId === "liked") {
      plTitle = "Liked Songs";
      plDesc = "All your favorite tracks in one visual high-fidelity collection.";
      plSongs = songsDatabase.filter(s => likedSongs.has(s.id));
      plCoverUrl = null; // show default heart gradient
      
      playlistActionDelete.style.display = "none";
      playlistActionLike.style.display = "none";
    } else {
      const pl = customPlaylists.find(p => p.id === playlistId);
      if (!pl) {
        navigateTo("home");
        return;
      }
      plTitle = pl.name;
      plDesc = pl.description || "Custom play list created by MUSA listener.";
      plSongs = songsDatabase.filter(s => pl.songs.includes(s.id));
      
      // Grab cover from first song if available
      plCoverUrl = plSongs.length > 0 ? plSongs[0].cover : null;
      
      playlistActionDelete.style.display = "block";
      playlistActionLike.style.display = "none";
    }
    
    // Update Banner elements
    playlistViewTitle.textContent = plTitle;
    playlistViewDescription.textContent = plDesc;
    playlistViewCount.textContent = `${plSongs.length} songs`;
    
    if (plCoverUrl) {
      playlistLargeCover.innerHTML = `<img src="${plCoverUrl}" alt="Playlist Cover">`;
    } else {
      if (playlistId === "liked") {
        playlistLargeCover.innerHTML = '<div class="playlist-icon liked-gradient" style="width:100%;height:100%;font-size:5rem;"><i class="fa-solid fa-heart"></i></div>';
      } else {
        playlistLargeCover.innerHTML = '<i class="fa-solid fa-music"></i>';
      }
    }
    
    // Generate playlist banner background tint color
    const bannerBg = document.getElementById("playlist-banner-bg");
    const hash = plTitle.charCodeAt(0) + plTitle.length;
    const bannerColors = ["#450af5", "#1e3c72", "#e8115b", "#27856a", "#7d4b32", "#191414"];
    bannerBg.style.background = `linear-gradient(135deg, ${bannerColors[hash % bannerColors.length]} 0%, #121212 100%)`;
    
    // Play button hook
    playlistActionPlay.onclick = () => {
      if (plSongs.length > 0) {
        selectAndPlaySong(plSongs[0], plSongs);
      } else {
        showToast("Add some songs to play!");
      }
    };
    
    if (playlistId !== "liked") {
      playlistActionDelete.onclick = () => {
        deletePlaylist(playlistId);
      };
    }
    
    // Generate Songs rows
    if (plSongs.length === 0) {
      playlistSongsTableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 48px;">
            <i class="fa-solid fa-music" style="font-size: 2.5rem; margin-bottom: 12px; display:block;"></i>
            No songs in this playlist yet. Go to Home or Search to add some!
          </td>
        </tr>
      `;
      return;
    }
    
    plSongs.forEach((song, idx) => {
      const tr = document.createElement("tr");
      tr.id = `row-${song.id}`;
      tr.className = activeSong && activeSong.id === song.id ? "active-row" : "";
      
      const isLiked = likedSongs.has(song.id);
      const rowNum = idx + 1;
      
      tr.innerHTML = `
        <td class="col-num">
          <span class="col-num-text">${rowNum}</span>
          <span class="col-num-play"><i class="fa-solid fa-play"></i></span>
        </td>
        <td class="col-title">
          <img src="${song.cover}" alt="Cover">
          <div class="col-title-details">
            <span class="col-title-main">${song.title}</span>
            <span class="col-title-artist">${song.artist}</span>
          </div>
        </td>
        <td class="col-album">${song.album}</td>
        <td class="col-date">Just Now</td>
        <td class="col-duration">${song.duration}</td>
        <td class="col-action">
          <button class="row-action-btn pl-remove-row-btn" title="Remove from playlist"><i class="fa-regular fa-trash-can"></i></button>
        </td>
      `;
      
      tr.addEventListener("click", (e) => {
        if (e.target.closest(".row-action-btn")) return;
        selectAndPlaySong(song, plSongs);
      });
      
      tr.querySelector(".pl-remove-row-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        removeSongFromPlaylist(song.id, playlistId);
      });
      
      playlistSongsTableBody.appendChild(tr);
    });
  }
  
  function setupPlaylistActions() {
    // Pinned sidebar creation triggers
    createPlaylistBtn.onclick = () => {
      createNewPlaylist();
    };
  }
  
  function createNewPlaylist(defaultName = null) {
    const plCount = customPlaylists.length + 1;
    const name = defaultName || prompt("Enter playlist name:", `My Playlist #${plCount}`);
    if (!name) return;
    
    const newPlaylist = {
      id: `pl-${Date.now()}`,
      name: name,
      description: "A custom curated MUSA playlist.",
      songs: []
    };
    
    customPlaylists.push(newPlaylist);
    localStorage.setItem("musa-playlists", JSON.stringify(customPlaylists));
    
    renderSidebarPlaylists();
    showToast(`Created "${name}"`);
    navigateTo("playlist", newPlaylist.id);
  }
  
  function deletePlaylist(playlistId) {
    if (!confirm("Are you sure you want to delete this playlist?")) return;
    
    customPlaylists = customPlaylists.filter(p => p.id !== playlistId);
    localStorage.setItem("musa-playlists", JSON.stringify(customPlaylists));
    
    renderSidebarPlaylists();
    showToast("Playlist deleted");
    navigateTo("home");
  }
  
  function removeSongFromPlaylist(songId, playlistId) {
    if (playlistId === "liked") {
      toggleLikeSong(songId);
      return;
    }
    
    const pl = customPlaylists.find(p => p.id === playlistId);
    if (!pl) return;
    
    pl.songs = pl.songs.filter(id => id !== songId);
    localStorage.setItem("musa-playlists", JSON.stringify(customPlaylists));
    
    showToast("Removed from playlist");
    renderPlaylistView(playlistId);
  }
  
  function addSongToPlaylist(songId, playlistId) {
    const pl = customPlaylists.find(p => p.id === playlistId);
    if (!pl) return;
    
    if (pl.songs.includes(songId)) {
      showToast("Song already in playlist!");
      return;
    }
    
    pl.songs.push(songId);
    localStorage.setItem("musa-playlists", JSON.stringify(customPlaylists));
    showToast(`Added to "${pl.name}"`);
    
    // Close modal
    playlistModal.style.display = "none";
    
    // If playing this playlist, update active list
    if (currentPlaylistId === playlistId) {
      renderPlaylistView(playlistId);
    }
  }
  
  function renderSidebarPlaylists() {
    sidebarPlaylistsContainer.innerHTML = "";
    
    customPlaylists.forEach(pl => {
      const plDiv = document.createElement("div");
      plDiv.className = `playlist-item ${currentPlaylistId === pl.id ? "active-playlist" : ""}`;
      plDiv.innerHTML = `
        <div class="playlist-icon custom-playlist-icon">
          <i class="fa-solid fa-music"></i>
        </div>
        <div class="playlist-details">
          <span class="playlist-name">${pl.name}</span>
          <span class="playlist-meta">Playlist &bull; ${pl.songs.length} songs</span>
        </div>
      `;
      plDiv.addEventListener("click", () => {
        navigateTo("playlist", pl.id);
      });
      sidebarPlaylistsContainer.appendChild(plDiv);
    });
  }
  
  function toggleLikeSong(songId) {
    const isLiked = likedSongs.has(songId);
    const targetSong = songsDatabase.find(s => s.id === songId);
    
    if (isLiked) {
      likedSongs.delete(songId);
      showToast("Removed from Liked Songs");
    } else {
      likedSongs.add(songId);
      showToast("Saved to Liked Songs");
    }
    
    localStorage.setItem("musa-liked", JSON.stringify(Array.from(likedSongs)));
    
    // Synchronize displays
    updateLikedSongsCounts();
    
    // Sync active song player buttons
    if (activeSong && activeSong.id === songId) {
      if (!isLiked) {
        playerLikeBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
        playerLikeBtn.classList.add("liked");
      } else {
        playerLikeBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
        playerLikeBtn.classList.remove("liked");
      }
    }
    
    // Update active highlights and rows in Home, Search, and Playlist views
    renderHomeView();
    if (currentPlaylistId === "liked") {
      renderPlaylistView("liked");
    }
    highlightActiveRow();
  }
  
  function updateLikedSongsCounts() {
    const count = likedSongs.size;
    document.getElementById("sidebar-liked-count").textContent = count;
    document.getElementById("library-liked-count-badge").textContent = count;
  }
  
  // ----------------------------------------------------
  // SEARCH SYSTEM
  // ----------------------------------------------------
  
  function setupSearch() {
    searchInput.addEventListener("input", (e) => {
      const val = e.target.value.trim().toLowerCase();
      
      if (val.length === 0) {
        searchClearBtn.style.display = "none";
        searchResultsSection.style.display = "none";
        searchGenresSection.style.display = "block";
        return;
      }
      
      searchClearBtn.style.display = "block";
      searchResultsSection.style.display = "block";
      searchGenresSection.style.display = "none";
      
      // Perform matching
      const matches = songsDatabase.filter(song => 
        song.title.toLowerCase().includes(val) || 
        song.artist.toLowerCase().includes(val) ||
        song.album.toLowerCase().includes(val)
      );
      
      renderSearchResults(matches);
    });
    
    searchClearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchClearBtn.style.display = "none";
      searchResultsSection.style.display = "none";
      searchGenresSection.style.display = "block";
    });
    
    // Category grid card clicks
    document.querySelectorAll(".genre-card").forEach(card => {
      card.addEventListener("click", () => {
        const genre = card.querySelector("h3").textContent;
        searchInput.value = genre;
        const event = new Event('input', { bubbles: true });
        searchInput.dispatchEvent(event);
      });
    });
  }
  
  function renderSearchResults(matches) {
    searchSongsTableBody.innerHTML = "";
    
    if (matches.length === 0) {
      searchSongsTableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 48px;">
            No matches found for your search term. Try another search.
          </td>
        </tr>
      `;
      return;
    }
    
    matches.forEach((song, idx) => {
      const tr = document.createElement("tr");
      tr.id = `row-${song.id}`;
      tr.className = activeSong && activeSong.id === song.id ? "active-row" : "";
      
      const isLiked = likedSongs.has(song.id);
      const rowNum = idx + 1;
      
      tr.innerHTML = `
        <td class="col-num">
          <span class="col-num-text">${rowNum}</span>
          <span class="col-num-play"><i class="fa-solid fa-play"></i></span>
        </td>
        <td class="col-title">
          <img src="${song.cover}" alt="Cover">
          <div class="col-title-details">
            <span class="col-title-main">${song.title}</span>
            <span class="col-title-artist">${song.artist}</span>
          </div>
        </td>
        <td class="col-album">${song.album}</td>
        <td class="col-duration">${song.duration}</td>
        <td class="col-action">
          <button class="row-action-btn like-row-btn ${isLiked ? "liked-active" : ""}" title="Like"><i class="${isLiked ? "fa-solid" : "fa-regular"} fa-heart"></i></button>
          <button class="row-action-btn add-to-playlist-row-btn" title="Add to playlist"><i class="fa-solid fa-plus"></i></button>
        </td>
      `;
      
      tr.addEventListener("click", (e) => {
        if (e.target.closest(".row-action-btn")) return;
        selectAndPlaySong(song, matches);
      });
      
      tr.querySelector(".like-row-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleLikeSong(song.id);
        
        // Refresh matching rows active liked badge
        const likedBtn = tr.querySelector(".like-row-btn");
        const currentlyLiked = likedSongs.has(song.id);
        likedBtn.className = `row-action-btn like-row-btn ${currentlyLiked ? "liked-active" : ""}`;
        likedBtn.innerHTML = `<i class="${currentlyLiked ? "fa-solid" : "fa-regular"} fa-heart"></i>`;
      });
      
      tr.querySelector(".add-to-playlist-row-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        openPlaylistModal(song);
      });
      
      searchSongsTableBody.appendChild(tr);
    });
  }
  
  // ----------------------------------------------------
  // LIBRARY VIEW
  // ----------------------------------------------------
  
  function renderLibraryView() {
    libraryPlaylistsGrid.innerHTML = "";
    
    // Liked Songs card
    const likedCard = document.createElement("div");
    likedCard.className = "library-card liked-songs-card";
    likedCard.innerHTML = `
      <div class="liked-card-content">
        <div class="heart-badge"><i class="fa-solid fa-heart"></i></div>
        <div class="liked-text">
          <h3>Liked Songs</h3>
          <p><span>${likedSongs.size}</span> liked songs</p>
        </div>
      </div>
    `;
    likedCard.addEventListener("click", () => {
      navigateTo("playlist", "liked");
    });
    libraryPlaylistsGrid.appendChild(likedCard);
    
    // Custom playlist cards
    customPlaylists.forEach(pl => {
      const card = document.createElement("div");
      card.className = "library-card music-card";
      
      // Gather cover image
      let cover = "";
      const plSongs = songsDatabase.filter(s => pl.songs.includes(s.id));
      if (plSongs.length > 0) {
        cover = plSongs[0].cover;
      }
      
      card.innerHTML = `
        <div class="card-img-container">
          ${cover ? `<img src="${cover}" alt="Cover">` : `<div style="width:100%;height:100%;background:#282828;display:flex;align-items:center;justify-content:center;font-size:3rem;color:var(--text-muted);"><i class="fa-solid fa-music"></i></div>`}
          <button class="card-play-btn" title="Play"><i class="fa-solid fa-play"></i></button>
        </div>
        <div class="music-card-info">
          <span class="music-card-title">${pl.name}</span>
          <span class="music-card-desc">Curated &bull; ${pl.songs.length} songs</span>
        </div>
      `;
      
      card.addEventListener("click", (e) => {
        if (e.target.closest(".card-play-btn")) {
          e.stopPropagation();
          if (plSongs.length > 0) {
            selectAndPlaySong(plSongs[0], plSongs);
          } else {
            showToast("Add some songs to play!");
          }
        } else {
          navigateTo("playlist", pl.id);
        }
      });
      
      libraryPlaylistsGrid.appendChild(card);
    });
  }
  
  // ----------------------------------------------------
  // PLAY QUEUE AND SIDEBARS
  // ----------------------------------------------------
  
  function setupSidebars() {
    toggleVisualizerBtn.addEventListener("click", () => {
      visualizerSidebar.style.display = visualizerSidebar.style.display === "none" ? "flex" : "none";
      toggleVisualizerBtn.classList.toggle("active-btn", visualizerSidebar.style.display !== "none");
      
      // Close other sidebar
      queueSidebar.style.display = "none";
      toggleQueueBtn.classList.remove("active-btn");
    });
    
    toggleQueueBtn.addEventListener("click", () => {
      queueSidebar.style.display = queueSidebar.style.display === "none" ? "flex" : "none";
      toggleQueueBtn.classList.toggle("active-btn", queueSidebar.style.display !== "none");
      
      // Close other sidebar
      visualizerSidebar.style.display = "none";
      toggleVisualizerBtn.classList.remove("active-btn");
      
      if (queueSidebar.style.display !== "none") {
        renderQueueList();
      }
    });
    
    visualizerCloseBtn.addEventListener("click", () => {
      visualizerSidebar.style.display = "none";
      toggleVisualizerBtn.classList.remove("active-btn");
    });
    
    queueCloseBtn.addEventListener("click", () => {
      queueSidebar.style.display = "none";
      toggleQueueBtn.classList.remove("active-btn");
    });
    
    document.getElementById("queue-clear-btn").onclick = () => {
      playQueue = [];
      renderQueueList();
      showToast("Queue cleared");
    };
  }
  
  function renderQueueList() {
    const nowPlayingContainer = document.getElementById("queue-now-playing-item");
    const nextListContainer = document.getElementById("queue-next-list");
    
    nowPlayingContainer.innerHTML = "";
    nextListContainer.innerHTML = "";
    
    if (!activeSong) {
      nowPlayingContainer.innerHTML = '<span style="color:var(--text-muted);font-size:0.8rem;padding:8px;">No song playing</span>';
      return;
    }
    
    // Now playing item
    nowPlayingContainer.innerHTML = `
      <img src="${activeSong.cover}" alt="Cover">
      <div class="queue-item-info">
        <span class="queue-title">${activeSong.title}</span>
        <span class="queue-artist">${activeSong.artist}</span>
      </div>
      <span class="queue-duration">${activeSong.duration}</span>
    `;
    
    // Next in queue items
    if (playQueue.length === 0) {
      // Show remaining tracks in current playlist as up next
      const activeIdx = currentPlaylist.findIndex(s => s.id === activeSong.id);
      let upNextList = [];
      
      if (activeIdx !== -1) {
        upNextList = currentPlaylist.slice(activeIdx + 1, activeIdx + 11); // show up to next 10 songs
      }
      
      if (upNextList.length === 0) {
        nextListContainer.innerHTML = '<span style="color:var(--text-muted);font-size:0.8rem;padding:8px;">End of playlist</span>';
        return;
      }
      
      upNextList.forEach(song => {
        const item = document.createElement("div");
        item.className = "queue-item";
        item.innerHTML = `
          <img src="${song.cover}" alt="Cover">
          <div class="queue-item-info">
            <span class="queue-title">${song.title}</span>
            <span class="queue-artist">${song.artist}</span>
          </div>
          <span class="queue-duration">${song.duration}</span>
        `;
        item.addEventListener("click", () => {
          selectAndPlaySong(song, currentPlaylist);
        });
        nextListContainer.appendChild(item);
      });
    } else {
      // Show actual custom queue
      playQueue.forEach((song, index) => {
        const item = document.createElement("div");
        item.className = "queue-item";
        item.innerHTML = `
          <img src="${song.cover}" alt="Cover">
          <div class="queue-item-info">
            <span class="queue-title">${song.title}</span>
            <span class="queue-artist">${song.artist}</span>
          </div>
          <span class="queue-duration">${song.duration}</span>
          <button class="queue-item-remove" title="Remove"><i class="fa-solid fa-xmark"></i></button>
        `;
        
        item.addEventListener("click", (e) => {
          if (e.target.closest(".queue-item-remove")) return;
          // Play and remove from queue
          playQueue.splice(index, 1);
          selectAndPlaySong(song, currentPlaylist);
        });
        
        item.querySelector(".queue-item-remove").addEventListener("click", (e) => {
          e.stopPropagation();
          playQueue.splice(index, 1);
          renderQueueList();
          showToast("Removed from queue");
        });
        
        nextListContainer.appendChild(item);
      });
    }
  }
  
  // ----------------------------------------------------
  // PLAYLIST MODALS ENGINE
  // ----------------------------------------------------
  
  function setupModals() {
    playlistModalClose.addEventListener("click", () => {
      playlistModal.style.display = "none";
    });
    
    playlistModalOverlay.addEventListener("click", () => {
      playlistModal.style.display = "none";
    });
    
    modalCreatePlaylistBtn.addEventListener("click", () => {
      playlistModal.style.display = "none";
      createNewPlaylist();
    });
  }
  
  function openPlaylistModal(song) {
    selectedSongForModal = song;
    modalPlaylistsContainer.innerHTML = "";
    
    if (customPlaylists.length === 0) {
      modalPlaylistsContainer.innerHTML = '<span style="color:var(--text-muted);font-size:0.85rem;">No playlists found. Create one above!</span>';
      playlistModal.style.display = "flex";
      return;
    }
    
    customPlaylists.forEach(pl => {
      const plItem = document.createElement("div");
      plItem.className = "modal-playlist-item";
      plItem.innerHTML = `
        <span class="modal-playlist-name">${pl.name}</span>
        <span class="modal-playlist-count">${pl.songs.length} songs</span>
      `;
      plItem.addEventListener("click", () => {
        addSongToPlaylist(selectedSongForModal.id, pl.id);
      });
      modalPlaylistsContainer.appendChild(plItem);
    });
    
    playlistModal.style.display = "flex";
  }
  
  // ----------------------------------------------------
  // EQUALIZER EQUIVALENT SIMULATOR CANVAS
  // ----------------------------------------------------
  
  let canvas, ctx, animationFrameId;
  let visualizerBars = [];
  
  function initVisualizerCanvas() {
    canvas = document.getElementById("visualizer-canvas");
    ctx = canvas.getContext("2d");
    
    // Resize handler
    function resizeCanvas() {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
      
      // Initialize bars
      const numBars = 32;
      visualizerBars = [];
      for (let i = 0; i < numBars; i++) {
        visualizerBars.push({
          x: 0,
          y: 0,
          width: 0,
          height: 0,
          targetHeight: 10,
          speed: 0.15 + Math.random() * 0.1
        });
      }
    }
    
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    
    // Start drawing loop
    drawVisualizer();
  }
  
  function drawVisualizer() {
    animationFrameId = requestAnimationFrame(drawVisualizer);
    
    if (!ctx || !canvas) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const spacing = 4;
    const numBars = visualizerBars.length;
    const barWidth = (canvas.width - (spacing * (numBars - 1))) / numBars;
    
    // Simulated sound frequencies when playing
    for (let i = 0; i < numBars; i++) {
      const bar = visualizerBars[i];
      bar.width = barWidth;
      bar.x = i * (barWidth + spacing);
      
      if (isPlaying && activeSong) {
        // High, mid, low frequency divisions
        let multiplier = 1;
        if (i < 8) multiplier = 1.6; // bass
        else if (i < 24) multiplier = 1.1; // mids
        else multiplier = 0.8; // highs
        
        // Random oscillation synced with sound volume
        const soundVol = audio.volume;
        bar.targetHeight = (0.1 + Math.random() * 0.9) * (canvas.height - 20) * soundVol * multiplier;
      } else {
        // Flatline oscillation when paused
        bar.targetHeight = 4 + Math.sin((Date.now() / 200) + i) * 3;
      }
      
      // Smooth height interpolation
      bar.height += (bar.targetHeight - bar.height) * bar.speed;
      
      // Safety clamp
      if (bar.height < 2) bar.height = 2;
      if (bar.height > canvas.height) bar.height = canvas.height;
      
      // Draw bar
      const grad = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - bar.height);
      grad.addColorStop(0, '#121212');
      grad.addColorStop(0.5, '#1db954');
      grad.addColorStop(1, '#1ed760');
      
      ctx.fillStyle = grad;
      
      // Rounded bar drawing
      const x = bar.x;
      const y = canvas.height - bar.height;
      const w = bar.width;
      const h = bar.height;
      const r = w / 2; // radius
      
      ctx.beginPath();
      ctx.moveTo(x, y + r);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w, y + r);
      ctx.quadraticCurveTo(x + w, y, x + w - r, y);
      ctx.lineTo(x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r);
      ctx.closePath();
      ctx.fill();
    }
    
    // Pulse lyrics simulator details based on audio time
    if (isPlaying && activeSong) {
      updateSimulatedLyrics();
    }
  }
  
  const mockLyrics = [
    "Welcome to MUSA stream quality audio.",
    "Feel the surround bass expand...",
    "Stereo imaging perfectly balanced.",
    "Tamil hits pumping in the channels.",
    "MUSA equalizers are active.",
    "Uncompromising digital clarity.",
    "Aaluma Doluma / Adangaatha Asuran rocking!",
    "Vocal frequencies crystal clear.",
    "Enjoy the musical journey..."
  ];
  
  function updateSimulatedLyrics() {
    const lyricEl = document.getElementById("simulated-lyric");
    const interval = 6; // change line every 6 seconds
    const activeLineIndex = Math.floor(audio.currentTime / interval) % mockLyrics.length;
    
    if (lyricEl && lyricEl.textContent !== mockLyrics[activeLineIndex]) {
      lyricEl.style.opacity = 0;
      setTimeout(() => {
        lyricEl.textContent = mockLyrics[activeLineIndex];
        lyricEl.style.opacity = 1;
      }, 300);
    }
  }
  
  // ----------------------------------------------------
  // DYNAMIC FEEDBACK TOASTS
  // ----------------------------------------------------
  
  function showToast(message) {
    // Remove existing
    const oldToast = document.querySelector(".toast");
    if (oldToast) oldToast.remove();
    
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span>${message}</span>`;
    
    // Inject styling directly
    Object.assign(toast.style, {
      position: "fixed",
      bottom: "110px",
      left: "50%",
      transform: "translateX(-50%) translateY(20px)",
      backgroundColor: "#1db954",
      color: "#ffffff",
      padding: "10px 24px",
      borderRadius: "500px",
      fontWeight: "700",
      fontSize: "0.85rem",
      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
      zIndex: "1000",
      opacity: "0",
      transition: "all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
    });
    
    document.body.appendChild(toast);
    
    // Trigger transition
    setTimeout(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateX(-50%) translateY(0)";
    }, 10);
    
    // Fadeout
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(-50%) translateY(15px)";
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  // ----------------------------------------------------
  // EMBEDDED METADATA / ID3 PARSING
  // ----------------------------------------------------
  const coverArtCache = {};

  function extractEmbeddedMetadata(song) {
    if (coverArtCache[song.id]) {
      applyExtractedCover(song, coverArtCache[song.id]);
      return;
    }
    
    if (window.jsmediatags) {
      window.jsmediatags.read(song.url, {
        onSuccess: function(tag) {
          const image = tag.tags.picture;
          if (image) {
            let base64String = "";
            for (let i = 0; i < image.data.length; i++) {
              base64String += String.fromCharCode(image.data[i]);
            }
            const base64 = "data:" + image.format + ";base64," + window.btoa(base64String);
            
            coverArtCache[song.id] = base64;
            applyExtractedCover(song, base64);
          }
        },
        onError: function(error) {
          // Silent fallback to default generated cover art
        }
      });
    }
  }

  function applyExtractedCover(song, base64) {
    song.cover = base64;
    
    // Update active player elements
    if (activeSong && activeSong.id === song.id) {
      playerCover.src = base64;
      fsCover.src = base64;
      
      const visCover = document.getElementById("visualizer-track-cover");
      if (visCover) visCover.src = base64;
      
      const sidebarCover = document.getElementById("sidebar-card-cover");
      if (sidebarCover) sidebarCover.src = base64;
    }
    
    // Update matching rows in tables
    const rows = document.querySelectorAll(`[id="row-${song.id}"] .col-title img`);
    rows.forEach(img => {
      img.src = base64;
    });
    
    // Update matching quick grid cards on Home page
    const quickGridImages = document.querySelectorAll(".quick-card");
    quickGridImages.forEach(card => {
      const title = card.querySelector(".quick-card-title");
      if (title && title.textContent === song.title) {
        const img = card.querySelector("img");
        if (img) img.src = base64;
      }
    });
  }

  // Kick off initialization
  init();
});

