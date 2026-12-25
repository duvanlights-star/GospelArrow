(() => {
  "use strict";
  const data = window.TALENTRISE_DATA;
  const KEY = "talentrise.community.v2";
  const LEGACY_KEY = "talentrise.local-studio.v1";
  const main = document.getElementById("main");
  const dialog = document.getElementById("main-dialog");
  const dialogContent = document.getElementById("dialog-content");
  const icons = {
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    message: '<path d="M21 4H3v13h5v4l5-4h8Z"/><path d="M7 9h10M7 13h6"/>',
    play: '<path d="m9 5 11 7-11 7Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    people: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m2-16a3 3 0 0 1 0 6m2 4a5 5 0 0 1 2 4v2"/>',
    music: '<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',
    art: '<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 1.5 1.5 0 0 1 1-2.8h3a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z"/><path d="M7 10h.01M10 7h.01M15 7h.01M17 10h.01"/>',
    dance: '<circle cx="14" cy="4" r="2"/><path d="m4 8 6 2 5-2 5 2m-10 0 2 6-5 5m5-5 6 5"/>',
    film: '<rect x="3" y="6" width="18" height="15" rx="2"/><path d="m3 6 18-4M7 5l2 3m4-5 2 3m-5 7 5 3-5 3Z"/>',
    spark: '<path d="m12 3 2.7 6.3L21 12l-6.3 2.7L12 21l-2.7-6.3L3 12l6.3-2.7Z"/>',
    external: '<path d="M14 3h7v7m0-7L10 14m-1-9H3v16h16v-6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'
  };
  const icon = (name) => '<svg class="' + (name === "heart" ? "heart" : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[name] || icons.spark) + '</svg>';
  const e = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const txt = (value, max = 500) => typeof value === "string" ? value.slice(0, max) : "";
  const record = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const items = (value) => Array.isArray(value) ? value : [];
  const validId = (value) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
  const uid = () => "local-" + (globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2));
  const initials = (name) => String(name || "You").trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0] || "").join("").toUpperCase();
  const stamp = (value) => Number.isFinite(Number(value)) && Number(value) > 0 && Number(value) <= Date.now() + 86400000 ? Number(value) : Date.now();
  const oldCategories = { "Visual arts": "Art", "Performance": "Dance", "Photography": "Film", "Craft & design": "Making", "Culinary": "Cooking" };
  const category = (value) => data.categories.includes(value) ? value : (Object.hasOwn(oldCategories, value) ? oldCategories[value] : "Other");
  const categoryIcon = (value) => ({ Music: "music", Art: "art", Dance: "dance", Film: "film" }[value] || "spark");
  const categoryTone = (value) => ({ Music: "peach", Art: "lilac", Dance: "pink", Film: "blue" }[value] || "sage");
  const emptyState = () => ({ version: 2, profile: { name: "", talent: "Other", bio: "", channel: "" }, posts: [], encouraged: [], follows: [], comments: [] });
  let legacyRaw = null;
  let storageNotice = "";
  let storageBroken = false;

  function youtube(value) {
    try {
      const input = String(value || "").trim();
      if (!input || input.length > 2048) return null;
      const url = new URL(/^https?:\/\//i.test(input) ? input : "https://" + input);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port) return null;
      const host = url.hostname.toLowerCase();
      const parts = url.pathname.split("/").filter(Boolean);
      let id = "";
      if (host === "youtu.be" && parts.length === 1) id = parts[0];
      else if (["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) {
        if (url.pathname === "/watch") id = url.searchParams.get("v") || "";
        else if (["shorts", "embed", "live"].includes(parts[0]) && parts.length === 2) id = parts[1];
      } else if (host === "www.youtube-nocookie.com" && parts[0] === "embed" && parts.length === 2) id = parts[1];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? { id, url: "https://www.youtube.com/watch?v=" + id } : null;
    } catch { return null; }
  }

  function channelUrl(value) {
    if (!value) return "";
    try {
      const input = String(value).trim();
      const url = new URL(/^https?:\/\//i.test(input) ? input : "https://" + input);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port) return "";
      if (!["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname.toLowerCase())) return "";
      if (!/^\/(?:@[^/?#]+|(?:channel|c|user)\/[^/?#]+)\/?$/.test(url.pathname)) return "";
      return "https://www.youtube.com" + url.pathname;
    } catch { return ""; }
  }

  function normalize(raw) {
    if (!raw || raw.version !== 2) throw new Error("Unrecognized saved community data.");
    const result = emptyState();
    const profile = record(raw.profile);
    result.profile = { name: txt(profile.name, 70), talent: category(profile.talent), bio: txt(profile.bio, 300), channel: channelUrl(profile.channel) };
    const seen = new Set();
    result.posts = items(raw.posts).filter((post) => {
      if (!post || !validId(post.id) || !post.id.startsWith("local-") || seen.has(post.id) || !/^[a-zA-Z0-9_-]{11}$/.test(post.videoId)) return false;
      seen.add(post.id); return true;
    }).slice(0, 50).map((post) => ({ id: post.id, videoId: post.videoId, title: txt(post.title, 100), caption: txt(post.caption, 600), category: category(post.category), createdAt: stamp(post.createdAt), status: post.status === "draft" ? "draft" : "posted", creator: "you" }));
    result.encouraged = [...new Set(items(raw.encouraged).filter(validId))].slice(0, 200);
    result.follows = [...new Set(items(raw.follows).filter((id) => data.creators.some((creator) => creator.id === id)))];
    const seenComments = new Set();
    result.comments = items(raw.comments).filter((comment) => {
      if (!comment || !validId(comment.id) || !validId(comment.postId) || seenComments.has(comment.id)) return false;
      seenComments.add(comment.id); return true;
    }).slice(0, 200).map((comment) => ({ id: comment.id, postId: comment.postId, name: txt(comment.name, 70) || "You", body: txt(comment.body, 500), createdAt: stamp(comment.createdAt) }));
    return result;
  }

  function migrateLegacy() {
    const result = emptyState();
    if (!legacyRaw) return result;
    try {
      const old = JSON.parse(legacyRaw);
      if (old?.version !== 1) return result;
      const profile = record(old.profile);
      result.profile = { name: txt(profile.name, 70), talent: category(profile.discipline), bio: txt(profile.bio, 300), channel: channelUrl(profile.website) };
      result.posts = items(old.posts).filter((post) => post && validId(post.id) && post.id.startsWith("local-") && youtube(post.url)).slice(0, 50).map((post) => ({
        id: post.id, creator: "you", videoId: youtube(post.url).id, title: txt(post.title, 100),
        caption: txt(post.description || post.summary, 600), category: category(post.category),
        status: post.status === "draft" ? "draft" : "posted", createdAt: stamp(post.createdAt)
      }));
      return normalize(result);
    } catch { return result; }
  }

  function load() {
    try {
      legacyRaw = localStorage.getItem(LEGACY_KEY);
      const raw = localStorage.getItem(KEY);
      return raw ? normalize(JSON.parse(raw)) : migrateLegacy();
    } catch {
      storageBroken = true;
      storageNotice = "Saved data could not be read, or browser storage is blocked. Existing data has not been overwritten. Download a backup before changing anything.";
      return emptyState();
    }
  }

  let state = load();
  let currentView = "community";
  let selectedCategory = "All";
  let feedFilter = "everyone";
  let peopleFilter = "everyone";
  let search = "";
  let peopleSearch = "";
  let lastFocused = null;
  let dirty = false;
  let toastTimer;

  function commit(change) {
    if (storageBroken) throw new Error("Browser storage could not be read. Download your backup and check your browser storage settings before saving.");
    const raw = localStorage.getItem(KEY);
    const next = raw ? normalize(JSON.parse(raw)) : JSON.parse(JSON.stringify(state));
    change(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); }
    catch { throw new Error("Your browser could not save this. Your form is still here—copy your text or download a backup, then free some browser storage."); }
    state = next;
  }

  function notify(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 6500);
  }

  const avatar = (name, tone = "peach", large = false) => '<span class="avatar tone-' + e(tone) + (large ? ' avatar-large' : '') + '" aria-hidden="true">' + e(initials(name)) + '</span>';
  const allPosts = () => [...state.posts.filter((post) => post.status === "posted"), ...data.posts];
  const findPost = (id) => state.posts.find((post) => post.id === id) || data.posts.find((post) => post.id === id);
  const creatorFor = (id) => id === "you" ? { id: "you", name: state.profile.name || "You", talent: state.profile.talent, bio: state.profile.bio || "Making room for a little more creativity.", tone: "peach", channel: state.profile.channel } : data.creators.find((creator) => creator.id === id);
  const dateLabel = (value) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(stamp(value)));
  const cheerCount = (post) => (post.cheers || 0) + Number(state.encouraged.includes(post.id));
  const commentsFor = (post) => [...(post.comments || []).map((comment) => ({ ...comment, sample: true })), ...state.comments.filter((comment) => comment.postId === post.id).map((comment) => ({ ...comment, local: true }))];
  const localNote = '<p class="form-footnote">Saved only in this browser for now. It is not published or sent to other people.</p>';

  function warning() { return storageNotice ? '<div class="storage-warning" role="alert">' + e(storageNotice) + ' <button class="text-button" data-action="export">Download backup</button></div>' : ""; }

  function followButton(id, small = true) {
    const following = state.follows.includes(id);
    return '<button class="button ' + (following ? 'button-soft' : '') + (small ? ' button-small' : '') + '" data-action="follow" data-id="' + e(id) + '" aria-pressed="' + following + '" aria-label="' + e((following ? "Unfollow " : "Follow ") + creatorFor(id).name) + '">' + (following ? icon("check") + " Following" : "Follow") + '</button>';
  }

  function creatorButton(creator, sample) {
    return '<button class="creator-link" data-action="creator" data-id="' + e(creator.id) + '">' + avatar(creator.name, creator.tone) + '<span><strong>' + e(creator.name) + '</strong><small>' + (sample ? 'Example creator · ' : '') + e(creator.talent) + '</small></span></button>';
  }

  function cover(post) {
    const sample = post.creator !== "you";
    const art = '<span class="cover-art">' + icon(categoryIcon(post.category)) + '<span class="cover-title">' + e(post.cover || post.title) + '</span></span>';
    return '<button class="video-cover tone-' + e(post.tone || categoryTone(post.category)) + '" data-action="watch" data-id="' + e(post.id) + '" aria-label="' + e((sample ? "Open example: " : "Watch: ") + post.title) + '">' + art +
      (!sample ? '<img src="https://i.ytimg.com/vi/' + e(post.videoId) + '/hqdefault.jpg" alt="" loading="lazy" data-video-thumbnail>' : '') +
      '<span class="play-badge">' + icon(sample ? "spark" : "play") + (sample ? 'Example post' : 'Watch video') + '</span></button>';
  }

  function commentMarkup(comment) {
    return '<div class="comment"><div class="comment-meta"><strong>' + e(comment.name) + '</strong>' + (comment.sample ? '<span class="tag tag-sample">Sample</span>' : '<button class="text-button" data-action="remove-comment" data-id="' + e(comment.id) + '" aria-label="Remove your comment">Remove</button>') + '</div><p>' + e(comment.body) + '</p></div>';
  }

  function postCard(post) {
    const sample = post.creator !== "you";
    const creator = creatorFor(post.creator);
    const encouraged = state.encouraged.includes(post.id);
    const comments = commentsFor(post);
    return '<article class="post-card" data-post="' + e(post.id) + '"><div class="post-top">' + creatorButton(creator, sample) +
      '<span class="tag' + (sample ? ' tag-sample' : '') + '">' + (sample ? 'Sample' : post.status === "draft" ? 'Draft' : dateLabel(post.createdAt)) + '</span></div>' +
      '<div class="post-content">' + cover(post) + '<div class="post-copy"><div class="post-kind">' + e(post.category) + (sample ? '' : ' · YouTube') + '</div><h3>' + e(post.title) + '</h3><p>' + e(post.caption) + '</p></div></div>' +
      '<div class="post-actions"><button class="action-button" data-action="encourage" data-id="' + e(post.id) + '" aria-pressed="' + encouraged + '">' + icon("heart") + '<span data-cheer-label>' + (encouraged ? 'Encouraged' : 'Encourage') + '</span></button>' +
      '<button class="action-button" data-action="comments" data-id="' + e(post.id) + '" aria-expanded="false" aria-controls="comments-' + e(post.id) + '">' + icon("message") + '<span data-comment-count>' + comments.length + (comments.length === 1 ? ' kind word' : ' kind words') + '</span></button>' +
      (!sample ? '<button class="action-button" data-action="edit" data-id="' + e(post.id) + '">Edit</button>' : '') +
      '<span class="cheer-count" data-cheer-count>' + cheerCount(post) + ' cheers</span></div>' +
      '<section class="comments-panel" id="comments-' + e(post.id) + '" aria-label="Encouragement for ' + e(post.title) + '" hidden><div class="comments-list">' + (comments.length ? comments.map(commentMarkup).join("") : '<p class="form-footnote">Be the first to leave a little encouragement.</p>') + '</div>' +
      '<form class="comment-form" data-form="comment" data-id="' + e(post.id) + '"><label class="form-footnote" for="comment-name-' + e(post.id) + '">Your display name</label><input id="comment-name-' + e(post.id) + '" name="name" required maxlength="70" value="' + e(state.profile.name) + '" placeholder="The name you want to use" autocomplete="nickname">' +
      '<label class="form-footnote" for="comment-body-' + e(post.id) + '">A few kind words</label><textarea id="comment-body-' + e(post.id) + '" name="body" required maxlength="500" placeholder="What did you enjoy? A little encouragement can mean a lot."></textarea><p class="form-error" role="alert" hidden></p><div class="comment-bottom"><small>Saved in your local preview only.</small><button class="button button-primary button-small" type="submit">Leave encouragement</button></div></form></section></article>';
  }

  function empty(title, description, action, label, symbol = "spark") {
    return '<div class="empty-state">' + icon(symbol) + '<h2>' + e(title) + '</h2><p>' + e(description) + '</p>' +
      (action ? '<button class="button button-primary" data-action="' + e(action) + '">' + e(label) + '</button>' : '') + '</div>';
  }

  function renderFeedResults() {
    let posts = allPosts().filter((post) => (selectedCategory === "All" || post.category === selectedCategory) && (feedFilter !== "following" || state.follows.includes(post.creator)));
    const query = search.trim().toLowerCase();
    if (query) posts = posts.filter((post) => [post.title, post.caption, post.category, creatorFor(post.creator).name].join(" ").toLowerCase().includes(query));
    document.getElementById("feed-count").textContent = posts.length + (posts.length === 1 ? " share" : " shares");
    document.getElementById("feed-posts").innerHTML = posts.length ? posts.map(postCard).join("") :
      empty(feedFilter === "following" ? "Find your people." : "There is room for your talent here.", feedFilter === "following" ? "Follow a creator to collect their shares here. Sample follows stay in this browser." : "Try another search or be the first to share a video in this talent.", feedFilter === "following" ? "people" : "share", feedFilter === "following" ? "Meet creators" : "Share your video", "people");
  }

  function community() {
    main.innerHTML = warning() +
      '<section class="hero"><div><span class="eyebrow">Every talent. Every stage. Everyone welcome.</span><h1>Keep creating.<br><em>We are cheering you on.</em></h1><p>Share a video. Meet someone who gets it. Give each other a little encouragement.</p></div><div class="hero-note"><div class="avatar-stack">' + data.creators.slice(0, 3).map((creator) => avatar(creator.name, creator.tone)).join("") + '</div>A first attempt belongs here,<br>just as much as a finished piece.</div></section>' +
      '<div class="community-layout"><section class="feed-column" aria-label="Community feed"><div class="composer">' + avatar(state.profile.name) +
      '<button class="composer-prompt" data-action="share"><strong>What have you been creating?</strong><small>Drop a YouTube link. Let us cheer you on.</small></button><button class="button button-primary button-small" data-action="share">' + icon("plus") + ' Share</button></div>' +
      '<div class="feed-tools"><h2>Latest shares</h2><label class="search-box">' + icon("search") + '<input id="feed-search" type="search" aria-label="Search community videos and creators" placeholder="Find a video or creator" maxlength="100" value="' + e(search) + '"></label></div>' +
      '<div class="filter-row" aria-label="Filter by talent">' + ["All", ...data.categories].map((name) => '<button class="chip" data-action="category" data-value="' + e(name) + '" aria-pressed="' + (selectedCategory === name) + '">' + e(name === "All" ? "All talents" : name) + '</button>').join("") + '</div>' +
      '<div class="filter-meta"><span id="feed-count" aria-live="polite"></span><div class="small-toggle" aria-label="Feed selection"><button data-action="feed-filter" data-value="everyone" aria-pressed="' + (feedFilter === "everyone") + '">Everyone</button><button data-action="feed-filter" data-value="following" aria-pressed="' + (feedFilter === "following") + '">Following</button></div></div><div class="post-list" id="feed-posts"></div></section>' +
      '<aside class="sidebar" aria-label="Community introductions"><section class="side-card"><h2>A few friendly faces</h2><p>Different talents. The same love of creating.</p><div class="mini-people">' + data.creators.slice(0, 3).map((creator) => '<div class="mini-person">' + creatorButton(creator, true) + followButton(creator.id) + '</div>').join("") + '</div><a class="side-link" href="#people">Meet the community →</a></section>' +
      '<section class="side-card kind-card">' + icon("heart") + '<h2>A kinder corner of the internet.</h2><p>You do not have to be an expert to belong.</p><ul class="kind-list"><li>' + icon("check") + 'Share your own work.</li><li>' + icon("check") + 'Notice what someone does well.</li><li>' + icon("check") + 'Ask before offering advice.</li></ul></section></aside></div>';
    renderFeedResults();
  }

  function personCard(creator) {
    const own = creator.id === "you";
    return '<article class="person-card">' + avatar(creator.name, creator.tone, true) + '<span class="post-kind">' + e(creator.talent) + '</span><h2>' + e(creator.name) + '</h2><p>' + e(creator.bio) + '</p><div class="person-actions">' +
      (own ? '<a class="button button-small" href="#me">My profile</a>' : followButton(creator.id) + '<button class="text-button" data-action="creator" data-id="' + e(creator.id) + '">Say hello →</button>') +
      '</div><span class="tag' + (own ? '' : ' tag-sample') + '">' + (own ? 'Your local profile' : 'Fictional sample creator') + '</span></article>';
  }

  function renderPeopleResults() {
    const creators = [...(state.profile.name ? [creatorFor("you")] : []), ...data.creators].filter((creator) => (peopleFilter !== "following" || state.follows.includes(creator.id)) && [creator.name, creator.talent, creator.bio].join(" ").toLowerCase().includes(peopleSearch.trim().toLowerCase()));
    document.getElementById("people-results").innerHTML = creators.length ? creators.map(personCard).join("") :
      empty("Your people are out there.", "Try another search or choose Everyone to meet the sample creators.", null, null, "people");
  }

  function people() {
    main.innerHTML = warning() + '<section class="view-heading"><div><span class="eyebrow">Find a little creative company</span><h1>Good people. Different talents.</h1><p>Find someone to cheer on. The best connections often start with a few kind words.</p></div><button class="button" data-action="profile">Introduce yourself</button></section>' +
      '<div class="people-tools"><div class="small-toggle" aria-label="Creator selection"><button data-action="people-filter" data-value="everyone" aria-pressed="' + (peopleFilter === "everyone") + '">Everyone</button><button data-action="people-filter" data-value="following" aria-pressed="' + (peopleFilter === "following") + '">Following</button></div><label class="search-box">' + icon("search") + '<input id="people-search" type="search" maxlength="100" aria-label="Search creators" placeholder="Name or talent" value="' + e(peopleSearch) + '"></label></div><section class="people-grid" id="people-results" aria-label="Creators"></section>';
    renderPeopleResults();
  }

  function me() {
    const creator = creatorFor("you");
    main.innerHTML = warning() + '<section class="profile-card">' + avatar(creator.name, creator.tone, true) + '<div class="profile-copy"><span class="eyebrow">Your little corner</span><h1>' + e(state.profile.name || "Make yourself at home.") + '</h1><p>' + e(state.profile.bio || "Just your name, what you love to create, and a little about you. Nothing complicated.") + '</p><span class="tag">' + e(state.profile.name ? state.profile.talent : "Every talent welcome") + '</span>' +
      (state.profile.channel ? '<p><a class="text-button" href="' + e(state.profile.channel) + '" target="_blank" rel="noopener noreferrer">My YouTube channel ' + icon("external") + '</a></p>' : '') + '</div><button class="button" data-action="profile">' + (state.profile.name ? "Edit profile" : "Add your name") + '</button></section>' +
      '<div class="profile-tools"><h2>My videos</h2><div><button class="text-button" data-action="export">' + icon("download") + ' Download my data</button><button class="button button-primary button-small" data-action="share">' + icon("plus") + ' Share a video</button></div></div>' +
      '<div class="post-list">' + (state.posts.length ? state.posts.map(postCard).join("") : empty("Your first share does not have to be perfect.", "Add a YouTube video of something you love doing. A practice take is just as welcome as a polished piece.", "share", "Share your first video")) + '</div>' +
      '<div class="backup-note"><p>Your profile and videos are saved in this browser, not online. ' + (legacyRaw ? "Your earlier studio work is still kept untouched and included in your download. Older non-video entries are not shown in this simpler feed. " : "") + 'Clearing browser data removes local work.</p><button class="text-button" data-action="export">Keep a backup ' + icon("download") + '</button></div>';
  }

  function render(focus = false) {
    const route = location.hash.slice(1);
    currentView = ["community", "people", "me"].includes(route) ? route : "community";
    if (dialog.open) dialog.close();
    document.querySelectorAll("[data-nav]").forEach((link) => { if (link.dataset.nav === currentView) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current"); });
    document.title = "Gospel Arrow · Talent Rise — " + ({ community: "Community", people: "People", me: "My profile" }[currentView]);
    ({ community, people, me }[currentView])();
    if (focus) { main.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "auto" }); }
  }

  function modal(title, subtitle, body, wide = false) {
    if (!dialog.open) lastFocused = document.activeElement;
    dirty = false;
    dialog.classList.toggle("dialog-video", wide);
    dialogContent.innerHTML = '<div class="modal-head"><div><h2 id="dialog-title">' + e(title) + '</h2>' + (subtitle ? '<p>' + e(subtitle) + '</p>' : '') + '</div><button class="icon-button" data-action="close" aria-label="Close dialog">' + icon("close") + '</button></div><div class="modal-body">' + body + '</div>';
    if (!dialog.open) dialog.showModal();
    const field = dialogContent.querySelector("input, textarea");
    if (field) field.focus();
  }

  function closeModal(force = false) {
    if (!force && dirty && !window.confirm("Discard the changes in this form?")) return;
    dirty = false;
    dialog.close();
  }

  function options(selected) { return data.categories.map((name) => '<option value="' + e(name) + '"' + (selected === name ? ' selected' : '') + '>' + e(name) + '</option>').join(""); }

  function share(id = "") {
    const existing = state.posts.find((post) => post.id === id);
    if (!existing && state.posts.length >= 50) { notify("This local preview holds up to 50 videos. Download a backup or remove an older share first."); return; }
    const post = existing || { title: "", caption: "", category: state.profile.talent, videoId: "" };
    modal(existing ? "A little edit to your share." : "Share something you love creating.", "A first try, a work in progress, or your proudest piece. All welcome.", '<form data-form="share" data-id="' + e(existing?.id || "") + '"><div class="form-row"><div class="form-field"><label for="share-name">Your display name</label><input id="share-name" name="name" required maxlength="70" autocomplete="nickname" value="' + e(state.profile.name) + '" placeholder="What should we call you?"></div><div class="form-field"><label for="share-category">Your talent</label><select id="share-category" name="category">' + options(post.category) + '</select></div></div>' +
      '<div class="form-field"><label for="share-url">YouTube video link</label><input id="share-url" name="url" required inputmode="url" maxlength="2048" value="' + e(post.videoId ? "https://www.youtube.com/watch?v=" + post.videoId : "") + '" placeholder="https://youtu.be/…" aria-describedby="url-help"><small id="url-help">A regular YouTube link or Short works. Please only share work you own or have permission to post.</small></div>' +
      '<div class="form-field"><label for="share-title">Give it a short title</label><input id="share-title" name="title" required maxlength="100" value="' + e(post.title) + '" placeholder="My first acoustic cover"></div>' +
      '<div class="form-field"><label for="share-caption">A little about it <span>optional</span></label><textarea id="share-caption" name="caption" maxlength="600" placeholder="What did you enjoy creating? Anything you would like people to notice?">' + e(post.caption) + '</textarea></div><p class="form-error" role="alert" hidden></p>' + localNote +
      '<div class="modal-actions">' + (existing ? '<button class="text-button" type="button" data-action="remove-post" data-id="' + e(existing.id) + '">Remove video</button>' : '') + '<button class="button" type="button" data-action="close">Cancel</button><button class="button button-primary" type="submit">' + (existing ? existing.status === "draft" ? "Add to local feed" : "Save changes" : "Add to local feed") + '</button></div></form>');
  }

  function profile() {
    modal("A simple hello.", "Tell people a little about the person behind the talent.", '<form data-form="profile"><div class="form-row"><div class="form-field"><label for="profile-name">Display name</label><input id="profile-name" name="name" required maxlength="70" autocomplete="nickname" value="' + e(state.profile.name) + '" placeholder="Your name"></div><div class="form-field"><label for="profile-talent">What do you love doing?</label><select id="profile-talent" name="talent">' + options(state.profile.talent) + '</select></div></div>' +
      '<div class="form-field"><label for="profile-bio">A little about you <span>optional</span></label><textarea id="profile-bio" name="bio" maxlength="300" placeholder="I sing a little, play a little guitar, and love meeting other creative people.">' + e(state.profile.bio) + '</textarea></div>' +
      '<div class="form-field"><label for="profile-channel">YouTube channel <span>optional</span></label><input id="profile-channel" name="channel" inputmode="url" maxlength="2048" value="' + e(state.profile.channel) + '" placeholder="https://www.youtube.com/@yourchannel"></div><p class="form-error" role="alert" hidden></p>' + localNote +
      '<div class="modal-actions"><button class="button" type="button" data-action="close">Cancel</button><button class="button button-primary" type="submit">Save profile</button></div></form>');
  }

  function watch(id) {
    const post = findPost(id);
    if (!post) return;
    const own = post.creator === "you";
    const creator = creatorFor(post.creator);
    if (!own) {
      modal("This is an example share.", "Fictional creator · " + creator.name, '<div class="sample-cover tone-' + e(post.tone) + '"><div class="cover-art">' + icon(categoryIcon(post.category)) + '<span class="cover-title">' + e(post.cover) + '</span></div></div><div class="viewer-info"><h3>' + e(post.title) + '</h3><p>' + e(post.caption) + '</p></div><p class="form-footnote">There is no real video behind this sample. Add your own YouTube link to watch it here.</p><div class="modal-actions"><button class="button button-primary" data-action="share">Share your own video</button></div>');
      return;
    }
    // Trusted, canonical video IDs only. The third-party player loads on this click.
    modal(post.title, creator.name + " · " + post.category, '<iframe class="video-frame" src="https://www.youtube-nocookie.com/embed/' + e(post.videoId) + '?playsinline=1" title="' + e(post.title) + '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="viewer-info"><p>' + e(post.caption) + '</p></div><div class="viewer-links"><a class="text-button" href="https://www.youtube.com/watch?v=' + e(post.videoId) + '" target="_blank" rel="noopener noreferrer">Watch on YouTube ' + icon("external") + '</a><button class="text-button" data-action="close">Back to the community</button></div><p class="form-footnote">The player connects to YouTube when you open it. If embedding is disabled or playback is unavailable, use “Watch on YouTube.”</p>', true);
  }

  function showCreator(id) {
    if (id === "you") { location.hash = "me"; return; }
    const creator = creatorFor(id);
    if (!creator) return;
    modal("Meet " + creator.name.split(" ")[0] + ".", "A little about the person behind the work.", '<div class="person-modal">' + avatar(creator.name, creator.tone, true) + '<div><h3>' + e(creator.name) + '</h3><span class="tag">' + e(creator.talent) + '</span></div></div><p>' + e(creator.bio) + '</p><div class="modal-notice">This is a fictional sample profile, not a real member. Following is saved only in your browser; no notification or message is sent.</div><p>To say hello in this preview, leave a few kind words under their example share.</p><div class="modal-actions">' + followButton(id, false) + '<button class="button" data-action="creator-posts" data-id="' + e(id) + '">See their share</button></div>');
  }

  function about() {
    modal("A little room for your talent.", "Share. Connect. Encourage. Keep creating.", '<p>Gospel Arrow · Talent Rise is a welcoming place for creative people. The idea is to grow through sharing your work, meeting other creators, and receiving kind encouragement.</p><div class="modal-notice">This version is a local prototype. Posts, comments, profiles, and follows stay in this browser. Other visitors cannot see them, and no notifications or private messages are sent.</div><p>Sample creators, posts, and cheers are fictional examples. Real YouTube videos appear when you add your own link.</p><p>Thumbnails load from YouTube. Opening a video loads its privacy-enhanced embedded player; YouTube still has its own terms and privacy practices.</p><p>Shared publishing, real members, reporting, and moderation need accounts and shared storage in a later phase.</p><div class="modal-actions"><button class="button" data-action="export">' + icon("download") + ' Download my data</button><button class="button button-primary" data-action="close">Sounds good</button></div>');
  }

  function guidelines() {
    modal("Be the reason someone keeps creating.", "A few simple ways to keep this a welcoming place.", '<ul class="details-list"><li>Share work you made, or have permission to share. Credit anyone who helped.</li><li>Say what you enjoyed. Be specific, genuine, and kind.</li><li>Ask before offering advice. No insults, harassment, or unwanted promotion.</li><li>Do not post private information about yourself or anyone else.</li><li>Talent takes many forms. Beginners and works in progress belong here.</li></ul><p class="form-footnote">Reporting and moderator tools are needed before this becomes a shared public community.</p><div class="modal-actions"><button class="button button-primary" data-action="close">I am in</button></div>');
  }

  function exportData() {
    let previous = legacyRaw;
    let current = null;
    try { previous = localStorage.getItem(LEGACY_KEY) ?? previous; current = localStorage.getItem(KEY); } catch { /* Export the in-memory data if storage is blocked. */ }
    const backup = { app: "Gospel Arrow · Talent Rise", version: 2, exportedAt: new Date().toISOString(), note: "Local-only data. Not published or sent. Earlier studio data is retained verbatim when available.", community: state, savedCommunityRaw: current, earlierStudioRaw: previous };
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url; link.download = "talentrise-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    notify("Your backup is downloading, including earlier studio data when available.");
  }

  function updateEncouragement(id) {
    const post = findPost(id);
    if (!post) return;
    document.querySelectorAll(".post-card").forEach((card) => {
      if (card.dataset.post !== id) return;
      const button = card.querySelector('[data-action="encourage"]');
      const encouraged = state.encouraged.includes(id);
      button.setAttribute("aria-pressed", String(encouraged));
      card.querySelector("[data-cheer-label]").textContent = encouraged ? "Encouraged" : "Encourage";
      card.querySelector("[data-cheer-count]").textContent = cheerCount(post) + " cheers";
    });
  }

  function updateFollows(id) {
    document.querySelectorAll('[data-action="follow"]').forEach((button) => {
      if (button.dataset.id !== id) return;
      const following = state.follows.includes(id);
      button.setAttribute("aria-pressed", String(following));
      button.setAttribute("aria-label", (following ? "Unfollow " : "Follow ") + creatorFor(id).name);
      button.classList.toggle("button-soft", following);
      button.innerHTML = following ? icon("check") + " Following" : "Follow";
    });
  }

  function refreshComments(id) {
    const post = findPost(id);
    if (!post) return;
    const panel = document.getElementById("comments-" + id);
    if (!panel) return;
    const comments = commentsFor(post);
    panel.querySelector(".comments-list").innerHTML = comments.length ? comments.map(commentMarkup).join("") : '<p class="form-footnote">Be the first to leave a little encouragement.</p>';
    panel.closest(".post-card").querySelector("[data-comment-count]").textContent = comments.length + (comments.length === 1 ? " kind word" : " kind words");
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;
    try {
      if (action === "share" || action === "edit") share(action === "edit" ? id : "");
      else if (action === "close") closeModal();
      else if (action === "about") about();
      else if (action === "guidelines") guidelines();
      else if (action === "profile") profile();
      else if (action === "people") location.hash = "people";
      else if (action === "creator") showCreator(id);
      else if (action === "watch") watch(id);
      else if (action === "export") exportData();
      else if (action === "creator-posts") {
        search = creatorFor(id).name; selectedCategory = "All"; feedFilter = "everyone";
        closeModal(true);
        if (currentView === "community") community(); else location.hash = "community";
        main.focus({ preventScroll: true });
      } else if (action === "category") {
        selectedCategory = button.dataset.value;
        document.querySelectorAll('[data-action="category"]').forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.value === selectedCategory)));
        renderFeedResults();
      } else if (action === "feed-filter") {
        feedFilter = button.dataset.value;
        document.querySelectorAll('[data-action="feed-filter"]').forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.value === feedFilter)));
        renderFeedResults();
      } else if (action === "people-filter") {
        peopleFilter = button.dataset.value;
        document.querySelectorAll('[data-action="people-filter"]').forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.value === peopleFilter)));
        renderPeopleResults();
      } else if (action === "encourage") {
        if (!findPost(id)) return;
        commit((next) => { next.encouraged = next.encouraged.includes(id) ? next.encouraged.filter((value) => value !== id) : [...next.encouraged, id].slice(-200); });
        updateEncouragement(id);
        notify(state.encouraged.includes(id) ? "A little cheer, saved in your local preview." : "Your local cheer was removed.");
      } else if (action === "follow") {
        if (!creatorFor(id) || id === "you") return;
        commit((next) => { next.follows = next.follows.includes(id) ? next.follows.filter((value) => value !== id) : [...next.follows, id]; });
        updateFollows(id);
        notify(state.follows.includes(id) ? "Following in your local preview. No notification was sent." : "Unfollowed in your local preview.");
      } else if (action === "comments") {
        const panel = document.getElementById("comments-" + id);
        panel.hidden = !panel.hidden;
        button.setAttribute("aria-expanded", String(!panel.hidden));
        if (!panel.hidden) panel.querySelector("textarea").focus();
      } else if (action === "remove-post") {
        if (!window.confirm("Remove this video and its local encouragement? The YouTube video itself is not deleted.")) return;
        commit((next) => { next.posts = next.posts.filter((post) => post.id !== id); next.comments = next.comments.filter((comment) => comment.postId !== id); next.encouraged = next.encouraged.filter((value) => value !== id); });
        closeModal(true); render(); notify("Removed from this local preview. Your YouTube video was not changed.");
      } else if (action === "remove-comment") {
        const comment = state.comments.find((item) => item.id === id);
        if (!comment || !window.confirm("Remove this local comment?")) return;
        commit((next) => { next.comments = next.comments.filter((item) => item.id !== id); });
        refreshComments(comment.postId); notify("Your local comment was removed.");
      }
    } catch (error) { notify(error.message || "That could not be saved. Please try again."); }
  });

  document.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-form]");
    if (!form) return;
    event.preventDefault();
    const errorBox = form.querySelector(".form-error");
    errorBox.hidden = true;
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const field = (name) => String(values.get(name) || "").trim();
    try {
      if (form.dataset.form === "share") {
        const video = youtube(field("url"));
        if (!video) throw new Error("Please paste a single YouTube video link, such as youtube.com/watch?v=… or youtu.be/…. Channel and playlist-only links cannot be posted as videos.");
        if (!field("name") || !field("title")) throw new Error("Add your display name and a short title.");
        const id = form.dataset.id || uid();
        commit((next) => {
          const existing = next.posts.find((post) => post.id === id);
          if (!existing && next.posts.length >= 50) throw new Error("Your local preview holds up to 50 videos. Download a backup before removing older shares.");
          const duplicate = next.posts.find((post) => post.id !== id && post.videoId === video.id);
          if (duplicate) throw new Error("You already shared this video as “" + duplicate.title + "”. Edit that share instead.");
          next.profile.name = field("name").slice(0, 70);
          const post = { id, creator: "you", videoId: video.id, title: field("title").slice(0, 100), caption: field("caption").slice(0, 600), category: category(field("category")), createdAt: existing?.createdAt || Date.now(), status: "posted" };
          if (existing) next.posts[next.posts.findIndex((item) => item.id === id)] = post;
          else next.posts.unshift(post);
        });
        closeModal(true); selectedCategory = "All"; feedFilter = "everyone"; search = "";
        if (currentView === "community") community(); else if (currentView === "me") me(); else location.hash = "community";
        notify("Your video is in your local feed. It is not public yet.");
      } else if (form.dataset.form === "profile") {
        const channel = channelUrl(field("channel"));
        if (field("channel") && !channel) throw new Error("Use a YouTube channel address, such as https://www.youtube.com/@yourname.");
        if (!field("name")) throw new Error("Please add a display name.");
        commit((next) => { next.profile = { name: field("name").slice(0, 70), talent: category(field("talent")), bio: field("bio").slice(0, 300), channel }; });
        closeModal(true); render(); notify("Your profile is saved in this browser.");
      } else if (form.dataset.form === "comment") {
        const id = form.dataset.id;
        if (!findPost(id)) throw new Error("This share is no longer available.");
        if (!field("name") || !field("body")) throw new Error("Add your name and a few kind words.");
        commit((next) => {
          if (next.comments.length >= 200 || next.comments.filter((comment) => comment.postId === id).length >= 20) throw new Error("This local preview has reached its comment limit. Download a backup before removing older comments.");
          next.comments.push({ id: uid(), postId: id, name: field("name").slice(0, 70), body: field("body").slice(0, 500), createdAt: Date.now() });
          if (!next.profile.name) next.profile.name = field("name").slice(0, 70);
        });
        form.querySelector("textarea").value = "";
        refreshComments(id);
        notify("Your kind words are saved in this local preview. They have not been sent to anyone.");
      }
    } catch (error) { errorBox.textContent = error.message || "That could not be saved. Your text is still here."; errorBox.hidden = false; }
  });

  document.addEventListener("input", (event) => {
    if (dialog.open && event.target.closest("form")) dirty = true;
    if (event.target.id === "feed-search") { search = event.target.value; renderFeedResults(); }
    if (event.target.id === "people-search") { peopleSearch = event.target.value; renderPeopleResults(); }
  });
  document.addEventListener("change", (event) => { if (dialog.open && event.target.closest("form")) dirty = true; });
  document.addEventListener("error", (event) => { if (event.target.matches?.("[data-video-thumbnail]")) event.target.hidden = true; }, true);
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); closeModal(); });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeModal();
  });
  dialog.addEventListener("close", () => {
    dialogContent.innerHTML = ""; // Stop the third-party player when the dialog closes.
    dirty = false;
    if (lastFocused?.isConnected) lastFocused.focus({ preventScroll: true });
  });
  window.addEventListener("hashchange", () => render(true));
  window.addEventListener("storage", (event) => {
    if (event.key === KEY) notify("Your Talent Rise data changed in another tab. Refresh to see all its updates; unsaved form text here is still kept.");
  });
  document.querySelector(".skip-link").addEventListener("click", (event) => {
    event.preventDefault(); main.focus({ preventScroll: true }); main.scrollIntoView({ block: "start" });
  });
  render();
})();
