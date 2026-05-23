const STORAGE_KEY = "journal-app-entries";
const AUTHOR_NAME = "You";

/** @typedef {{ id: string, title: string, body: string, images: string[], createdAt: number }} Entry */

/** @type {string[]} */
let pendingImages = [];

/** @type {Entry[]} */
function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** @param {Entry[]} entries */
function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatDate(ts) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  const time = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  if (sameDay) return `Today · ${time}`;

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday =
    d.getDate() === yesterday.getDate() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getFullYear() === yesterday.getFullYear();

  if (isYesterday) return `Yesterday · ${time}`;

  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  }) + ` · ${time}`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function wordCount(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function showToast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2800);
}

/** @param {string[]} images */
function renderImagesHtml(images, variant = "feed") {
  if (!images.length) return "";

  const count = images.length;
  const gridClass =
    count === 1
      ? "post-images--1"
      : count === 2
        ? "post-images--2"
        : count === 3
          ? "post-images--3"
          : "post-images--4plus";

  const shown = variant === "feed" && count > 4 ? images.slice(0, 4) : images;
  const imgs = shown
    .map(
      (src) =>
        `<img class="post-image" src="${src}" alt="" loading="lazy" />`
    )
    .join("");

  return `<div class="post-images ${gridClass}">${imgs}</div>`;
}

/** @param {Entry} entry @param {boolean} clamp */
function renderPostCard(entry, clamp = true) {
  const title = entry.title.trim();
  const body = entry.body.trim();
  const excerpt =
    body.length > 600 ? body.slice(0, 600).trim() + "…" : body;
  const needsMore = body.length > 600;
  const wc = wordCount(body);
  const imgCount = entry.images.length;

  const titleHtml = title
    ? `<h2 class="post-card-title">${escapeHtml(title)}</h2>`
    : "";

  return `
    <article class="post-card" data-id="${entry.id}" tabindex="0">
      <div class="post-card-header">
        <div class="post-avatar" aria-hidden="true">${AUTHOR_NAME[0]}</div>
        <div class="post-meta">
          <p class="post-author">${escapeHtml(AUTHOR_NAME)}</p>
          <p class="post-date">${formatDate(entry.createdAt)}</p>
        </div>
        <div class="post-card-actions">
          <button type="button" class="icon-btn icon-btn--danger" data-delete="${entry.id}" title="Delete entry" aria-label="Delete entry">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
              <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14M10 11v6M14 11v6"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="post-card-body">
        ${titleHtml}
        <p class="post-card-text ${clamp ? "post-card-text--clamped" : ""}">${escapeHtml(excerpt)}</p>
        ${needsMore && clamp ? '<span class="post-card-readmore">Read full entry →</span>' : ""}
        ${renderImagesHtml(entry.images)}
      </div>
      <div class="post-card-footer">
        <span class="post-stat">${wc} word${wc !== 1 ? "s" : ""}</span>
        ${imgCount ? `<span class="post-stat">${imgCount} photo${imgCount !== 1 ? "s" : ""}</span>` : ""}
      </div>
    </article>
  `;
}

/** @param {Entry} entry */
function renderPostDetail(entry) {
  const title = entry.title.trim();
  const body = entry.body.trim();

  const titleHtml = title
    ? `<h1 class="post-detail-title">${escapeHtml(title)}</h1>`
    : "";

  const imagesFirst =
    entry.images.length > 0
      ? renderImagesHtml(entry.images, "detail")
      : "";

  return `
    <div class="post-detail-header">
      <div class="post-card-header" style="padding:0;margin-bottom:16px">
        <div class="post-avatar" aria-hidden="true">${AUTHOR_NAME[0]}</div>
        <div class="post-meta">
          <p class="post-author">${escapeHtml(AUTHOR_NAME)}</p>
          <p class="post-date">${formatDate(entry.createdAt)}</p>
        </div>
      </div>
      ${titleHtml}
    </div>
    ${imagesFirst}
    <div class="post-detail-body">${escapeHtml(body)}</div>
    <div class="post-detail-actions">
      <button type="button" class="btn btn--ghost icon-btn--danger-text" data-delete="${entry.id}" style="color:#b42318">Delete entry</button>
    </div>
  `;
}

function renderFeed() {
  const entries = loadEntries().sort((a, b) => b.createdAt - a.createdAt);
  const list = document.getElementById("feed-list");
  const empty = document.getElementById("feed-empty");

  if (entries.length === 0) {
    list.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");
  list.innerHTML = entries.map((e) => renderPostCard(e)).join("");
}

function navigateTo(view) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("view--active"));
  document.getElementById(`view-${view}`).classList.add("view--active");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    const nav = btn.dataset.nav;
    btn.classList.toggle("active", nav === view && nav !== "write");
    if (nav === "write") {
      btn.classList.toggle("active", view === "write");
    }
  });

  if (view === "feed") {
    renderFeed();
  }
}

function resetCompose() {
  document.getElementById("entry-title").value = "";
  document.getElementById("entry-body").value = "";
  pendingImages = [];
  renderImagePreview();
}

function renderImagePreview() {
  const container = document.getElementById("image-preview");
  container.innerHTML = pendingImages
    .map(
      (src, i) => `
      <div class="preview-item">
        <img src="${src}" alt="Preview ${i + 1}" />
        <button type="button" class="preview-remove" data-index="${i}" aria-label="Remove image">×</button>
      </div>
    `
    )
    .join("");
}

/** @param {File[]} files */
async function addImageFiles(files) {
  const imageFiles = [...files].filter((f) => f.type.startsWith("image/"));
  if (!imageFiles.length) return;

  for (const file of imageFiles) {
    if (pendingImages.length >= 10) {
      showToast("Maximum 10 images per entry");
      break;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast(`${file.name} is too large (max 5MB)`);
      continue;
    }
    const dataUrl = await readFileAsDataUrl(file);
    pendingImages.push(dataUrl);
  }
  renderImagePreview();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function openPost(id) {
  const entry = loadEntries().find((e) => e.id === id);
  if (!entry) return;

  document.getElementById("post-detail").innerHTML = renderPostDetail(entry);
  navigateTo("post");
}

function deleteEntry(id) {
  if (!confirm("Delete this journal entry? This cannot be undone.")) return;

  const entries = loadEntries().filter((e) => e.id !== id);
  saveEntries(entries);
  showToast("Entry deleted");
  navigateTo("feed");
}

function initNavigation() {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const view = el.dataset.nav;
      if (view === "write") resetCompose();
      navigateTo(view);
    });
  });

  document.getElementById("btn-back").addEventListener("click", () => {
    navigateTo("feed");
  });
}

function initCompose() {
  const form = document.getElementById("compose-form");
  const imageInput = document.getElementById("image-input");
  const composeForm = form;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("entry-title").value.trim();
    const body = document.getElementById("entry-body").value.trim();

    if (!body) {
      showToast("Write something before publishing");
      return;
    }

    /** @type {Entry} */
    const entry = {
      id: generateId(),
      title,
      body,
      images: [...pendingImages],
      createdAt: Date.now(),
    };

    const entries = loadEntries();
    entries.push(entry);
    saveEntries(entries);

    resetCompose();
    showToast("Published to your feed");
    navigateTo("feed");
  });

  document.getElementById("btn-discard").addEventListener("click", () => {
    const hasContent =
      document.getElementById("entry-title").value.trim() ||
      document.getElementById("entry-body").value.trim() ||
      pendingImages.length;

    if (hasContent && !confirm("Discard this draft?")) return;
    resetCompose();
    navigateTo("feed");
  });

  imageInput.addEventListener("change", () => {
    if (imageInput.files) addImageFiles(imageInput.files);
    imageInput.value = "";
  });

  document.getElementById("image-preview").addEventListener("click", (e) => {
    const btn = e.target.closest(".preview-remove");
    if (!btn) return;
    const index = Number(btn.dataset.index);
    pendingImages.splice(index, 1);
    renderImagePreview();
  });

  composeForm.addEventListener("dragover", (e) => {
    e.preventDefault();
    composeForm.classList.add("drag-over");
  });

  composeForm.addEventListener("dragleave", () => {
    composeForm.classList.remove("drag-over");
  });

  composeForm.addEventListener("drop", (e) => {
    e.preventDefault();
    composeForm.classList.remove("drag-over");
    if (e.dataTransfer?.files) addImageFiles(e.dataTransfer.files);
  });

  document.addEventListener("paste", (e) => {
    const viewWrite = document.getElementById("view-write").classList.contains("view--active");
    if (!viewWrite) return;

    const items = e.clipboardData?.items;
    if (!items) return;

    const files = [];
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }
    if (files.length) {
      e.preventDefault();
      addImageFiles(files);
    }
  });
}

function initFeed() {
  const list = document.getElementById("feed-list");
  const detail = document.getElementById("post-detail");

  list.addEventListener("click", (e) => {
    const deleteBtn = e.target.closest("[data-delete]");
    if (deleteBtn) {
      e.stopPropagation();
      deleteEntry(deleteBtn.dataset.delete);
      return;
    }

    const card = e.target.closest(".post-card");
    if (card?.dataset.id) openPost(card.dataset.id);
  });

  list.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".post-card");
    if (card?.dataset.id) {
      e.preventDefault();
      openPost(card.dataset.id);
    }
  });

  detail.addEventListener("click", (e) => {
    const deleteBtn = e.target.closest("[data-delete]");
    if (deleteBtn) deleteEntry(deleteBtn.dataset.delete);
  });
}

function init() {
  initNavigation();
  initCompose();
  initFeed();
  renderFeed();
  navigateTo("feed");
}

init();
