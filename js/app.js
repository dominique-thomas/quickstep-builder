/*
  Project: QuickStep Builder
  Description: The guide editor: slide rail, undo, paste, hotspot, step card, preview, and export.
  Author: Dominique Thomas (github.com/dominique-thomas)
  Usage: Publicly accessible for demonstration and educational reference. Viewing is permitted; reuse, modification, or redistribution requires prior written permission.
*/

//----------------------------------
//  Global Variables
//----------------------------------

const VIEWER_FOLDER = "viewer/";
const MAX_IMAGE_WIDTH = 1920;
const THUMB_WIDTH = 336;
const MAX_TARGET = 60;
const CARD_MIN_KEY = "quickstep:card-minimized";
const MAX_RESULT = 100;
const MAX_NOTE = 200;
const WEBP_QUALITY = 0.92;
const MAX_CONTENT_SLIDES = 15;
const MAX_PREREQUISITES = 5;
const HISTORY_LIMIT = 50;
const TYPING_GROUP_MS = 700;
const CARD_OFFSET = 30;
const CARD_EDGE = 8;
const CARD_GAP = 26;
const CARD_MARGIN = 12;
const SAVE_DELAY_MS = 500;
const NUDGE_STEP = 0.5;
const HOTSPOT_RADIUS = 21;
const HOTSPOT_BOX = { w: 12, h: 8 };
const MAX_REGIONS = 6;
const MAX_REDACTIONS = 10;
const BOX_MIN = 3;
const CROP_MIN = 10;
const FULL_CROP = { x: 0, y: 0, w: 100, h: 100 };
const ZOOM_LEVELS = [{ value: 1, label: "100%" }, { value: 1.5, label: "150%" }, { value: 2, label: "200%" }];
const LAYOUT_VERSION = 2;
const BOX_KEY_STEP = 1;
const PIXEL_COLUMNS = 120;
const REDACT_COLOR = "#18181B";
const REGION_CARD_GAP = 10;
const NUDGE_STEP_BIG = 5;
const DB_NAME = "quickstep";
const DB_VERSION = 1;
const MAX_GUIDES = 10;
const STORAGE_NOTE = "Clearing your browser data removes all guides. Export any guides you want to keep before clearing it.";
const RAIL_KEY = "quickstep:sidebar";
const CAP_MESSAGE = "Maximum number of slides reached.";
const GUIDE_CAP_MESSAGE = "Maximum number of guides reached.";

const PLACEHOLDERS = {
  regionTitle: "[Region title]",
  title: "Untitled guide",
  introBody: "[Describe what this guide helps people do]",
  outroBody: "[Add a closing message]",
  click: "[what to click]",
  type: "[text to type]",
  shortcut: "[keys to press]"
};

const PLACEHOLDER_IMAGE = "data:image/svg+xml," + encodeURIComponent(
  "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"900\" viewBox=\"0 0 1600 900\">" +
  "<rect width=\"1600\" height=\"900\" fill=\"#F4F4F5\"/>" +
  "<rect x=\"40\" y=\"40\" width=\"1520\" height=\"820\" rx=\"24\" fill=\"none\" stroke=\"#D4D4D8\" stroke-width=\"4\" stroke-dasharray=\"16 12\"/>" +
  "<text x=\"800\" y=\"250\" text-anchor=\"middle\" font-family=\"system-ui, sans-serif\" font-size=\"40\" fill=\"#71717A\">[No screenshot yet]</text>" +
  "</svg>"
);

const ACTIONS = [
  { value: "click", label: "Click", verb: "Click", field: "Target", placeholder: "the Share button" },
  { value: "double", label: "Double-click", verb: "Double-click", field: "Target", placeholder: "the file name" },
  { value: "right", label: "Right-click", verb: "Right-click", field: "Target", placeholder: "the folder" },
  { value: "type", label: "Type", verb: "Type", field: "Text", placeholder: "sam@example.com" },
  { value: "shortcut", label: "Press", verb: "Press", field: "Keys", placeholder: "Ctrl+Enter" }
];

const CALLOUT_KINDS = [
  { value: "note", label: "Note" },
  { value: "caution", label: "Caution" },
  { value: "warning", label: "Warning" }
];

const SWATCHES = [
  { hex: "#5B3FD9", name: "Purple" },
  { hex: "#2563EB", name: "Blue" },
  { hex: "#0D9488", name: "Teal" },
  { hex: "#DB2777", name: "Pink" },
  { hex: "#EA580C", name: "Orange" },
  { hex: "#18181B", name: "Black" }
];

const HOTSPOT_STYLES = [
  { key: "pulse", label: "Pulse" },
  { key: "dot", label: "Dot" },
  { key: "box", label: "Box" }
];

const REDACT_KINDS = [
  { key: "pixelate", label: "Pixelate" },
  { key: "solid", label: "Solid box" }
];

const ADD_TYPES = [
  { kind: "step", label: "Step", desc: "A screenshot with a hotspot that shows where to click." },
  { kind: "overview", label: "Layout overview", desc: "A screenshot with up to 6 named areas, shown as a short tour." },
  { kind: "intro", label: "Introduction", desc: "A slide that opens the guide." },
  { kind: "outro", label: "Conclusion", desc: "A slide that closes the guide." }
];

const ICONS = {
  duplicate: "<svg aria-hidden=\"true\" width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"8\" width=\"13\" height=\"13\" rx=\"2\"></rect><path d=\"M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3\"></path></svg>",
  eye: "<svg aria-hidden=\"true\" width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z\"></path><circle cx=\"12\" cy=\"12\" r=\"3\"></circle></svg>",
  eyeOff: "<svg aria-hidden=\"true\" width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 3l18 18\"></path><path d=\"M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9\"></path><path d=\"M6.6 6.6C3.8 8.5 2 12 2 12s4 7 10 7a9.8 9.8 0 0 0 5.4-1.6\"></path></svg>",
  trash: "<svg aria-hidden=\"true\" width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 6h18\"></path><path d=\"M8 6V4h8v2\"></path><path d=\"M6 6l1 14h10l1-14\"></path></svg>",
  grip: "<svg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><circle cx=\"9\" cy=\"6\" r=\"1.7\"></circle><circle cx=\"15\" cy=\"6\" r=\"1.7\"></circle><circle cx=\"9\" cy=\"12\" r=\"1.7\"></circle><circle cx=\"15\" cy=\"12\" r=\"1.7\"></circle><circle cx=\"9\" cy=\"18\" r=\"1.7\"></circle><circle cx=\"15\" cy=\"18\" r=\"1.7\"></circle></svg>",
  crop: "<svg aria-hidden=\"true\" width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 2v14a2 2 0 0 0 2 2h14\"></path><path d=\"M18 22V8a2 2 0 0 0-2-2H2\"></path></svg>",
  zoom: "<svg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"10\" cy=\"10\" r=\"6.5\"></circle><path d=\"M15 15l5.5 5.5\"></path></svg>",
  minus: "<svg aria-hidden=\"true\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M5 12h14\"></path></svg>",
  plus: "<svg aria-hidden=\"true\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M12 5v14\"></path><path d=\"M5 12h14\"></path></svg>",
  info: "<svg aria-hidden=\"true\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"></circle><path d=\"M12 8v5\"></path><path d=\"M12 16h.01\"></path></svg>",
  download: "<svg aria-hidden=\"true\" width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3v12\"></path><path d=\"M7 10l5 5 5-5\"></path><path d=\"M5 21h14\"></path></svg>",
  minus: "<svg aria-hidden=\"true\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"><path d=\"M6 12h12\"></path></svg>",
  chevronDown: "<svg aria-hidden=\"true\" width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 9l6 6 6-6\"></path></svg>",
  close: "<svg aria-hidden=\"true\" width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M6 6l12 12\"></path><path d=\"M18 6L6 18\"></path></svg>"
};

const els = {
  home: document.getElementById("home"),
  homeContent: document.getElementById("home-content"),
  app: document.getElementById("app"),
  brandLink: document.getElementById("brand-link"),
  openFileButton: document.getElementById("open-file-button"),
  openInput: document.getElementById("open-input"),
  aboutButton: document.getElementById("about-button"),
  aboutDialog: document.getElementById("about-dialog"),
  aboutShortcuts: document.getElementById("about-shortcuts"),
  shortcutsDialog: document.getElementById("shortcuts-dialog"),
  deleteGuideDialog: document.getElementById("delete-guide-dialog"),
  deleteGuideTitle: document.getElementById("delete-guide-title"),
  undoButton: document.getElementById("undo-button"),
  saveStatus: document.getElementById("save-status"),
  redoButton: document.getElementById("redo-button"),
  previewButton: document.getElementById("preview-button"),
  exportButton: document.getElementById("export-button"),
  railToggle: document.getElementById("rail-toggle"),
  rail: document.getElementById("rail"),
  railTitle: document.getElementById("rail-title"),
  railTitleField: document.getElementById("rail-title-field"),
  railTitleInput: document.getElementById("rail-title-input"),
  accentButton: document.getElementById("accent-button"),
  accentMenu: document.getElementById("accent-menu"),
  slideList: document.getElementById("slide-list"),
  addSlide: document.getElementById("add-slide"),
  addTileLabel: document.getElementById("add-tile-label"),
  addTileCount: document.getElementById("add-tile-count"),
  miniRail: document.getElementById("mini-rail"),
  miniList: document.getElementById("mini-list"),
  miniAdd: document.getElementById("mini-add"),
  panel: document.getElementById("panel"),
  preview: document.getElementById("preview"),
  previewBack: document.getElementById("preview-back"),
  previewTitle: document.getElementById("preview-title"),
  previewExport: document.getElementById("preview-export"),
  previewFrame: document.getElementById("preview-frame"),
  previewStage: document.getElementById("preview-stage"),
  addDialog: document.getElementById("add-dialog"),
  addClose: document.getElementById("add-close"),
  addOptions: document.getElementById("add-options"),
  addWhere: document.getElementById("add-where"),
  confirmDialog: document.getElementById("confirm-dialog"),
  confirmTitle: document.getElementById("confirm-title"),
  confirmText: document.getElementById("confirm-text"),
  confirmOk: document.getElementById("confirm-ok"),
  fileInput: document.getElementById("file-input"),
  toast: document.getElementById("toast"),
  toastText: document.getElementById("toast-text"),
  toastAction: document.getElementById("toast-action"),
  liveRegion: document.getElementById("live-region")
};

const images = {};
const bakedImages = {};

let toastTimer = null;
let toastHandler = null;
let viewerFiles = null;
let lastGroupKey = null;
let lastChangeAt = 0;
let previewObserver = null;
let previewTimer = null;
let homeThumbUrls = [];
let homeMulti = [];
let homeAnchor = null;
let homeGuides = [];
let db = null;
let saveTimer = null;
let saveState = "saved";
let hasAskedPersist = false;
let isSaving = false;

let guide = createGuide();

const state = {
  selectedId: guide.slides[1].id,
  dragSpot: null,
  boxDrag: null,
  tool: "base",
  redactKind: "pixelate",
  selRegion: null,
  selRedact: null,
  openMenu: null,
  multi: [],
  cardMin: false,
  zoom: 1,
  cropDraft: null,
  railOpen: true,
  past: [],
  future: [],
  dragId: null,
  dropIndex: -1,
  previewSlideIds: [],
  previewIndex: -1
};

//----------------------------------
//  Guide Data
//----------------------------------

// Make a short unique id, so ids never clash with ones saved in an earlier session
function makeId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Make a new guide with an introduction, one empty step, and a conclusion
function createGuide() {
  const now = Date.now();
  return {
    id: makeId("g"),
    createdAt: now,
    updatedAt: now,
    exportedAt: null,
    changedSinceExport: true,
    layout: LAYOUT_VERSION,
    title: "",
    accent: SWATCHES[0].hex,
    hotspotStyle: "pulse",
    slides: [createSlide("intro"), createSlide("step"), createSlide("outro")]
  };
}

// Make one slide of the given kind with its default fields
function createSlide(kind) {
  const id = makeId("s");
  if (kind === "intro") return { id: id, kind: "intro", body: "", prerequisites: [], callout: null, changelog: [], hidden: false };
  if (kind === "outro") return { id: id, kind: "outro", heading: "Complete", body: "", callout: null, hidden: false };
  if (kind === "overview") return { id: id, kind: "overview", imageId: "", regions: [], redactions: [], callout: null, hidden: false };
  return { id: id, kind: "step", imageId: "", redactions: [], hotspot: null, action: "click", obj: "", tail: "", callout: null, hidden: false };
}

// Find a slide by its id
function getSlide(id) {
  return guide.slides.find(function (slide) { return slide.id === id; });
}

// The selected slide, or the first one if the selection is gone
function getSelectedSlide() {
  return getSlide(state.selectedId) || guide.slides[0] || null;
}

// Where a slide sits in the guide
function getSlideIndex(id) {
  return guide.slides.findIndex(function (slide) { return slide.id === id; });
}

// Find the first slide of a kind
function findKind(kind) {
  return guide.slides.find(function (slide) { return slide.kind === kind; });
}

// Steps and layout overviews count toward the 15-slide limit
function getContentCount() {
  return guide.slides.length;
}

// Slides that hold a screenshot
function hasScreenshot(slide) {
  return slide.kind === "step" || slide.kind === "overview";
}

// Steps and overviews can move; the introduction and conclusion stay put
function isMovable(slide) {
  return hasScreenshot(slide);
}

// Count steps up to and including this one
function getStepNumber(slide) {
  let count = 0;
  for (let i = 0; i < guide.slides.length; i += 1) {
    if (guide.slides[i].kind === "step") count += 1;
    if (guide.slides[i] === slide) return count;
  }
  return count;
}

// Find the settings for an action, such as Click or Type text
function getAction(value) {
  return ACTIONS.find(function (action) { return action.value === value; }) || ACTIONS[0];
}

// Build the step's sentence as plain text, the way the viewer reads it
function getSentence(slide) {
  if (!slide.obj) return "";
  const action = getAction(slide.action);
  const target = slide.action === "type" ? "\u201C" + slide.obj + "\u201D" : slide.obj;
  return [action.verb, target, slide.tail].filter(Boolean).join(" ");
}

// The name a slide type goes by in the editor
function getKindLabel(slide) {
  if (slide.kind === "intro") return "Introduction";
  if (slide.kind === "outro") return "Conclusion";
  if (slide.kind === "overview") return "Layout overview";
  return "Step " + getStepNumber(slide);
}

// The short text under a thumbnail
function getCaption(slide) {
  if (slide.kind === "step") return getSentence(slide) || "Empty step";
  if (slide.kind === "intro") return guide.title || "Untitled guide";
  if (slide.kind === "overview") return getKindLabel(slide);
  return slide.heading || getKindLabel(slide);
}

// Where a new step or overview goes: after the selected slide, never before the introduction or after the conclusion
function getInsertIndex() {
  const slides = guide.slides;
  const selIndex = getSlideIndex(state.selectedId);
  const outroIndex = slides.findIndex(function (slide) { return slide.kind === "outro"; });
  let at = selIndex + 1;
  if (selIndex >= 0 && slides[selIndex].kind === "outro") at = selIndex;
  if (outroIndex >= 0 && at > outroIndex) at = outroIndex;
  if (at <= 0 && findKind("intro")) at = 1;
  return Math.max(0, at);
}

// The lowest and highest index a movable slide can sit at
function getMoveBounds() {
  const slides = guide.slides;
  const min = slides.length && slides[0].kind === "intro" ? 1 : 0;
  const last = slides.length - 1;
  const max = last >= 0 && slides[last].kind === "outro" ? last - 1 : last;
  return { min: min, max: max };
}

// Keep only the filled-in items of a list
function cleanList(items) {
  return (items || []).map(function (item) { return item.trim(); }).filter(Boolean);
}

// A note to hand to the viewer, or nothing when empty
function cleanCallout(callout) {
  return callout && callout.text.trim() ? { kind: callout.kind, text: callout.text.trim() } : undefined;
}

// The bracketed stand-in for an empty "Target" field, based on the action
function getObjPlaceholder(action) {
  if (action === "type") return PLACEHOLDERS.type;
  if (action === "shortcut") return PLACEHOLDERS.shortcut;
  return PLACEHOLDERS.click;
}

// A slide's screenshot as a URL, or the gray stand-in when there isn't one yet
async function getImageForViewer(slide, useDataUrls) {
  if (!slide.imageId) return PLACEHOLDER_IMAGE;
  if (slide.crop || (slide.redactions && slide.redactions.length)) {
    const baked = await bakeSlideImage(slide);
    return useDataUrls ? blobToDataUrl(baked.blob) : baked.url;
  }
  return useDataUrls ? blobToDataUrl(images[slide.imageId].blob) : images[slide.imageId].url;
}

// Turn the editor's guide into the data the viewer reads. Empty fields get bracketed placeholders.
async function buildViewerGuide(useDataUrls) {
  const out = { title: guide.title.trim() || PLACEHOLDERS.title, accent: guide.accent, hotspotStyle: guide.hotspotStyle, slides: [] };
  const slideIds = [];

  for (const slide of guide.slides) {
    if (slide.hidden) continue;
    const image = hasScreenshot(slide) ? await getImageForViewer(slide, useDataUrls) : "";

    if (slide.kind === "intro") {
      out.slides.push({
        kind: "intro",
        body: slide.body.trim() || PLACEHOLDERS.introBody,
        prerequisites: cleanList(slide.prerequisites),
        callout: cleanCallout(slide.callout),
        changelog: (slide.changelog || []).filter(function (entry) { return entry.text.trim(); })
      });
    } else if (slide.kind === "outro") {
      out.slides.push({ kind: "outro", heading: slide.heading.trim() || "Complete", body: slide.body.trim() || PLACEHOLDERS.outroBody, callout: cleanCallout(slide.callout) });
    } else if (slide.kind === "overview") {
      out.slides.push({ kind: "overview", image: image, regions: slide.regions.map(function (region) {
        const empty = !region.name.trim() && !region.description.trim();
        return Object.assign({}, region, { name: empty ? PLACEHOLDERS.regionTitle : region.name });
      }), callout: cleanCallout(slide.callout) });
    } else {
      out.slides.push({
        kind: "step",
        image: image,
        hotspot: slide.hotspot || { x: 50, y: 50 },
        action: slide.action,
        obj: slide.obj.trim() || getObjPlaceholder(slide.action),
        tail: slide.tail.trim(),
        callout: cleanCallout(slide.callout)
      });
    }
    slideIds.push(slide.id);
  }

  return { data: out, slideIds: slideIds };
}

//----------------------------------
//  History
//----------------------------------

// Capture the guide and selection as they are now
function takeSnapshot() {
  return { guide: JSON.stringify(guide), selectedId: state.selectedId };
}

// Save a step to undo before a change. Typing into the same field is grouped into one step.
function recordChange(groupKey) {
  const now = Date.now();
  if (groupKey && groupKey === lastGroupKey && now - lastChangeAt < TYPING_GROUP_MS) {
    lastChangeAt = now;
    return;
  }
  pushHistory(takeSnapshot());
  lastGroupKey = groupKey || null;
  lastChangeAt = now;
}

// Add a snapshot to the undo list (used directly when a drag ends, with the snapshot from when it started)
function pushHistory(snapshot) {
  guide.updatedAt = Date.now();
  guide.changedSinceExport = true;
  state.past.push(snapshot);
  if (state.past.length > HISTORY_LIMIT) state.past.shift();
  state.future = [];
  lastGroupKey = null;
  updateHistoryButtons();
  scheduleSave();
}

// Put the guide back the way a snapshot had it
function restoreSnapshot(snapshot) {
  guide = JSON.parse(snapshot.guide);
  state.selectedId = getSlide(snapshot.selectedId) ? snapshot.selectedId : (guide.slides[0] ? guide.slides[0].id : null);
  lastGroupKey = null;
  guide.updatedAt = Date.now();
  guide.changedSinceExport = true;
  applyAccent();
  renderAll();
  updateHistoryButtons();
  scheduleSave();
}

// Step back one change
function undo() {
  if (!state.past.length) return;
  state.future.push(takeSnapshot());
  restoreSnapshot(state.past.pop());
  hideToast();
  announce("Undone");
}

// Step forward one change
function redo() {
  if (!state.future.length) return;
  state.past.push(takeSnapshot());
  restoreSnapshot(state.future.pop());
  announce("Redone");
}

// Gray out undo and redo when there's nothing to do
function updateHistoryButtons() {
  els.undoButton.disabled = !state.past.length;
  els.redoButton.disabled = !state.future.length;
}

//----------------------------------
//  Images
//----------------------------------

// Draw an image onto a canvas at a set width, halving in steps so small sizes stay sharp
function drawScaled(source, width) {
  let canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  canvas.getContext("2d").drawImage(source, 0, 0);

  while (canvas.width / 2 >= width) {
    const half = document.createElement("canvas");
    half.width = Math.round(canvas.width / 2);
    half.height = Math.round(canvas.height / 2);
    const ctx = half.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, 0, 0, half.width, half.height);
    canvas = half;
  }

  const out = document.createElement("canvas");
  out.width = Math.min(width, canvas.width);
  out.height = Math.round(canvas.height * out.width / canvas.width);
  const ctx = out.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(canvas, 0, 0, out.width, out.height);
  return out;
}

// Turn a canvas into a WebP file
function canvasToWebp(canvas) {
  return new Promise(function (resolve) {
    canvas.toBlob(resolve, "image/webp", WEBP_QUALITY);
  });
}

// Shrink a pasted image to the size cap and make its sidebar thumbnail
async function convertImage(file) {
  const bitmap = await decodeImage(file);
  const full = drawScaled(bitmap, Math.min(MAX_IMAGE_WIDTH, bitmap.width));
  const thumb = drawScaled(full, THUMB_WIDTH);
  if (bitmap.close) bitmap.close();
  return { blob: await canvasToWebp(full), thumb: await canvasToWebp(thumb), width: full.width, height: full.height };
}

// Decode an image file; SVGs go through an <img> (drawn at full width, since they scale cleanly) because createImageBitmap can't read them
async function decodeImage(file) {
  try {
    return await createImageBitmap(file);
  } catch (error) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const width = img.naturalWidth || 1600;
      const height = img.naturalHeight || 900;
      const canvas = document.createElement("canvas");
      canvas.width = MAX_IMAGE_WIDTH;
      canvas.height = Math.round(canvas.width * height / width);
      const context = canvas.getContext("2d");
      context.fillStyle = "#FFFFFF";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

// Keep an image in memory, save it to the browser, and return its id
function storeImage(converted) {
  const id = makeId("img");
  addImageToMemory(id, converted.blob, converted.thumb, converted.width, converted.height);
  saveImage(id);
  return id;
}

// Make the image's URLs so it can be shown on the page
function addImageToMemory(id, blob, thumb, width, height) {
  images[id] = {
    blob: blob,
    thumb: thumb || blob,
    width: width || 0,
    height: height || 0,
    url: URL.createObjectURL(blob),
    thumbUrl: URL.createObjectURL(thumb || blob)
  };
}

// Read an image file into a data URL for the exported file
function blobToDataUrl(blob) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onload = function () { resolve(reader.result); };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Put an image on a step or overview, asking first if it would replace one
async function addImageToSlide(file, slide) {
  if (!slide || !hasScreenshot(slide)) return;
  if (slide.imageId) {
    const ok = await askToConfirm("Replace this screenshot?", "", "Replace");
    if (!ok) return;
  }
  let converted;
  try {
    converted = await convertImage(file);
  } catch (error) {
    converted = null;
  }
  if (!converted || !converted.blob) {
    showToast("That image couldn't be read.");
    return;
  }
  recordChange();
  slide.imageId = storeImage(converted);
  slide.crop = null;
  renderAll();
  announce("Screenshot added to " + getKindLabel(slide));
}

// Show a confirm dialog and wait for the answer (true when confirmed)
function askToConfirm(title, text, okLabel, isDanger) {
  els.confirmTitle.textContent = title;
  els.confirmText.textContent = text;
  els.confirmText.hidden = !text;
  els.confirmOk.textContent = okLabel;
  els.confirmOk.className = "button " + (isDanger ? "button--danger" : "button--primary");
  return new Promise(function (resolve) {
    els.confirmDialog.returnValue = "cancel";
    els.confirmDialog.addEventListener("close", function () {
      resolve(els.confirmDialog.returnValue === "ok");
    }, { once: true });
    els.confirmDialog.showModal();
  });
}

//----------------------------------
//  Storage
//----------------------------------

// Open the browser database, creating its stores the first time
function openDatabase() {
  return new Promise(function (resolve, reject) {
    if (!window.indexedDB) {
      reject(new Error("This browser can't save guides."));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = function () {
      const base = request.result;
      if (!base.objectStoreNames.contains("guides")) base.createObjectStore("guides", { keyPath: "id" });
      if (!base.objectStoreNames.contains("images")) {
        base.createObjectStore("images", { keyPath: "id" }).createIndex("guideId", "guideId");
      }
    };
    request.onsuccess = function () { resolve(request.result); };
    request.onerror = function () { reject(request.error); };
  });
}

// Run a request against a store and wait for the transaction to finish
function runStore(storeName, mode, work) {
  return new Promise(function (resolve, reject) {
    const tx = db.transaction(storeName, mode);
    let result;
    const request = work(tx.objectStore(storeName));
    if (request) request.onsuccess = function () { result = request.result; };
    tx.oncomplete = function () { resolve(result); };
    tx.onerror = function () { reject(tx.error); };
    tx.onabort = function () { reject(tx.error); };
  });
}

// Load the most recently edited guide, if there is one
async function loadLatestGuide() {
  const all = await runStore("guides", "readonly", function (store) { return store.getAll(); });
  if (!all || !all.length) return null;
  all.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
  return all[0];
}

// Load a guide's screenshots into memory, and drop any its slides no longer use
async function loadGuideImages(guideId) {
  const rows = await runStore("images", "readonly", function (store) {
    return store.index("guideId").getAll(guideId);
  });
  const used = getUsedImageIds();
  const unused = [];
  (rows || []).forEach(function (row) {
    if (used.indexOf(row.id) >= 0) addImageToMemory(row.id, row.blob, row.thumb, row.width, row.height);
    else unused.push(row.id);
  });
  guide.slides.forEach(function (slide) {
    if (slide.imageId && !images[slide.imageId]) slide.imageId = "";
  });
  for (const id of Object.keys(images)) {
    if (images[id].width) continue;
    try {
      const bitmap = await createImageBitmap(images[id].blob);
      images[id].width = bitmap.width;
      images[id].height = bitmap.height;
      bitmap.close();
    } catch (error) {
      images[id].width = 16;
      images[id].height = 9;
    }
  }
  migrateLayout();
  if (unused.length) {
    runStore("images", "readwrite", function (store) {
      unused.forEach(function (id) { store.delete(id); });
    }).catch(function () {});
  }
}

// Every image id the guide's slides point at
function getUsedImageIds() {
  return guide.slides.map(function (slide) { return slide.imageId; }).filter(Boolean);
}

// Save the guide a moment after the last change, so typing doesn't save on every key
function scheduleSave() {
  if (!db) return;
  window.clearTimeout(saveTimer);
  setSaveStatus("saving");
  saveTimer = window.setTimeout(saveGuide, SAVE_DELAY_MS);
}

// Write the guide to the browser now
async function saveGuide() {
  window.clearTimeout(saveTimer);
  saveTimer = null;
  if (!db) return;
  isSaving = true;
  try {
    await runStore("guides", "readwrite", function (store) { return store.put(JSON.parse(JSON.stringify(guide))); });
    if (!saveTimer) setSaveStatus("saved");
    askForPersistentStorage();
  } catch (error) {
    setSaveStatus("error", getSaveErrorText(error));
  }
  isSaving = false;
}

// Write one screenshot to the browser
async function saveImage(id) {
  if (!db || !images[id]) return;
  try {
    await runStore("images", "readwrite", function (store) {
      return store.put({ id: id, guideId: guide.id, blob: images[id].blob, thumb: images[id].thumb, width: images[id].width, height: images[id].height });
    });
  } catch (error) {
    setSaveStatus("error", getSaveErrorText(error));
  }
}

// Ask the browser once not to clear saved guides when it runs low on space
function askForPersistentStorage() {
  if (hasAskedPersist || !navigator.storage || !navigator.storage.persist) return;
  hasAskedPersist = true;
  navigator.storage.persist().catch(function () {});
}

// A short reason for the Not saved tooltip
function getSaveErrorText(error) {
  if (error && error.name === "QuotaExceededError") return "Browser storage is full. Export this guide to keep it.";
  if (error && error.message) return error.message + " Export this guide to keep it.";
  return "This browser isn't letting QuickStep save. Export this guide to keep it.";
}

// Show Saving…, Saved, or Not saved in the top bar
function setSaveStatus(status, reason) {
  if (saveState === "error" && status === "saving") return;
  saveState = status;
  const labels = { saving: "Saving…", saved: "Saved", error: "Not saved" };
  els.saveStatus.textContent = labels[status];
  els.saveStatus.classList.toggle("save-status--error", status === "error");
  els.saveStatus.title = status === "error" ? reason : "";
}

// Save right away when the tab is hidden or closed, so nothing waits on the timer
function flushSave() {
  if (saveTimer) saveGuide();
}

//----------------------------------
//  DOM Helpers
//----------------------------------

// Make an element with a class and optional text
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = text;
  return el;
}

// Make a button with a class, text, and click handler
function createButton(className, text, onClick) {
  const button = createEl("button", className, text);
  button.type = "button";
  if (onClick) button.addEventListener("click", onClick);
  return button;
}

// Make an icon-only button with a matching tooltip and screen reader label
function createIconButton(className, icon, label, tip, onClick) {
  const button = createButton(className, null, onClick);
  button.innerHTML = icon;
  button.setAttribute("aria-label", label);
  button.title = tip || label;
  return button;
}

// Make a labeled field: label text above an input, select, or textarea
function createField(labelText, control, optionalText) {
  const field = createEl("label", "field");
  const label = createEl("span", "field__label", labelText);
  if (optionalText) label.appendChild(createEl("span", "field__optional", " " + optionalText));
  field.appendChild(label);
  field.appendChild(control);
  return field;
}

// Cap a text field's length and show a small "12 / 60" counter under it while it's being typed in
function addCounter(control, max) {
  control.maxLength = max;
  const counter = createEl("span", "field__counter");
  counter.setAttribute("aria-live", "polite");
  const update = function () {
    counter.textContent = control.value.length + " / " + max;
    counter.classList.toggle("field__counter--near", control.value.length >= max * 0.9);
  };
  control.addEventListener("input", update);
  update();
  return counter;
}

// Wrap a control in a label that only screen readers hear
function withHiddenLabel(text, control, className) {
  const label = createEl("label", className || "");
  label.appendChild(createEl("span", "visually-hidden", text));
  label.appendChild(control);
  return label;
}

// Make a select menu from a list of options
function createSelect(className, options, value) {
  const select = createEl("select", className);
  select.autocomplete = "off";
  options.forEach(function (option) {
    const el = createEl("option", "", option.label);
    el.value = option.value;
    select.appendChild(el);
  });
  select.value = value;
  return select;
}

// Read a message out for screen readers
function announce(text) {
  els.liveRegion.textContent = "";
  window.setTimeout(function () { els.liveRegion.textContent = text; }, 30);
}

// Show a short message at the bottom of the window, with an optional action button
function showToast(text, actionLabel, onAction) {
  els.toastText.textContent = text;
  toastHandler = onAction || null;
  els.toastAction.hidden = !onAction;
  els.toastAction.textContent = actionLabel || "";
  els.toast.classList.toggle("toast--action", !!onAction);
  els.toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(hideToast, onAction ? 6000 : 3200);
}

// Hide the toast
function hideToast() {
  els.toast.hidden = true;
  toastHandler = null;
}

// Focus an element in the panel after it has been redrawn
function focusInPanel(selector) {
  const el = els.panel.querySelector(selector);
  if (el) el.focus();
}

//----------------------------------
//  Theme
//----------------------------------

// Use the guide's accent color in the editor
function applyAccent() {
  document.documentElement.style.setProperty("--accent", guide.accent);
}

// Draw the accent color choices
function renderAccentMenu() {
  els.accentMenu.innerHTML = "";
  SWATCHES.forEach(function (swatch) {
    const button = createButton("", null, function () { setAccent(swatch.hex); });
    button.style.background = swatch.hex;
    button.setAttribute("aria-label", swatch.name);
    button.title = swatch.name;
    button.setAttribute("aria-pressed", swatch.hex === guide.accent ? "true" : "false");
    els.accentMenu.appendChild(button);
  });
}

// Open or close the accent color menu
function toggleAccentMenu(open) {
  const show = open === undefined ? els.accentMenu.hidden : open;
  if (show) renderAccentMenu();
  els.accentMenu.hidden = !show;
  els.accentButton.setAttribute("aria-expanded", show ? "true" : "false");
  if (show) {
    const current = els.accentMenu.querySelector("[aria-pressed=\"true\"]");
    if (current) current.focus();
  }
}

// Change the guide's accent color
function setAccent(hex) {
  if (hex !== guide.accent) {
    recordChange();
    guide.accent = hex;
    applyAccent();
    renderSidebar();
  }
  toggleAccentMenu(false);
  els.accentButton.focus();
}

//----------------------------------
//  Sidebar
//----------------------------------

// Draw the guide title, the slide list, and the add tile
function renderSidebar() {
  const hasIntro = !!findKind("intro");
  els.railTitle.hidden = !hasIntro;
  els.railTitleField.hidden = hasIntro;
  els.railTitle.textContent = guide.title || "Untitled guide";
  if (document.activeElement !== els.railTitleInput) els.railTitleInput.value = guide.title;

  els.slideList.innerHTML = "";
  guide.slides.forEach(function (slide, index) {
    els.slideList.appendChild(createSlideRow(slide, index));
  });

  const count = getContentCount();
  const full = count >= MAX_CONTENT_SLIDES;
  els.addTileLabel.textContent = "Add slide";
  [els.addSlide, els.miniAdd].forEach(function (button) {
    button.classList.toggle("is-full", full);
    button.setAttribute("aria-disabled", String(full));
    button.title = full ? CAP_MESSAGE : "Add slide";
  });
  els.addTileCount.textContent = count + " of " + MAX_CONTENT_SLIDES + " slides";
  els.addTileCount.classList.toggle("add-tile__count--full", full);

  els.rail.classList.toggle("rail--selecting", state.multi.length > 0);
  renderBulkBar();
  renderMiniRail();
}

// The hotspot on a thumbnail, drawn in the guide's style (ring, dot, or box)
function createThumbHotspot(spot) {
  const style = guide.hotspotStyle || "pulse";
  const mark = createEl("span", "thumb__spot thumb__spot--" + style);
  mark.style.left = spot.x + "%";
  mark.style.top = spot.y + "%";
  if (style === "box") {
    const size = getBoxSize(spot);
    mark.style.width = size.w + "%";
    mark.style.height = size.h + "%";
  }
  return mark;
}

// Make the tiny pixel image for a thumbnail once, then fill its pixelated boxes
function makeThumbPixels(entry, img, inner, slide) {
  const key = getCropKey(slide);
  entry.thumbPixels = entry.thumbPixels || {};
  if (!entry.thumbPixels[key]) entry.thumbPixels[key] = makePixelCanvas(img, img.naturalWidth, img.naturalHeight, getCrop(slide)).toDataURL("image/png");
  inner.querySelectorAll(".thumb__redact--pixelate").forEach(function (node) {
    node.style.backgroundImage = "url(\"" + entry.thumbPixels[key] + "\")";
  });
}
// Show the matching patch of the thumbnail's pixel image inside a box
function setThumbPixels(node, box, entry, slide) {
  const url = entry.thumbPixels ? entry.thumbPixels[getCropKey(slide)] : "";
  if (url) node.style.backgroundImage = "url(\"" + url + "\")";
  node.style.backgroundSize = (100 / box.w * 100) + "% " + (100 / box.h * 100) + "%";
  node.style.backgroundPosition = (box.w < 100 ? box.x / (100 - box.w) * 100 : 0) + "% " + (box.h < 100 ? box.y / (100 - box.h) * 100 : 0) + "%";
}
// One slide in the rail: number or grip, thumbnail, caption, and hover actions
function createSlideRow(slide, index) {
  const selected = slide.id === state.selectedId;
  const movable = isMovable(slide);
  const row = createEl("li", "slide-row");
  row.dataset.id = slide.id;
  row.classList.toggle("slide-row--selected", selected);
  row.classList.toggle("slide-row--hidden", !!slide.hidden);
  row.classList.toggle("slide-row--movable", movable);
  row.classList.toggle("slide-row--locked", !movable);
  row.classList.toggle("slide-row--dragging", state.dragId === slide.id);

  const main = createButton("slide-row__main", null, function (event) { handleRowClick(event, slide.id); });
  main.setAttribute("aria-current", selected ? "true" : "false");
  main.setAttribute("aria-label", "Slide " + (index + 1) + ", " + getKindLabel(slide) + (slide.hidden ? ", hidden" : ""));
  if (movable) {
    main.title = "Drag to reorder, or Alt+Up/Down";
    main.setAttribute("aria-keyshortcuts", "Alt+ArrowUp Alt+ArrowDown");
  }

  const top = createEl("span", "slide-row__top");
  const number = createEl("span", "slide-row__number");
  number.appendChild(createEl("span", "slide-row__num-text", String(index + 1)));
  const grip = createEl("span", "slide-row__grip");
  grip.innerHTML = ICONS.grip;
  grip.title = movable ? "Drag to reorder" : (slide.kind === "intro" ? "The introduction always stays first" : "The conclusion always stays last");
  number.appendChild(grip);
  top.appendChild(number);
  top.appendChild(createThumbnail(slide));
  main.appendChild(top);
  main.appendChild(createEl("span", "slide-row__caption", getKindLabel(slide)));
  row.appendChild(main);
  row.classList.toggle("slide-row--checked", state.multi.indexOf(slide.id) >= 0);
  row.appendChild(createSlideCheck(slide, index));

  const actions = createEl("div", "slide-row__actions");
  if (movable) actions.appendChild(createIconButton("slide-action", ICONS.duplicate, "Duplicate slide", "Duplicate", function () { duplicateSlide(slide.id); }));
  const eye = createIconButton("slide-action", slide.hidden ? ICONS.eyeOff : ICONS.eye, slide.hidden ? "Show slide" : "Hide slide", slide.hidden ? "Show" : "Hide", function () { toggleHidden(slide.id); });
  eye.setAttribute("aria-pressed", slide.hidden ? "true" : "false");
  actions.appendChild(eye);
  actions.appendChild(createIconButton("slide-action", ICONS.trash, "Delete slide", "Delete", function () { deleteSlide(slide.id); }));
  row.appendChild(actions);

  if (movable) {
    row.draggable = true;
    row.addEventListener("dragstart", function (event) { startDrag(event, slide.id); });
    row.addEventListener("dragend", endDrag);
  }
  row.addEventListener("dragover", function (event) { dragOver(event, index); });
  row.addEventListener("drop", dropSlide);
  return row;
}

// The little picture of a slide: screenshot with its hotspot or regions, or a text label
function createThumbnail(slide) {
  const frame = createEl("span", "thumb");
  const inner = createEl("span", "thumb__inner");

  if (!hasScreenshot(slide)) {
    inner.appendChild(createEl("span", "thumb__label", getKindLabel(slide)));
  } else if (!slide.imageId) {
    inner.appendChild(createEl("span", "thumb__empty", "No screenshot yet"));
  } else {
    const entry = images[slide.imageId];
    const ratio = getSlideRatio(slide);
    inner.classList.add("thumb__inner--image");
    inner.style.aspectRatio = String(ratio);
    inner.style.width = ratio >= 16 / 9 ? "100%" : "auto";
    inner.style.height = ratio >= 16 / 9 ? "auto" : "100%";
    const img = createEl("img", "thumb__image");
    img.src = entry.thumbUrl;
    img.alt = "";
    setCroppedImage(img, getCrop(slide));
    inner.appendChild(img);
    (slide.redactions || []).forEach(function (redaction) {
      const box = createEl("span", "thumb__redact thumb__redact--" + redaction.kind);
      setBoxStyle(box, redaction);
      if (redaction.kind === "pixelate") setThumbPixels(box, redaction, entry, slide);
      inner.appendChild(box);
    });
    if (!(entry.thumbPixels && entry.thumbPixels[getCropKey(slide)]) && (slide.redactions || []).some(function (item) { return item.kind === "pixelate"; })) {
      img.addEventListener("load", function () { makeThumbPixels(entry, img, inner, slide); }, { once: true });
    }
    if (slide.kind === "step" && slide.hotspot) inner.appendChild(createThumbHotspot(slide.hotspot));
    (slide.regions || []).forEach(function (region) {
      const box = createEl("span", "thumb__region");
      box.style.left = region.x + "%";
      box.style.top = region.y + "%";
      box.style.width = region.w + "%";
      box.style.height = region.h + "%";
      inner.appendChild(box);
    });
  }

  frame.appendChild(inner);
  return frame;
}

// The collapsed rail: numbered buttons only
function renderMiniRail() {
  els.miniList.innerHTML = "";
  guide.slides.forEach(function (slide, index) {
    const item = createEl("li");
    const tip = "Slide " + (index + 1) + ": " + getCaption(slide) + (slide.hidden ? " (hidden)" : "");
    const button = createButton("mini-slide", String(index + 1), function () { selectSlide(slide.id); });
    button.classList.toggle("mini-slide--hidden", !!slide.hidden);
    button.setAttribute("aria-current", slide.id === state.selectedId ? "true" : "false");
    button.setAttribute("aria-label", tip);
    button.title = tip;
    item.appendChild(button);
    els.miniList.appendChild(item);
  });
}

// Collapse or expand the slide rail
function toggleRail() {
  state.railOpen = !state.railOpen;
  els.rail.hidden = !state.railOpen;
  els.miniRail.hidden = state.railOpen;
  els.railToggle.classList.toggle("rail-toggle--closed", !state.railOpen);
  const label = state.railOpen ? "Collapse sidebar" : "Expand sidebar";
  els.railToggle.setAttribute("aria-label", label);
  els.railToggle.title = label;
  els.railToggle.setAttribute("aria-expanded", state.railOpen ? "true" : "false");
  saveRailState();
}

//----------------------------------
//  Slide Actions
//----------------------------------

// Select a slide and show it in the editor
function selectSlide(id) {
  state.selectedId = id;
  state.multi = [];
  state.cardMin = false;
  try {
    sessionStorage.removeItem(CARD_MIN_KEY);
  } catch (error) {
    // Nothing to clear
  }
  state.selRegion = null;
  state.selRedact = null;
  state.tool = "base";
  state.openMenu = null;
  state.zoom = 1;
  state.cropDraft = null;
  lastGroupKey = null;
  renderAll();
}

// Add a slide of the given kind in its proper place
function addSlide(kind) {
  if (getContentCount() >= MAX_CONTENT_SLIDES) {
    showToast(CAP_MESSAGE);
    return;
  }
  if ((kind === "intro" || kind === "outro") && findKind(kind)) return;

  recordChange();
  const slide = createSlide(kind);
  let at;
  if (kind === "intro") at = 0;
  else if (kind === "outro") at = guide.slides.length;
  else at = getInsertIndex();
  guide.slides.splice(at, 0, slide);
  state.selectedId = slide.id;
  renderAll();
  announce(getKindLabel(slide) + " added");
}

//----------------------------------
//  Multi-select
//----------------------------------

// Plain click selects one slide; Ctrl/Cmd+click (or any click while selecting) adds or removes one; Shift+click selects a range
function handleRowClick(event, id) {
  if (event.ctrlKey || event.metaKey || (state.multi.length && !event.shiftKey)) {
    toggleChecked(id);
  } else if (event.shiftKey) {
    selectRange(id);
  } else {
    selectSlide(id);
  }
}

// The checkbox in a thumbnail's corner (shown on hover, and on every slide once any is checked)
function createSlideCheck(slide, index) {
  const box = createEl("input", "slide-check");
  box.type = "checkbox";
  box.checked = state.multi.indexOf(slide.id) >= 0;
  box.setAttribute("aria-label", "Select slide " + (index + 1));
  box.title = "Select";
  box.addEventListener("click", function (event) {
    event.stopPropagation();
    toggleChecked(slide.id);
  });
  return box;
}

// Add or remove one slide from the selection
function toggleChecked(id) {
  const at = state.multi.indexOf(id);
  if (at >= 0) state.multi.splice(at, 1);
  else state.multi.push(id);
  if (at < 0) state.selectedId = id;
  renderAll();
  announce(state.multi.length + (state.multi.length === 1 ? " slide selected" : " slides selected"));
}

// Select every slide between the slide being edited and this one
function selectRange(id) {
  const from = getSlideIndex(state.selectedId);
  const to = getSlideIndex(id);
  if (from < 0 || to < 0) {
    selectSlide(id);
    return;
  }
  const low = Math.min(from, to);
  const high = Math.max(from, to);
  state.multi = guide.slides.slice(low, high + 1).map(function (slide) { return slide.id; });
  state.selectedId = id;
  renderAll();
  announce(state.multi.length + " slides selected");
}

// Shift+Up/Down grows or shrinks the selection one slide at a time
function extendSelection(step) {
  const index = getSlideIndex(state.selectedId) + step;
  const next = guide.slides[index];
  if (!next) return;
  if (!state.multi.length) state.multi = [state.selectedId];
  const at = state.multi.indexOf(next.id);
  if (at >= 0) state.multi.splice(state.multi.indexOf(state.selectedId), 1);
  else state.multi.push(next.id);
  state.selectedId = next.id;
  renderAll();
  const row = els.slideList.querySelector("[data-id=\"" + next.id + "\"] .slide-row__main");
  if (row) row.focus();
}

// Clear the selection, keeping the slide being edited
function clearChecked() {
  if (!state.multi.length) return;
  state.multi = [];
  renderSidebar();
}

// The selected slides, in guide order
function getCheckedSlides() {
  return guide.slides.filter(function (slide) { return state.multi.indexOf(slide.id) >= 0; });
}

// The bar at the top of the slide list while any slide is selected
function renderBulkBar() {
  let bar = document.getElementById("bulk-bar");
  if (!bar) {
    bar = createEl("div", "bulk-bar");
    bar.id = "bulk-bar";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "Selected slides");
    els.rail.querySelector(".rail__head").appendChild(bar);
  }
  state.multi = state.multi.filter(function (id) { return getSlideIndex(id) >= 0; });
  const checked = getCheckedSlides();
  bar.hidden = checked.length < 1;
  bar.textContent = "";
  if (bar.hidden) return;

  const allHidden = checked.every(function (slide) { return slide.hidden; });
  bar.appendChild(createEl("span", "bulk-bar__count", checked.length + " selected"));
  const actions = createEl("span", "bulk-bar__actions");
  if (checked.some(isMovable)) actions.appendChild(createIconButton("bulk-action", ICONS.duplicate, "Duplicate selected slides", "Duplicate", duplicateChecked));
  actions.appendChild(createIconButton("bulk-action", allHidden ? ICONS.eyeOff : ICONS.eye, allHidden ? "Show selected slides" : "Hide selected slides", allHidden ? "Show" : "Hide", hideChecked));
  actions.appendChild(createIconButton("bulk-action", ICONS.trash, "Delete selected slides", "Delete", deleteChecked));
  actions.appendChild(createIconButton("bulk-action", ICONS.close, "Clear selection", "Clear selection (Esc)", clearChecked));
  bar.appendChild(actions);
}

// Delete every selected slide after one confirm; one undo brings them all back
async function deleteChecked() {
  const checked = getCheckedSlides();
  if (!checked.length) return;
  const ok = await askToConfirm("Delete " + checked.length + (checked.length === 1 ? " slide?" : " slides?"), "", "Delete", true);
  if (!ok) return;
  recordChange();
  const first = getSlideIndex(checked[0].id);
  guide.slides = guide.slides.filter(function (slide) { return state.multi.indexOf(slide.id) < 0; });
  state.multi = [];
  const neighbor = guide.slides[Math.min(first, guide.slides.length - 1)];
  state.selectedId = neighbor ? neighbor.id : null;
  renderAll();
  const label = checked.length + (checked.length === 1 ? " slide deleted" : " slides deleted");
  showToast(label, "Undo", undo);
  announce(label + ". Press Ctrl+Z to undo.");
}

// Hide every selected slide, or show them all when they're all hidden already
function hideChecked() {
  const checked = getCheckedSlides();
  if (!checked.length) return;
  const hide = !checked.every(function (slide) { return slide.hidden; });
  recordChange();
  checked.forEach(function (slide) { slide.hidden = hide; });
  renderAll();
  announce(checked.length + (hide ? " slides hidden" : " slides shown"));
}

// Duplicate every selected step and overview, each right after itself, within the slide limit
function duplicateChecked() {
  const checked = getCheckedSlides().filter(isMovable);
  if (!checked.length) return;
  if (getContentCount() + checked.length > MAX_CONTENT_SLIDES) {
    showToast(CAP_MESSAGE);
    return;
  }
  recordChange();
  const copies = [];
  checked.slice().reverse().forEach(function (slide) {
    const copy = JSON.parse(JSON.stringify(slide));
    copy.id = makeId("s");
    guide.slides.splice(getSlideIndex(slide.id) + 1, 0, copy);
    copies.unshift(copy.id);
  });
  state.multi = copies;
  state.selectedId = copies[copies.length - 1];
  renderAll();
  announce(copies.length + " slides duplicated");
}

// Copy a step or overview right after itself
function duplicateSlide(id) {
  const slide = getSlide(id);
  if (!slide || !isMovable(slide)) return;
  if (getContentCount() >= MAX_CONTENT_SLIDES) {
    showToast(CAP_MESSAGE);
    return;
  }
  recordChange();
  const copy = JSON.parse(JSON.stringify(slide));
  copy.id = makeId("s");
  guide.slides.splice(getSlideIndex(id) + 1, 0, copy);
  state.selectedId = copy.id;
  renderAll();
  announce("Slide duplicated");
}

// Hide a slide from the guide, or show it again
function toggleHidden(id) {
  const slide = getSlide(id);
  if (!slide) return;
  recordChange();
  slide.hidden = !slide.hidden;
  renderAll();
  announce(slide.hidden ? "Slide hidden" : "Slide shown");
}

// Remove a slide after a quick confirm, with Undo in the toast
async function deleteSlide(id) {
  const index = getSlideIndex(id);
  if (index < 0) return;
  const ok = await askToConfirm("Delete this slide?", "", "Delete", true);
  if (!ok) return;
  recordChange();
  guide.slides.splice(index, 1);
  if (state.selectedId === id) {
    const neighbor = guide.slides[Math.min(index, guide.slides.length - 1)];
    state.selectedId = neighbor ? neighbor.id : null;
  }
  renderAll();
  showToast("Slide deleted", "Undo", undo);
  announce("Slide deleted. Press Ctrl+Z to undo.");
}

// Move a step or overview to a new position
function moveSlide(id, toIndex) {
  const from = getSlideIndex(id);
  const bounds = getMoveBounds();
  const to = Math.max(bounds.min, Math.min(bounds.max, toIndex));
  if (from < 0 || to === from || !isMovable(guide.slides[from])) return false;
  recordChange();
  const slide = guide.slides.splice(from, 1)[0];
  guide.slides.splice(to, 0, slide);
  renderAll();
  announce(getKindLabel(slide) + " moved to slide " + (to + 1));
  return true;
}

//----------------------------------
//  Drag to Reorder
//----------------------------------

// Start dragging a slide in the rail
function startDrag(event, id) {
  state.dragId = id;
  try {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", id);
  } catch (error) {
    // Some browsers don't allow setting drag data; the drag still works from state
  }
  window.requestAnimationFrame(function () {
    const row = els.slideList.querySelector("[data-id=\"" + id + "\"]");
    if (row) row.classList.add("slide-row--dragging");
  });
}

// Work out where a dragged slide would land and show the drop line
function dragOver(event, index) {
  if (!state.dragId) return;
  const rect = event.currentTarget.getBoundingClientRect();
  const after = event.clientY > rect.top + rect.height / 2;
  const from = getSlideIndex(state.dragId);
  let to = after ? index + 1 : index;
  if (to > from) to -= 1;
  const bounds = getMoveBounds();
  if (to < bounds.min || to > bounds.max) {
    showDropLine(-1);
    return;
  }
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  state.dropIndex = to;
  showDropLine(to === from ? -1 : index, after);
}

// Draw the purple line where a dragged slide will go
function showDropLine(index, after) {
  els.slideList.querySelectorAll(".slide-row__drop").forEach(function (line) { line.remove(); });
  if (index < 0) return;
  const row = els.slideList.children[index];
  if (!row) return;
  row.appendChild(createEl("span", after ? "slide-row__drop slide-row__drop--after" : "slide-row__drop"));
}

// Drop the dragged slide in its new place
function dropSlide(event) {
  if (!state.dragId || state.dropIndex < 0) return;
  event.preventDefault();
  const id = state.dragId;
  const to = state.dropIndex;
  endDrag();
  moveSlide(id, to);
}

// Clear the drag state
function endDrag() {
  state.dragId = null;
  state.dropIndex = -1;
  showDropLine(-1);
  els.slideList.querySelectorAll(".slide-row--dragging").forEach(function (row) { row.classList.remove("slide-row--dragging"); });
}

//----------------------------------
//  Add Slide Dialog
//----------------------------------

// Open the Add a slide dialog with the choices that fit this guide
function openAddDialog() {
  const full = getContentCount() >= MAX_CONTENT_SLIDES;
  if (full) return;
  els.addOptions.innerHTML = "";

  ADD_TYPES.forEach(function (type) {
    let why = "";
    let tip = "";
    if (full) {
      why = MAX_CONTENT_SLIDES + " of " + MAX_CONTENT_SLIDES + " used";
      tip = CAP_MESSAGE;
    }
    if (!why && (type.kind === "intro" || type.kind === "outro") && findKind(type.kind)) {
      why = "Already added";
      tip = "This guide already has " + (type.kind === "intro" ? "an Introduction" : "a Conclusion") + ".";
    }

    // aria-disabled (not disabled) so the tooltip still shows on hover
    const option = createButton("add-option", null, function () {
      if (why) return;
      els.addDialog.close();
      addSlide(type.kind);
    });
    if (why) {
      option.classList.add("add-option--unavailable");
      option.setAttribute("aria-disabled", "true");
      option.title = tip;
    }
    const top = createEl("span", "add-option__top");
    top.appendChild(createEl("span", "add-option__label", type.label));
    if (why) top.appendChild(createEl("span", "add-option__why", why));
    option.appendChild(top);
    option.appendChild(createEl("span", "add-option__desc", type.desc));
    els.addOptions.appendChild(option);
  });

  const at = getInsertIndex();
  if (at === 0) els.addWhere.textContent = "Steps and overviews are added at the start.";
  else els.addWhere.textContent = "Steps and overviews are added after " + getSlideName(guide.slides[at - 1], at) + ".";

  els.addDialog.showModal();
  const first = els.addOptions.querySelector(".add-option:not([aria-disabled])");
  if (first) first.focus();
}

//----------------------------------
//  Editor Panel
//----------------------------------

// Draw the selected slide in the main panel
function renderPanel() {
  const slide = getSelectedSlide();
  els.panel.innerHTML = "";
  syncSlideToAddress();

  if (!slide) {
    els.panel.appendChild(createEl("p", "caption", "This guide has no slides."));
    const add = createButton("link-button", "+ Add a slide", openAddDialog);
    add.style.alignSelf = "flex-start";
    els.panel.appendChild(add);
    return;
  }

  els.panel.classList.toggle("panel--wide", hasScreenshot(slide));
  els.panel.appendChild(createPanelHeader(slide));
  if (slide.kind === "intro" || slide.kind === "outro") renderCardEditor(slide);
  else if (slide.kind === "overview") renderOverviewEditor(slide);
  else renderStepEditor(slide);
}

// The header strip: "Slide 2 ·" then the slide type in purple, plus a Hidden tag
function createPanelHeader(slide) {
  const header = createEl("div", "panel__header");
  const label = createEl("p", "");
  label.style.margin = "0";
  label.appendChild(createEl("span", "panel__number", "Slide " + (getSlideIndex(slide.id) + 1) + " \u00B7 "));
  label.appendChild(createEl("span", "panel__kind", getKindLabel(slide)));
  header.appendChild(label);
  if (slide.hidden) header.appendChild(createEl("span", "tag", "Hidden"));
  return header;
}

// The big title field shared by the introduction, overview, and conclusion
function createTitleField(value, onInput) {
  const input = createEl("input", "title-field");
  input.placeholder = "Title";
  input.value = value;
  input.addEventListener("input", function () { onInput(input.value); });
  return withHiddenLabel("Title", input);
}

// Title, description, and the optional sections for the introduction or conclusion
function renderCardEditor(slide) {
  const isIntro = slide.kind === "intro";
  const content = createEl("div", "group");
  content.appendChild(createEl("h2", "caption", "Content"));
  content.appendChild(createTitleField(isIntro ? guide.title : slide.heading, function (value) {
    recordChange("title:" + slide.id);
    if (isIntro) guide.title = value;
    else slide.heading = value;
    renderSidebar();
  }));

  const body = createEl("textarea", "text-field");
  body.rows = 3;
  body.placeholder = "Description";
  body.value = slide.body;
  body.addEventListener("input", function () {
    recordChange("body:" + slide.id);
    slide.body = body.value;
  });
  content.appendChild(withHiddenLabel("Description", body));
  els.panel.appendChild(content);

  const optional = createEl("div", "group group--optional");
  optional.appendChild(createEl("h2", "caption", "Optional"));
  if (isIntro && slide.prerequisites.length) optional.appendChild(createPrerequisitesBox(slide));
  if (slide.callout) optional.appendChild(createNoteBox(slide, "section-box"));
  if (isIntro && slide.changelog.length) optional.appendChild(createChangelogBox(slide));

  const links = createEl("div", "add-links");
  if (isIntro && !slide.prerequisites.length) {
    links.appendChild(createButton("link-button", "+ Add prerequisites", function () {
      recordChange();
      slide.prerequisites = [""];
      renderPanel();
      focusInPanel(".prereq-input");
    }));
  }
  if (!slide.callout) links.appendChild(createButton("link-button", "+ Add note", function () { addNote(slide); }));
  if (isIntro && !slide.changelog.length) {
    links.appendChild(createButton("link-button", "+ Add changelog", function () {
      recordChange();
      slide.changelog = [{ date: getToday(), text: "First version" }];
      renderPanel();
      focusInPanel(".changelog-text");
    }));
  }
  if (links.children.length) optional.appendChild(links);
  els.panel.appendChild(optional);
}

// Today's date as YYYY-MM-DD
function getToday() {
  const now = new Date();
  return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
}

// A gray box with a bold heading and a Remove button
function createSectionBox(title, removeLabel, onRemove) {
  const box = createEl("section", "section-box");
  const head = createEl("div", "section-box__head");
  head.appendChild(createEl("h3", "section-box__title", title));
  const remove = createButton("quiet-button", "Remove", onRemove);
  remove.title = removeLabel;
  head.appendChild(remove);
  box.appendChild(head);
  return box;
}

// The Prerequisites list: one line per item, up to five
function createPrerequisitesBox(slide) {
  const box = createSectionBox("Prerequisites", "Remove prerequisites", function () {
    recordChange();
    slide.prerequisites = [];
    renderPanel();
  });

  slide.prerequisites.forEach(function (item, i) {
    const row = createEl("div", "list-row");
    row.appendChild(createEl("span", "list-row__bullet"));
    const input = createEl("input", "small-field small-field--grow prereq-input");
    input.value = item;
    input.placeholder = "Something readers need before starting";
    input.addEventListener("input", function () {
      recordChange("prereq:" + slide.id + ":" + i);
      slide.prerequisites[i] = input.value;
    });
    row.appendChild(withHiddenLabel("Prerequisite " + (i + 1), input, "small-field--grow"));
    row.lastChild.style.display = "flex";
    row.appendChild(createIconButton("remove-item", ICONS.close, "Remove item", "Remove item", function () {
      recordChange();
      slide.prerequisites.splice(i, 1);
      renderPanel();
    }));
    box.appendChild(row);
  });

  if (slide.prerequisites.length < MAX_PREREQUISITES) {
    const add = createButton("link-button", "+ Add item", function () {
      recordChange();
      slide.prerequisites.push("");
      renderPanel();
      const inputs = els.panel.querySelectorAll(".prereq-input");
      if (inputs.length) inputs[inputs.length - 1].focus();
    });
    add.style.alignSelf = "flex-start";
    box.appendChild(add);
  }
  return box;
}

// The Note box: type (Note, Caution, Warning) and text
function createNoteBox(slide, className) {
  const box = createSectionBox("Note", "Remove note", function () {
    recordChange();
    slide.callout = null;
    renderPanel();
  });
  box.className = className;

  const row = createEl("div", "list-row");
  row.style.alignItems = "flex-start";
  const kind = createSelect("small-field", CALLOUT_KINDS, slide.callout.kind);
  kind.addEventListener("change", function () {
    recordChange();
    slide.callout.kind = kind.value;
  });
  const text = createEl("textarea", "small-area note-text");
  text.rows = 2;
  text.placeholder = "Something readers should know";
  text.value = slide.callout.text;
  text.addEventListener("input", function () {
    recordChange("note:" + slide.id);
    slide.callout.text = text.value;
  });
  row.appendChild(withHiddenLabel("Note type", kind));
  const textLabel = withHiddenLabel("Note text", text);
  textLabel.style.flex = "1";
  textLabel.style.display = "flex";
  textLabel.style.flexDirection = "column";
  textLabel.classList.add("field");
  textLabel.appendChild(addCounter(text, MAX_NOTE));
  row.appendChild(textLabel);
  box.appendChild(row);
  return box;
}

// Add an empty note to a slide and put the cursor in it
function addNote(slide) {
  recordChange();
  slide.callout = { kind: "note", text: "" };
  renderPanel();
  focusInPanel(".note-text");
}

// The Changelog box: dated entries, newest first
function createChangelogBox(slide) {
  const box = createSectionBox("Changelog", "Remove changelog", function () {
    recordChange();
    slide.changelog = [];
    renderPanel();
  });

  slide.changelog.forEach(function (entry, i) {
    const row = createEl("div", "list-row");
    const date = createEl("input", "small-field small-field--date");
    date.type = "date";
    date.value = entry.date;
    date.addEventListener("change", function () {
      recordChange();
      entry.date = date.value;
    });
    const text = createEl("input", "small-field small-field--grow changelog-text");
    text.value = entry.text;
    text.placeholder = "What's different in this version";
    text.addEventListener("input", function () {
      recordChange("log:" + slide.id + ":" + i);
      entry.text = text.value;
    });
    row.appendChild(withHiddenLabel("Date", date));
    const textLabel = withHiddenLabel("Change", text);
    textLabel.style.flex = "1";
    textLabel.style.display = "flex";
    row.appendChild(textLabel);
    row.appendChild(createIconButton("remove-item", ICONS.close, "Remove entry", "Remove entry", function () {
      recordChange();
      slide.changelog.splice(i, 1);
      renderPanel();
    }));
    box.appendChild(row);
  });

  const add = createButton("link-button", "+ Add entry", function () {
    recordChange();
    slide.changelog.unshift({ date: getToday(), text: "" });
    renderPanel();
    focusInPanel(".changelog-text");
  });
  add.style.alignSelf = "flex-start";
  box.appendChild(add);
  return box;
}

// "Content", then the tool row and the screenshot with its numbered regions
function renderOverviewEditor(slide) {
  els.panel.appendChild(createEl("h2", "caption", "Content"));
  renderStageArea(slide);
}

// "Content", then the tool row and the screenshot with its hotspot and step card
function renderStepEditor(slide) {
  els.panel.appendChild(createEl("h2", "caption", "Content"));
  renderStageArea(slide);
}

// The tool row, the stage, and the hint under it, for steps and overviews
function renderStageArea(slide) {
  cleanSelection(slide);
  if (slide.imageId) els.panel.appendChild(state.tool === "crop" ? createCropRow(slide) : createToolRow(slide));
  const frame = createStage(slide);
  els.panel.appendChild(frame);
  if (slide.imageId && state.tool !== "crop") els.panel.appendChild(createViewBar());
  const stage = frame.querySelector(".stage");

  if (state.tool === "redact" || state.tool === "crop") return;
  if (slide.kind === "step" && slide.hotspot) placeStepCard(stage, slide);
  if (slide.kind === "overview" && state.selRegion !== null) placeRegionCard(stage, slide);
}
// Drop selections that point at boxes that no longer exist (after undo, say)
function cleanSelection(slide) {
  if (!slide.redactions) slide.redactions = [];
  if (state.selRegion !== null && !(slide.regions || [])[state.selRegion]) state.selRegion = null;
  if (state.selRedact !== null && !slide.redactions[state.selRedact]) state.selRedact = null;
}

// The screenshot area: an empty paste target, or the image with what sits on it
function createStage(slide) {
  const frame = createEl("div", "stage-frame");
  const stage = createEl("div", "stage");
  frame.appendChild(stage);

  if (!slide.imageId) {
    stage.classList.add("stage--empty");
    const empty = createEl("div", "stage__empty");
    empty.appendChild(createEl("p", "stage__empty-title", "Paste a screenshot"));
    const text = createEl("p", "stage__empty-text", "Press Ctrl+V, drop an image here, or ");
    text.appendChild(createButton("link-button", "choose a file", function () { els.fileInput.click(); }));
    empty.appendChild(text);
    stage.appendChild(empty);
    return frame;
  }

  const cropping = state.tool === "crop";
  const redacting = state.tool === "redact";
  const crop = cropping ? FULL_CROP : getCrop(slide);
  sizeStage(frame, stage, getSlideRatio(slide, cropping), cropping ? 1 : state.zoom);

  const img = createEl("img", "stage__image");
  img.src = images[slide.imageId].url;
  img.draggable = false;
  img.alt = "Screenshot for " + getKindLabel(slide);
  setCroppedImage(img, crop);
  img.addEventListener("load", function () {
    ensurePixelUrl(slide, img, stage);
    window.requestAnimationFrame(function () { useDisplayImage(img, slide.imageId); });
  }, { once: true });
  stage.appendChild(img);

  if (cropping) {
    addCropLayer(stage, slide);
    return frame;
  }
  stage.classList.toggle("stage--redact", redacting);

  if (slide.kind === "overview") {
    addRegionLayer(stage, slide);
  } else {
    img.classList.toggle("stage__image--clickable", !redacting);
    img.addEventListener("click", function (event) { if (state.tool !== "redact") placeHotspot(event, slide, img); });
    stage.tabIndex = 0;
    stage.setAttribute("role", "group");
    stage.setAttribute("aria-label", "Screenshot. Click to place the hotspot. Arrow keys move it, Shift+arrows move it further.");
    stage.addEventListener("keydown", function (event) { if (state.tool !== "redact") nudgeHotspot(event, slide, stage); });

    if (slide.hotspot) {
      const style = guide.hotspotStyle || "pulse";
      const spot = createEl("div", "hotspot hotspot--draggable hotspot--" + style);
      spot.title = "Drag to move, or click the screenshot and use the arrow keys";
      spot.style.left = slide.hotspot.x + "%";
      spot.style.top = slide.hotspot.y + "%";
      if (style === "pulse") spot.appendChild(createEl("span", "hotspot__ping"));
      spot.appendChild(createEl("span", "hotspot__ring"));
      if (style === "box") {
        spot.title = "Drag to move, or drag the corner to resize";
        spot.style.width = getBoxSize(slide.hotspot).w + "%";
        spot.style.height = getBoxSize(slide.hotspot).h + "%";
        const handle = createResizeHandle();
        handle.addEventListener("pointerdown", function (event) { startSpotResize(event, slide, stage); });
        spot.appendChild(handle);
      }
      spot.addEventListener("pointerdown", function (event) { startHotspotDrag(event, slide, stage, spot); });
      stage.appendChild(spot);
      if (!redacting) frame.appendChild(createStepCard(slide));
    }
  }

  addRedactLayer(stage, slide);
  return frame;
}

// The visible part of a slide's screenshot, in percent of the original (the whole image when it isn't cropped)
function getCrop(slide) {
  return slide.crop || FULL_CROP;
}

// Width divided by height of what the slide shows (or of the whole screenshot while cropping)
function getSlideRatio(slide, ignoreCrop) {
  const entry = images[slide.imageId];
  if (!entry || !entry.width || !entry.height) return 16 / 9;
  const crop = ignoreCrop ? FULL_CROP : getCrop(slide);
  return (entry.width * crop.w) / (entry.height * crop.h);
}

// Size the screenshot area to the image's shape inside the 16:9 frame, scaled by the zoom
function sizeStage(frame, stage, ratio, zoom) {
  stage.style.aspectRatio = String(ratio);
  if (ratio >= 16 / 9) {
    stage.style.width = (zoom * 100) + "%";
    stage.style.height = "auto";
  } else {
    stage.style.height = (zoom * 100) + "%";
    stage.style.width = "auto";
  }
  frame.classList.toggle("stage-frame--zoomed", zoom > 1);
}

// Show only the cropped part of the screenshot by scaling and shifting the image inside its area
function setCroppedImage(img, crop) {
  img.style.width = (100 / crop.w * 100) + "%";
  img.style.height = (100 / crop.h * 100) + "%";
  img.style.left = (-crop.x / crop.w * 100) + "%";
  img.style.top = (-crop.y / crop.h * 100) + "%";
}

// Swap in a copy of the screenshot scaled down in steps to its on-screen size and lightly sharpened, since one big browser downscale looks soft
async function useDisplayImage(img, imageId) {
  const entry = images[imageId];
  const width = Math.round(img.offsetWidth * (window.devicePixelRatio || 1) / 50) * 50;
  if (!entry || !width || entry.width < width * 1.15) return;
  entry.display = entry.display || {};
  if (!entry.display[width]) {
    entry.display[width] = (async function () {
      const bitmap = await decodeImage(entry.blob);
      const canvas = drawScaled(bitmap, width);
      if (bitmap.close) bitmap.close();
      sharpenCanvas(canvas, 0.35);
      const blob = await new Promise(function (resolve) { canvas.toBlob(resolve, "image/png"); });
      return URL.createObjectURL(blob);
    })().catch(function () { return ""; });
  }
  const url = await entry.display[width];
  if (url && img.isConnected) img.src = url;
}

// Light sharpening: push each pixel away from the average of its four neighbors
function sharpenCanvas(canvas, amount) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const source = ctx.getImageData(0, 0, w, h);
  const out = ctx.createImageData(w, h);
  const a = source.data;
  const b = out.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const up = y > 0 ? i - w * 4 : i;
      const down = y < h - 1 ? i + w * 4 : i;
      const left = x > 0 ? i - 4 : i;
      const right = x < w - 1 ? i + 4 : i;
      for (let c = 0; c < 3; c++) {
        const value = a[i + c] * (1 + 4 * amount) - amount * (a[up + c] + a[down + c] + a[left + c] + a[right + c]);
        b[i + c] = value < 0 ? 0 : value > 255 ? 255 : value;
      }
      b[i + 3] = a[i + 3];
    }
  }
  ctx.putImageData(out, 0, 0);
}

// The centered 16:9 part of an image, in percent (used once to keep older guides looking the same)
function getCoverCrop(width, height) {
  const rect = getCoverRect(width, height);
  return { x: round1(rect.x / width * 100), y: round1(rect.y / height * 100), w: round1(rect.w / width * 100), h: round1(rect.h / height * 100) };
}

// Guides made before Crop showed screenshots trimmed to 16:9; give those slides that trim as their crop so nothing moves
function migrateLayout() {
  if (guide.layout === LAYOUT_VERSION) return;
  guide.slides.forEach(function (slide) {
    const entry = slide.imageId ? images[slide.imageId] : null;
    if (!entry || slide.crop || !entry.width) return;
    if (Math.abs(entry.width / entry.height - 16 / 9) > 0.01) slide.crop = getCoverCrop(entry.width, entry.height);
  });
  guide.layout = LAYOUT_VERSION;
  if (db) saveGuide();
}
// The floating card with the step's Action, On what, Result, and note
function createStepCard(slide) {
  if (state.cardMin) return createStepChip(slide);
  const card = createEl("div", "step-card");
  card.setAttribute("role", "group");
  card.setAttribute("aria-label", getKindLabel(slide) + " text");
  const minimize = createIconButton("step-card__minimize", ICONS.minus, "Minimize step card", "Minimize step card", function () { setCardMin(true); });
  card.appendChild(minimize);
  const body = createEl("div", "step-card__body");

  const action = createSelect("field__control", ACTIONS, slide.action);
  const obj = createEl("input", "field__control step-obj");
  const objField = createField(getAction(slide.action).field, obj);
  obj.value = slide.obj;
  obj.placeholder = getAction(slide.action).placeholder;

  const tail = createEl("input", "field__control");
  tail.value = slide.tail;
  tail.placeholder = "What happens next";

  action.addEventListener("change", function () {
    recordChange();
    slide.action = action.value;
    objField.querySelector(".field__label").textContent = getAction(slide.action).field;
    obj.placeholder = getAction(slide.action).placeholder;
    renderSidebar();
  });
  obj.addEventListener("input", function () {
    recordChange("obj:" + slide.id);
    slide.obj = obj.value;
    renderSidebar();
  });
  tail.addEventListener("input", function () {
    recordChange("tail:" + slide.id);
    slide.tail = tail.value;
    renderSidebar();
  });

  body.appendChild(createField("Action", action));
  objField.appendChild(addCounter(obj, MAX_TARGET));
  body.appendChild(objField);
  const tailField = createField("Result", tail, "(optional)");
  tailField.appendChild(addCounter(tail, MAX_RESULT));
  body.appendChild(tailField);

  if (slide.callout) {
    body.appendChild(createNoteBox(slide, "step-note"));
  } else {
    const add = createButton("link-button", "+ Add note", function () { addNote(slide); });
    add.style.alignSelf = "flex-start";
    body.appendChild(add);
  }

  card.appendChild(body);
  return card;
}

// The minimized step card: a small chip beside the hotspot that opens the card again
function createStepChip(slide) {
  const card = createEl("div", "step-card step-card--chip");
  const button = createButton("chip__button", "", function () { setCardMin(false); });
  button.setAttribute("aria-label", "Expand step card");
  button.title = "Expand step card";
  button.appendChild(createEl("span", "card-pill__dot"));
  button.appendChild(document.createTextNode(getKindLabel(slide)));
  card.appendChild(button);
  return card;
}

// Whether the step card was minimized on this slide before a refresh
function isCardMinSaved(slideId) {
  try {
    return !!slideId && sessionStorage.getItem(CARD_MIN_KEY) === slideId;
  } catch (error) {
    return false;
  }
}

// Minimize or expand the step card, keeping focus on its toggle
function setCardMin(value) {
  state.cardMin = value;
  try {
    if (value) sessionStorage.setItem(CARD_MIN_KEY, state.selectedId);
    else sessionStorage.removeItem(CARD_MIN_KEY);
  } catch (error) {
    // Storage can be unavailable; the card just opens expanded after a refresh
  }
  renderPanel();
  focusInPanel(value ? ".chip__button" : ".step-card__minimize");
}

// Set the hotspot where the screenshot was clicked
function placeHotspot(event, slide, img) {
  const rect = img.parentElement.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * 100;
  const y = (event.clientY - rect.top) / rect.height * 100;
  const isNew = !slide.hotspot;
  recordChange();
  slide.hotspot = clampSpot(x, y, img.parentElement, slide.hotspot);
  renderAll();
  focusInPanel(isNew ? ".step-obj" : ".stage");
  announce(isNew ? "Hotspot placed" : "Hotspot moved. Arrow keys move it further.");
}

// Keep the whole hotspot inside the screenshot, rounded to one decimal
function clampSpot(x, y, stage, current) {
  const isBox = guide.hotspotStyle === "box";
  const size = getBoxSize(current);
  const marginX = isBox ? size.w / 2 : (stage.clientWidth ? HOTSPOT_RADIUS / stage.clientWidth * 100 : 0);
  const marginY = isBox ? size.h / 2 : (stage.clientHeight ? HOTSPOT_RADIUS / stage.clientHeight * 100 : 0);
  const clamp = function (value, margin) { return Math.round(Math.max(margin, Math.min(100 - margin, value)) * 10) / 10; };
  const spot = { x: clamp(x, marginX), y: clamp(y, marginY) };
  if (current && current.w) {
    spot.w = current.w;
    spot.h = current.h;
  }
  return spot;
}

// The Box style's size in percent, with the default for hotspots that were never resized
function getBoxSize(spot) {
  return { w: (spot && spot.w) || HOTSPOT_BOX.w, h: (spot && spot.h) || HOTSPOT_BOX.h };
}

// Move the hotspot on screen without redrawing the panel
function showHotspotAt(stage, slide) {
  const spot = stage.querySelector(".hotspot");
  if (!spot) return;
  spot.style.left = slide.hotspot.x + "%";
  spot.style.top = slide.hotspot.y + "%";
  if (guide.hotspotStyle === "box") {
    spot.style.width = getBoxSize(slide.hotspot).w + "%";
    spot.style.height = getBoxSize(slide.hotspot).h + "%";
  }
  placeStepCard(stage, slide);
}

// Start dragging the hotspot to a new spot
function startHotspotDrag(event, slide, stage, spot) {
  if (event.button !== 0) return;
  event.preventDefault();
  spot.setPointerCapture(event.pointerId);
  spot.classList.add("hotspot--dragging");
  state.dragSpot = { slide: slide, stage: stage, start: { x: slide.hotspot.x, y: slide.hotspot.y } };
  spot.addEventListener("pointermove", dragHotspot);
  spot.addEventListener("pointerup", endHotspotDrag, { once: true });
  spot.addEventListener("pointercancel", endHotspotDrag, { once: true });
}

// Follow the pointer while dragging the hotspot
function dragHotspot(event) {
  const drag = state.dragSpot;
  if (!drag) return;
  const rect = drag.stage.getBoundingClientRect();
  drag.slide.hotspot = clampSpot((event.clientX - rect.left) / rect.width * 100, (event.clientY - rect.top) / rect.height * 100, drag.stage, drag.slide.hotspot);
  showHotspotAt(drag.stage, drag.slide);
}

// Drop the hotspot and save the move as one undo step
function endHotspotDrag(event) {
  const drag = state.dragSpot;
  const spot = event.currentTarget;
  spot.removeEventListener("pointermove", dragHotspot);
  spot.classList.remove("hotspot--dragging");
  state.dragSpot = null;
  if (!drag) return;
  const end = drag.slide.hotspot;
  drag.stage.focus();
  if (end.x === drag.start.x && end.y === drag.start.y) return;
  drag.slide.hotspot = drag.start;
  recordChange();
  drag.slide.hotspot = end;
  renderSidebar();
  announce("Hotspot moved");
}

// Arrow keys on the focused screenshot move the hotspot; Shift moves it further
function nudgeHotspot(event, slide, stage) {
  const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const move = moves[event.key];
  if (!move || event.target !== stage || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  event.stopPropagation();
  const step = event.shiftKey ? NUDGE_STEP_BIG : NUDGE_STEP;
  recordChange("nudge:" + slide.id);
  if (!slide.hotspot) {
    slide.hotspot = { x: 50, y: 50 };
    renderPanel();
    els.panel.querySelector(".stage").focus();
    renderSidebar();
    announce("Hotspot placed in the center");
    return;
  }
  if (event.shiftKey && guide.hotspotStyle === "box") {
    slide.hotspot = resizeBoxSpot(slide.hotspot, move[0] * BOX_KEY_STEP, move[1] * BOX_KEY_STEP);
  } else {
    slide.hotspot = clampSpot(slide.hotspot.x + move[0] * step, slide.hotspot.y + move[1] * step, stage, slide.hotspot);
  }
  showHotspotAt(stage, slide);
  renderSidebar();
}

// Grow or shrink a Box hotspot from its bottom-right corner, keeping its top-left corner in place
function resizeBoxSpot(spot, dw, dh) {
  const size = getBoxSize(spot);
  const left = spot.x - size.w / 2;
  const top = spot.y - size.h / 2;
  const w = round1(Math.max(BOX_MIN, Math.min(100 - left, size.w + dw)));
  const h = round1(Math.max(BOX_MIN, Math.min(100 - top, size.h + dh)));
  return { x: round1(left + w / 2), y: round1(top + h / 2), w: w, h: h };
}

// Start resizing a Box hotspot by its corner handle
function startSpotResize(event, slide, stage) {
  if (event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  const handle = event.currentTarget;
  handle.setPointerCapture(event.pointerId);
  const rect = stage.getBoundingClientRect();
  const start = Object.assign({}, slide.hotspot);
  const startX = event.clientX;
  const startY = event.clientY;
  const snapshot = takeSnapshot();

  const move = function (moveEvent) {
    const dw = (moveEvent.clientX - startX) / rect.width * 100;
    const dh = (moveEvent.clientY - startY) / rect.height * 100;
    slide.hotspot = resizeBoxSpot(start, dw, dh);
    showHotspotAt(stage, slide);
  };
  const end = function () {
    handle.removeEventListener("pointermove", move);
    const changed = slide.hotspot.w !== start.w || slide.hotspot.h !== start.h || slide.hotspot.x !== start.x || slide.hotspot.y !== start.y;
    if (changed) {
      pushHistory(snapshot);
      renderSidebar();
    }
    stage.focus();
  };
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", end, { once: true });
  handle.addEventListener("pointercancel", end, { once: true });
}

// Put the step card beside its hotspot the same way the viewer does
function placeStepCard(stage, slide) {
  window.requestAnimationFrame(function () {
    const frame = stage.parentElement;
    const card = frame ? frame.querySelector(".step-card") : null;
    if (!card || !slide.hotspot) return;
    const area = getFrameArea(frame, stage);
    const box = getFrameBox(slide.hotspot, area);
    const prefer = getStickySide(slide, area, card.offsetWidth, card.offsetHeight);
    const place = getCardPlacement(box, area.width, area.height, card.offsetWidth, card.offsetHeight, "auto", CARD_GAP, prefer);
    card.style.left = place.left + "px";
    card.style.top = place.top + "px";
  });
}

// Turn a hotspot into its anchor box in frame pixels
function getFrameBox(spot, area) {
  const anchor = getHotspotAnchor(spot);
  return {
    x1: area.left + anchor.x1 / 100 * area.stageW, y1: area.top + anchor.y1 / 100 * area.stageH,
    x2: area.left + anchor.x2 / 100 * area.stageW, y2: area.top + anchor.y2 / 100 * area.stageH
  };
}

// The side the previous visible step's card used, when its hotspot was close by (the same rule as the viewer)
function getStickySide(slide, area, cardWidth, cardHeight) {
  const visible = guide.slides.filter(function (item) { return !item.hidden; });
  const index = visible.indexOf(slide);
  const prev = visible[index - 1];
  if (index < 1 || !prev || prev.kind !== "step" || !isNearSpot(prev.hotspot, slide.hotspot)) return null;
  const prefer = getStickySide(prev, area, cardWidth, cardHeight);
  return getCardPlacement(getFrameBox(prev.hotspot, area), area.width, area.height, cardWidth, cardHeight, "auto", CARD_GAP, prefer).side;
}

// Whether two hotspots sit within about 15% of the screenshot of each other
function isNearSpot(a, b) {
  if (!a || !b) return false;
  return Math.abs(a.x - b.x) <= 15 && Math.abs(a.y - b.y) <= 15;
}

// Where the screenshot sits inside its frame, and how big the frame's content is (larger when zoomed in)
function getFrameArea(frame, stage) {
  return {
    left: stage.offsetLeft,
    top: stage.offsetTop,
    stageW: stage.offsetWidth,
    stageH: stage.offsetHeight,
    width: Math.max(frame.clientWidth, stage.offsetLeft + stage.offsetWidth),
    height: Math.max(frame.clientHeight, stage.offsetTop + stage.offsetHeight)
  };
}
// The area the card sits beside: the hotspot's point, or the whole box for the Box style (same as the viewer)
function getHotspotAnchor(spot) {
  if (guide.hotspotStyle !== "box") return { x1: spot.x, y1: spot.y, x2: spot.x, y2: spot.y };
  const size = getBoxSize(spot);
  return { x1: spot.x - size.w / 2, y1: spot.y - size.h / 2, x2: spot.x + size.w / 2, y2: spot.y + size.h / 2 };
}

// Work out which side of the anchor the card fits on, and where (the same rules as the viewer)
function getCardPlacement(box, width, height, cardWidth, cardHeight, place, gap, prefer) {
  const clamp = function (value, min, max) { return Math.max(min, Math.min(max, value)); };
  const cx = (box.x1 + box.x2) / 2;
  const cy = (box.y1 + box.y2) / 2;
  const fits = {
    below: box.y2 + gap + cardHeight <= height - CARD_MARGIN,
    above: box.y1 - gap - cardHeight >= CARD_MARGIN,
    right: box.x2 + gap + cardWidth <= width - CARD_MARGIN,
    left: box.x1 - gap - cardWidth >= CARD_MARGIN
  };
  const yPercent = cy / height * 100;
  let side = place && place !== "auto" ? place : null;
  if (!side && prefer && fits[prefer]) side = prefer;
  if (!side) {
    const order = yPercent > 28 && yPercent < 72
      ? (cx < width / 2 ? ["right", "left", "below", "above"] : ["left", "right", "below", "above"])
      : (yPercent <= 28 ? ["below", "above", "right", "left"] : ["above", "below", "right", "left"]);
    side = order.find(function (option) { return fits[option]; });
  }
  const maxTop = Math.max(CARD_MARGIN, height - cardHeight - CARD_MARGIN);
  const maxLeft = Math.max(CARD_MARGIN, width - cardWidth - CARD_MARGIN);
  if (!side) return { side: null, left: clamp(box.x1 + CARD_MARGIN, CARD_MARGIN, maxLeft), top: clamp(box.y1 + CARD_MARGIN, CARD_MARGIN, maxTop) };
  if (side === "below" || side === "above") {
    return {
      side: side,
      left: clamp(cx - cardWidth / 2, CARD_MARGIN, maxLeft),
      top: clamp(side === "below" ? box.y2 + gap : box.y1 - gap - cardHeight, CARD_MARGIN, maxTop)
    };
  }
  return {
    side: side,
    left: clamp(side === "right" ? box.x2 + gap : box.x1 - gap - cardWidth, CARD_MARGIN, maxLeft),
    top: clamp(cy - cardHeight / 2, CARD_MARGIN, maxTop)
  };
}

// Redraw the sidebar and the panel
function renderAll() {
  renderSidebar();
  renderPanel();
}

//----------------------------------
//  Tools
//----------------------------------

// The tool row: Hotspot or Region, then Redact, then Replace and Remove for the screenshot
function createToolRow(slide) {
  const row = createEl("div", "tool-row");
  const tools = createEl("div", "tools");
  tools.setAttribute("role", "group");
  tools.setAttribute("aria-label", "Tools");

  const base = slide.kind === "overview"
    ? { key: "region", label: "Region", tip: "Mark areas to point out", glyph: "region" }
    : { key: "hotspot", label: "Hotspot", tip: "Mark where the action happens", glyph: "hotspot-" + (guide.hotspotStyle || "pulse") };
  tools.appendChild(createToolSplit(slide, base, state.tool === "base", function () { setTool("base"); }));
  tools.appendChild(createToolSplit(slide, { key: "redact", label: "Redact", tip: "Hide sensitive information", glyph: "redact-" + state.redactKind }, state.tool === "redact", function () {
    setTool(state.tool === "redact" ? "base" : "redact");
  }));
  const cropButton = createButton("tool tool--plain", "", function () { startCrop(slide); });
  cropButton.title = "Crop the screenshot";
  cropButton.innerHTML = ICONS.crop;
  cropButton.appendChild(document.createTextNode("Crop"));
  tools.appendChild(cropButton);
  row.appendChild(tools);

  const actions = createEl("div", "tool-row__actions");
  const replace = createButton("quiet-button", "Replace image", function () { els.fileInput.click(); });
  const remove = createButton("quiet-button", "Remove image", function () { removeScreenshot(slide); });
  remove.setAttribute("aria-label", "Remove screenshot");
  replace.setAttribute("aria-label", "Replace screenshot");
  actions.appendChild(replace);
  actions.appendChild(remove);
  row.appendChild(actions);
  return row;
}

// One split button: the tool itself, and a small arrow that opens its menu
function createToolSplit(slide, def, isOn, onPick) {
  const split = createEl("div", "tool-split");
  const main = createButton("tool tool--split" + (isOn ? " tool--on" : ""), "", onPick);
  main.setAttribute("aria-pressed", String(isOn));
  main.title = def.tip;
  main.appendChild(createEl("span", "tool__glyph tool__glyph--" + def.glyph));
  main.appendChild(document.createTextNode(def.label));

  const isOpen = state.openMenu === def.key;
  const more = createButton("tool tool__more" + (isOn ? " tool--on" : ""), "", function (event) {
    event.stopPropagation();
    state.openMenu = isOpen ? null : def.key;
    renderPanel();
    if (state.openMenu) focusInPanel(".tool-menu button:not(:disabled)");
  });
  more.setAttribute("aria-label", def.label + " options");
  more.setAttribute("aria-expanded", String(isOpen));
  more.dataset.menu = def.key;
  more.innerHTML = ICONS.chevronDown;
  split.appendChild(main);
  split.appendChild(more);
  if (isOpen) split.appendChild(createToolMenu(slide, def.key));
  return split;
}

// Switch between the slide's main tool and Redact
function setTool(tool) {
  state.tool = tool;
  state.openMenu = null;
  state.selRegion = null;
  state.selRedact = null;
  renderPanel();
}

// The menu under a tool's arrow
function createToolMenu(slide, key) {
  const menu = createEl("div", "tool-menu");
  menu.setAttribute("role", "menu");
  menu.addEventListener("click", function (event) { event.stopPropagation(); });
  menu.addEventListener("keydown", function (event) { moveInMenu(event, menu, key); });

  const addItem = function (label, glyph, checked, disabled, onPick) {
    const item = createButton("tool-menu__item", "", onPick);
    item.setAttribute("role", checked === null ? "menuitem" : "menuitemradio");
    if (checked !== null) item.setAttribute("aria-checked", String(checked));
    item.disabled = disabled;
    item.appendChild(createEl("span", "tool__glyph tool__glyph--" + glyph));
    item.appendChild(createEl("span", "tool-menu__label", label));
    item.appendChild(createEl("span", "tool-menu__check", checked ? "✓" : ""));
    menu.appendChild(item);
  };

  if (key === "hotspot") {
    menu.appendChild(createEl("span", "tool-menu__title", "Hotspot style, whole guide"));
    HOTSPOT_STYLES.forEach(function (style) {
      addItem(style.label, "hotspot-" + style.key, guide.hotspotStyle === style.key, false, function () { setHotspotStyle(style.key); });
    });
  } else if (key === "region") {
    const full = slide.regions.length >= MAX_REGIONS;
    menu.appendChild(createEl("span", "tool-menu__title", "Regions, " + slide.regions.length + " of " + MAX_REGIONS + " used"));
    addItem(full ? "Add region (6 of 6 used)" : "Add region", "region", null, full, function () { addRegion(slide); });
    addItem("Clear all regions", "clear", null, !slide.regions.length, function () { clearRegions(slide); });
  } else {
    menu.appendChild(createEl("span", "tool-menu__title", "Redaction type"));
    REDACT_KINDS.forEach(function (kind) {
      addItem(kind.label, "redact-" + kind.key, state.redactKind === kind.key, false, function () { setRedactKind(slide, kind.key); });
    });
  }
  return menu;
}

// Up and Down move between menu items; Escape closes the menu
function moveInMenu(event, menu, key) {
  const items = Array.prototype.slice.call(menu.querySelectorAll("button:not(:disabled)"));
  const at = items.indexOf(document.activeElement);
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    event.stopPropagation();
    const next = items[(at + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length];
    if (next) next.focus();
  } else if (event.key === "Escape") {
    event.stopPropagation();
    closeToolMenu(true, key);
  }
}

// Close an open tool menu, optionally putting focus back on its arrow
function closeToolMenu(refocus, key) {
  if (!state.openMenu) return;
  const open = key || state.openMenu;
  state.openMenu = null;
  renderPanel();
  if (refocus) focusInPanel("[data-menu=\"" + open + "\"]");
}

// Change the hotspot style for the whole guide
function setHotspotStyle(style) {
  state.openMenu = null;
  state.tool = "base";
  if (guide.hotspotStyle === style) {
    renderPanel();
    return;
  }
  recordChange();
  guide.hotspotStyle = style;
  renderAll();
  announce("Hotspot style: " + style);
}

// Pick Pixelate or Solid box; a selected redaction switches too
function setRedactKind(slide, kind) {
  state.redactKind = kind;
  state.openMenu = null;
  const selected = state.tool === "redact" && state.selRedact !== null ? slide.redactions[state.selRedact] : null;
  state.tool = "redact";
  if (selected && selected.kind !== kind) {
    recordChange();
    selected.kind = kind;
    renderAll();
    focusInPanel(".redact-box--selected");
    return;
  }
  renderPanel();
}

// Take the screenshot off, along with what was placed on it; the slide's text stays
async function removeScreenshot(slide) {
  const ok = await askToConfirm("Remove this screenshot?", "", "Remove", true);
  if (!ok) return;
  recordChange();
  slide.imageId = "";
  slide.crop = null;
  slide.redactions = [];
  if (slide.kind === "step") slide.hotspot = null;
  else slide.regions = [];
  state.tool = "base";
  state.selRegion = null;
  state.selRedact = null;
  renderAll();
  showToast("Screenshot removed", "Undo", undo);
}

//----------------------------------
//  Crop and Zoom
//----------------------------------

// The view size bar under the screenshot: minus, the current level (click to reset), plus. Editing only.
function createViewBar() {
  const bar = createEl("div", "view-bar");
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Zoom");
  const at = Math.max(0, ZOOM_LEVELS.findIndex(function (level) { return level.value === state.zoom; }));
  const setLevel = function (index) {
    state.zoom = ZOOM_LEVELS[index].value;
    renderPanel();
    announce("Zoom " + ZOOM_LEVELS[index].label);
  };

  const icon = createEl("span", "view-bar__icon");
  icon.innerHTML = ICONS.zoom;
  const minus = createIconButton("view-bar__button", ICONS.minus, "Zoom out", "Zoom out", function () { setLevel(at - 1); });
  minus.disabled = at === 0;
  const level = createButton("view-bar__level", ZOOM_LEVELS[at].label, function () { setLevel(0); });
  level.title = "Reset to 100%";
  level.setAttribute("aria-label", "Zoom " + ZOOM_LEVELS[at].label + ". Reset to 100%");
  const plus = createIconButton("view-bar__button", ICONS.plus, "Zoom in", "Zoom in", function () { setLevel(at + 1); });
  plus.disabled = at === ZOOM_LEVELS.length - 1;

  bar.appendChild(icon);
  bar.appendChild(minus);
  bar.appendChild(level);
  bar.appendChild(plus);
  return bar;
}

// Start cropping: show the whole screenshot with the current crop box over it
function startCrop(slide) {
  state.tool = "crop";
  state.openMenu = null;
  state.selRegion = null;
  state.selRedact = null;
  state.cropDraft = Object.assign({}, getCrop(slide));
  renderPanel();
  focusInPanel(".crop-box");
}

// The tool row while cropping: a short hint, then Reset, Cancel, and Apply
function createCropRow(slide) {
  const row = createEl("div", "tool-row tool-row--crop");
  row.appendChild(createEl("span", "tool-row__hint", "Drag the edges or corners to crop."));
  const actions = createEl("div", "tool-row__actions");
  const reset = createButton("quiet-button", "Reset", function () {
    state.cropDraft = Object.assign({}, FULL_CROP);
    renderPanel();
    focusInPanel(".crop-box");
  });
  reset.title = "Show the whole screenshot";
  actions.appendChild(reset);
  actions.appendChild(createButton("button button--secondary button--small", "Cancel", cancelCrop));
  actions.appendChild(createButton("button button--primary button--small", "Apply", function () { applyCrop(slide); }));
  row.appendChild(actions);
  return row;
}

// Leave cropping without changing anything
function cancelCrop() {
  state.tool = "base";
  state.cropDraft = null;
  renderPanel();
  focusInPanel(".stage");
}

// Draw the crop box with its eight handles and thirds lines
function addCropLayer(stage, slide) {
  stage.classList.add("stage--crop");
  const box = createEl("div", "crop-box");
  box.tabIndex = 0;
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", "Crop area. Arrow keys move it, Shift+arrows resize it. Enter applies, Escape cancels.");
  setBoxStyle(box, state.cropDraft);
  box.appendChild(createEl("span", "crop-box__thirds"));
  ["n", "e", "s", "w"].forEach(function (edge) {
    const strip = createEl("span", "crop-edge crop-edge--" + edge);
    strip.dataset.edge = edge;
    box.appendChild(strip);
  });
  ["nw", "n", "ne", "e", "se", "s", "sw", "w"].forEach(function (edge) {
    const handle = createEl("span", "crop-handle crop-handle--" + edge);
    handle.dataset.edge = edge;
    box.appendChild(handle);
  });
  box.addEventListener("pointerdown", function (event) { startCropDrag(event, stage, box); });
  box.addEventListener("keydown", function (event) { handleCropKey(event, slide, box); });
  stage.appendChild(box);
}

// Keep the crop box inside the screenshot and no smaller than the minimum
function clampCrop(box) {
  const w = Math.max(CROP_MIN, Math.min(100, box.w));
  const h = Math.max(CROP_MIN, Math.min(100, box.h));
  return { x: round1(Math.max(0, Math.min(100 - w, box.x))), y: round1(Math.max(0, Math.min(100 - h, box.y))), w: round1(w), h: round1(h) };
}

// Work out the crop box after dragging one edge or corner by dx, dy (percent)
function resizeCrop(start, edge, dx, dy) {
  let x1 = start.x;
  let y1 = start.y;
  let x2 = start.x + start.w;
  let y2 = start.y + start.h;
  if (edge.indexOf("w") >= 0) x1 = Math.max(0, Math.min(x2 - CROP_MIN, x1 + dx));
  if (edge.indexOf("e") >= 0) x2 = Math.min(100, Math.max(x1 + CROP_MIN, x2 + dx));
  if (edge.indexOf("n") >= 0) y1 = Math.max(0, Math.min(y2 - CROP_MIN, y1 + dy));
  if (edge.indexOf("s") >= 0) y2 = Math.min(100, Math.max(y1 + CROP_MIN, y2 + dy));
  return { x: round1(x1), y: round1(y1), w: round1(x2 - x1), h: round1(y2 - y1) };
}

// Drag a handle to resize the crop box, or drag inside it to move it
function startCropDrag(event, stage, box) {
  if (event.button !== 0) return;
  event.preventDefault();
  box.focus({ preventScroll: true });
  const edge = event.target.dataset.edge || "";
  const start = Object.assign({}, state.cropDraft);
  const startPoint = getStagePoint(event, stage);
  box.setPointerCapture(event.pointerId);

  const move = function (moveEvent) {
    const point = getStagePoint(moveEvent, stage);
    const dx = point.x - startPoint.x;
    const dy = point.y - startPoint.y;
    state.cropDraft = edge ? resizeCrop(start, edge, dx, dy) : clampCrop({ x: start.x + dx, y: start.y + dy, w: start.w, h: start.h });
    setBoxStyle(box, state.cropDraft);
  };
  const end = function () {
    box.removeEventListener("pointermove", move);
  };
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerup", end, { once: true });
  box.addEventListener("pointercancel", end, { once: true });
}

// Keyboard on the crop box: arrows move it, Shift+arrows resize it, Enter applies, Escape cancels
function handleCropKey(event, slide, box) {
  const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const move = moves[event.key];
  if (event.key === "Enter") {
    event.preventDefault();
    applyCrop(slide);
  } else if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    cancelCrop();
  } else if (move) {
    event.preventDefault();
    event.stopPropagation();
    const draft = state.cropDraft;
    state.cropDraft = event.shiftKey
      ? resizeCrop(draft, "se", move[0], move[1])
      : clampCrop({ x: draft.x + move[0], y: draft.y + move[1], w: draft.w, h: draft.h });
    setBoxStyle(box, state.cropDraft);
  }
}

// Save the crop and move the hotspot, regions, and redactions so they stay on the same spot of the screenshot
function applyCrop(slide) {
  const before = getCrop(slide);
  const draft = state.cropDraft;
  const isFull = draft.x <= 0.5 && draft.y <= 0.5 && draft.w >= 99.5 && draft.h >= 99.5;
  const after = isFull ? FULL_CROP : draft;
  state.tool = "base";
  state.cropDraft = null;
  if (["x", "y", "w", "h"].every(function (key) { return Math.abs(before[key] - after[key]) < 0.05; })) {
    renderPanel();
    return;
  }

  recordChange();
  slide.crop = isFull ? null : Object.assign({}, after);
  if (slide.hotspot) slide.hotspot = remapSpot(slide.hotspot, before, after);
  if (slide.regions) slide.regions = slide.regions.map(function (region) { return Object.assign(region, remapBox(region, before, after)); });
  slide.redactions = (slide.redactions || []).map(function (box) { return Object.assign(box, remapBox(box, before, after)); });
  renderAll();
  focusInPanel(".stage");
  announce("Screenshot cropped");
}

// Move a point from one crop's percent space to another's
function remapValue(value, fromStart, fromSize, toStart, toSize) {
  return (fromStart + value / 100 * fromSize - toStart) / toSize * 100;
}

// Move the hotspot into the new crop, keeping it inside the image
function remapSpot(spot, before, after) {
  const clamp = function (value) { return round1(Math.max(1, Math.min(99, value))); };
  const next = {
    x: clamp(remapValue(spot.x, before.x, before.w, after.x, after.w)),
    y: clamp(remapValue(spot.y, before.y, before.h, after.y, after.h))
  };
  if (spot.w) {
    next.w = round1(Math.max(BOX_MIN, Math.min(100, spot.w * before.w / after.w)));
    next.h = round1(Math.max(BOX_MIN, Math.min(100, spot.h * before.h / after.h)));
  }
  return next;
}

// Move a box into the new crop, trimming it to fit (nothing is removed)
function remapBox(box, before, after) {
  const x1 = remapValue(box.x, before.x, before.w, after.x, after.w);
  const y1 = remapValue(box.y, before.y, before.h, after.y, after.h);
  const x2 = remapValue(box.x + box.w, before.x, before.w, after.x, after.w);
  const y2 = remapValue(box.y + box.h, before.y, before.h, after.y, after.h);
  const left = Math.max(0, Math.min(100 - BOX_MIN, x1));
  const top = Math.max(0, Math.min(100 - BOX_MIN, y1));
  const right = Math.min(100, Math.max(left + BOX_MIN, x2));
  const bottom = Math.min(100, Math.max(top + BOX_MIN, y2));
  return { x: round1(left), y: round1(top), w: round1(right - left), h: round1(bottom - top) };
}

//----------------------------------
//  Boxes (regions and redactions)
//----------------------------------

// Region and redaction boxes share drawing, moving, resizing, and keyboard handling
const BOX_KINDS = {
  region: { list: function (slide) { return slide.regions; }, max: MAX_REGIONS, sel: "selRegion", boxClass: "region-box", noun: "Region" },
  redact: { list: function (slide) { return slide.redactions; }, max: MAX_REDACTIONS, sel: "selRedact", boxClass: "redact-box", noun: "Redaction" }
};

// Drop a new region in the middle of the screenshot and select it
function addRegion(slide) {
  if (slide.regions.length >= MAX_REGIONS) return;
  recordChange();
  slide.regions.push({ x: 40, y: 38, w: 20, h: 24, name: "", description: "" });
  state.tool = "base";
  state.selRegion = slide.regions.length - 1;
  state.openMenu = null;
  renderAll();
  focusInPanel(".region-box--selected");
  announce("Region " + slide.regions.length + " added. Arrow keys move it, Shift+arrows resize it.");
}

// Remove every region, with Undo in the toast
function clearRegions(slide) {
  if (!slide.regions.length) return;
  recordChange();
  slide.regions = [];
  state.selRegion = null;
  state.openMenu = null;
  renderAll();
  showToast("Regions cleared", "Undo", undo);
}

// Remove one region or redaction; the regions after it move up a number
function removeBox(slide, kind, index) {
  const cfg = BOX_KINDS[kind];
  recordChange();
  cfg.list(slide).splice(index, 1);
  state[cfg.sel] = null;
  renderAll();
  focusInPanel(".stage");
  announce(cfg.noun + " " + (index + 1) + " removed");
}

// Draw the region boxes on an overview's screenshot
function addRegionLayer(stage, slide) {
  const active = state.tool !== "redact";
  stage.classList.add("stage--regions");
  stage.classList.toggle("stage--full", slide.regions.length >= MAX_REGIONS);
  stage.tabIndex = -1;
  slide.regions.forEach(function (region, i) {
    stage.appendChild(createRegionBox(slide, region, i, active));
  });
  if (active && state.selRegion !== null) stage.parentElement.appendChild(createRegionCard(slide, state.selRegion));
  if (active) stage.addEventListener("pointerdown", function (event) { startBoxDrag(event, slide, stage, "region"); });
}

// Draw the redaction boxes; they can be edited only while Redact is on
function addRedactLayer(stage, slide) {
  const active = state.tool === "redact";
  if (active) stage.classList.toggle("stage--full", slide.redactions.length >= MAX_REDACTIONS);
  slide.redactions.forEach(function (box, i) {
    stage.appendChild(createRedactBox(slide, box, i, active));
  });
  if (active) stage.addEventListener("pointerdown", function (event) { startBoxDrag(event, slide, stage, "redact"); });
}

// One numbered region box; the selected one gets a resize handle
function createRegionBox(slide, region, index, active) {
  const selected = active && index === state.selRegion;
  const box = createEl("div", "region-box" + (selected ? " region-box--selected" : "") + (active ? "" : " region-box--idle"));
  box.dataset.index = String(index);
  setBoxStyle(box, region);
  if (region.x < 2 || region.y < 4) box.classList.add("region-box--badge-inside");
  const badge = createEl("span", "region-box__badge", String(index + 1));
  badge.setAttribute("aria-hidden", "true");
  box.appendChild(badge);
  if (!active) return box;

  box.tabIndex = 0;
  box.setAttribute("role", "button");
  box.setAttribute("aria-pressed", String(selected));
  box.setAttribute("aria-label", "Region " + (index + 1) + (region.name ? ": " + region.name : "") + ". Arrow keys move it, Shift+arrows resize it, Delete removes it.");
  box.title = "Drag to move";
  if (selected) box.appendChild(createResizeHandle());
  addBoxKeys(box, slide, "region", index);
  return box;
}

// One redaction: a solid dark box or a pixelated patch of the screenshot
function createRedactBox(slide, data, index, active) {
  const selected = active && index === state.selRedact;
  const box = createEl("div", "redact-box redact-box--" + data.kind + (selected ? " redact-box--selected" : ""));
  box.dataset.index = String(index);
  setBoxStyle(box, data);
  if (data.kind === "pixelate") setPixelBackground(box, data, slide);
  if (!active) {
    box.setAttribute("aria-hidden", "true");
    return box;
  }

  box.tabIndex = 0;
  box.setAttribute("role", "button");
  box.setAttribute("aria-pressed", String(selected));
  box.setAttribute("aria-label", "Redaction " + (index + 1) + ", " + (data.kind === "solid" ? "solid box" : "pixelated") + ". Arrow keys move it, Shift+arrows resize it, Delete removes it.");
  box.title = "Drag to move";
  if (selected) {
    box.appendChild(createResizeHandle());
    const remove = createButton("redact-box__remove", "", function (event) {
      event.stopPropagation();
      removeBox(slide, "redact", index);
    });
    remove.innerHTML = ICONS.close;
    remove.setAttribute("aria-label", "Remove redaction");
    remove.title = "Remove redaction";
    box.appendChild(remove);
  }
  addBoxKeys(box, slide, "redact", index);
  return box;
}

// The square corner handle that resizes the selected box
function createResizeHandle() {
  const handle = createEl("span", "box-handle");
  handle.title = "Drag to resize";
  handle.setAttribute("aria-hidden", "true");
  return handle;
}

// Keyboard and focus for a box: focusing selects it
function addBoxKeys(box, slide, kind, index) {
  const cfg = BOX_KINDS[kind];
  box.addEventListener("keydown", function (event) { handleBoxKey(event, slide, kind, index); });
  box.addEventListener("focus", function () {
    if (state[cfg.sel] === index || state.boxDrag) return;
    state[cfg.sel] = index;
    renderPanel();
    focusInPanel("." + cfg.boxClass + "[data-index=\"" + index + "\"]");
  });
}

// Position a box from its percent values
function setBoxStyle(node, box) {
  node.style.left = box.x + "%";
  node.style.top = box.y + "%";
  node.style.width = box.w + "%";
  node.style.height = box.h + "%";
}

// Round to one decimal
function round1(value) {
  return Math.round(value * 10) / 10;
}

// Keep a box inside the screenshot and at least the minimum size
function clampBox(box) {
  const w = Math.max(BOX_MIN, Math.min(100, box.w));
  const h = Math.max(BOX_MIN, Math.min(100, box.h));
  return {
    x: round1(Math.max(0, Math.min(100 - w, box.x))),
    y: round1(Math.max(0, Math.min(100 - h, box.y))),
    w: round1(w),
    h: round1(h)
  };
}

// Pointer position as a percent of the stage
function getStagePoint(event, stage) {
  const rect = stage.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100)),
    y: Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100))
  };
}

// Start drawing a new box, moving one, or resizing one, depending on where the pointer went down
function startBoxDrag(event, slide, stage, kind) {
  const cfg = BOX_KINDS[kind];
  if (event.button !== 0 || event.target.closest(".region-card, .redact-box__remove")) return;
  const boxEl = event.target.closest("." + cfg.boxClass);
  const handle = boxEl ? event.target.closest(".box-handle") : null;
  const list = cfg.list(slide);
  const mode = handle ? "resize" : (boxEl ? "move" : "draw");
  const index = boxEl ? Number(boxEl.dataset.index) : -1;

  if (mode === "draw" && list.length >= cfg.max) {
    if (state[cfg.sel] !== null) {
      state[cfg.sel] = null;
      renderPanel();
    }
    return;
  }

  event.preventDefault();
  const drag = {
    slide: slide, stage: stage, kind: kind, mode: mode, index: index,
    point: getStagePoint(event, stage),
    start: index >= 0 ? Object.assign({}, list[index]) : null,
    snapshot: takeSnapshot(), moved: false, draft: null, box: null
  };
  if (index >= 0 && index !== state[cfg.sel]) {
    state[cfg.sel] = index;
    renderPanel();
    drag.stage = els.panel.querySelector(".stage");
  }
  state.boxDrag = drag;
  drag.stage.setPointerCapture(event.pointerId);
  const card = drag.stage.parentElement.querySelector(".region-card");
  if (card) card.hidden = true;
  drag.stage.addEventListener("pointermove", dragBox);
  drag.stage.addEventListener("pointerup", endBoxDrag, { once: true });
  drag.stage.addEventListener("pointercancel", endBoxDrag, { once: true });
}

// Follow the pointer: grow the new box, or move or resize the selected one
function dragBox(event) {
  const drag = state.boxDrag;
  if (!drag) return;
  const cfg = BOX_KINDS[drag.kind];
  const point = getStagePoint(event, drag.stage);
  const dx = point.x - drag.point.x;
  const dy = point.y - drag.point.y;
  if (!drag.moved && Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
  drag.moved = true;

  if (drag.mode === "draw") {
    drag.box = { x: Math.min(point.x, drag.point.x), y: Math.min(point.y, drag.point.y), w: Math.abs(dx), h: Math.abs(dy) };
    if (!drag.draft) {
      drag.draft = createEl("div", cfg.boxClass + " box-draft" + (drag.kind === "redact" ? " redact-box--" + state.redactKind : ""));
      drag.stage.appendChild(drag.draft);
    }
    setBoxStyle(drag.draft, drag.box);
    if (drag.kind === "redact" && state.redactKind === "pixelate") setPixelBackground(drag.draft, drag.box, drag.slide);
    return;
  }

  const data = cfg.list(drag.slide)[drag.index];
  const next = drag.mode === "move"
    ? clampBox({ x: drag.start.x + dx, y: drag.start.y + dy, w: drag.start.w, h: drag.start.h })
    : clampBox({ x: drag.start.x, y: drag.start.y, w: Math.min(100 - drag.start.x, drag.start.w + dx), h: Math.min(100 - drag.start.y, drag.start.h + dy) });
  Object.assign(data, next);
  const boxEl = drag.stage.querySelector("." + cfg.boxClass + "[data-index=\"" + drag.index + "\"]");
  if (boxEl) {
    setBoxStyle(boxEl, data);
    if (drag.kind === "redact" && data.kind === "pixelate") setPixelBackground(boxEl, data, drag.slide);
  }
}

// Finish the drag: save the new or changed box as one undo step
function endBoxDrag() {
  const drag = state.boxDrag;
  state.boxDrag = null;
  if (!drag) return;
  const cfg = BOX_KINDS[drag.kind];
  const list = cfg.list(drag.slide);
  drag.stage.removeEventListener("pointermove", dragBox);

  if (drag.mode === "draw") {
    const box = drag.box;
    if (!drag.moved || !box || box.w < BOX_MIN || box.h < BOX_MIN) {
      if (drag.draft) drag.draft.remove();
      if (state[cfg.sel] !== null) {
        state[cfg.sel] = null;
        renderPanel();
      }
      return;
    }
    pushHistory(drag.snapshot);
    const added = clampBox(box);
    if (drag.kind === "region") {
      added.name = "";
      added.description = "";
    } else {
      added.kind = state.redactKind;
    }
    list.push(added);
    state[cfg.sel] = list.length - 1;
    renderAll();
    focusInPanel(drag.kind === "region" ? ".region-card__title" : ".redact-box--selected");
    announce(cfg.noun + " " + list.length + " added");
    return;
  }

  const data = list[drag.index];
  const changed = drag.moved && ["x", "y", "w", "h"].some(function (key) { return data[key] !== drag.start[key]; });
  if (changed) {
    pushHistory(drag.snapshot);
    renderSidebar();
  }
  renderPanel();
  focusInPanel("." + cfg.boxClass + "[data-index=\"" + drag.index + "\"]");
}

// Keyboard on a focused box: arrows move it, Shift+arrows resize it, Delete removes it, Escape deselects
function handleBoxKey(event, slide, kind, index) {
  if (event.target !== event.currentTarget) return;
  const cfg = BOX_KINDS[kind];
  const selector = "." + cfg.boxClass + "[data-index=\"" + index + "\"]";
  const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const move = moves[event.key];

  if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    event.stopPropagation();
    removeBox(slide, kind, index);
  } else if (event.key === "Escape") {
    event.stopPropagation();
    state[cfg.sel] = null;
    renderPanel();
    focusInPanel(selector);
  } else if (event.key === "Enter" && kind === "region") {
    event.preventDefault();
    focusInPanel(".region-card__title");
  } else if (move && !event.altKey && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    event.stopPropagation();
    const data = cfg.list(slide)[index];
    const step = BOX_KEY_STEP;
    recordChange("box-key:" + kind + ":" + slide.id + ":" + index);
    const next = event.shiftKey
      ? clampBox({ x: data.x, y: data.y, w: Math.min(100 - data.x, data.w + move[0] * step), h: Math.min(100 - data.y, data.h + move[1] * step) })
      : clampBox({ x: data.x + move[0] * step, y: data.y + move[1] * step, w: data.w, h: data.h });
    Object.assign(data, next);
    renderAll();
    focusInPanel(selector);
  }
}

// The card for the selected region: its number, Remove, Title, and Description
function createRegionCard(slide, index) {
  const region = slide.regions[index];
  const card = createEl("div", "region-card");
  card.setAttribute("role", "group");
  card.setAttribute("aria-label", "Region " + (index + 1));
  card.appendChild(createEl("span", "region-card__arrow"));

  const head = createEl("div", "region-card__head");
  head.appendChild(createEl("span", "region-card__label", "Region " + (index + 1)));
  const remove = createButton("quiet-button", "Remove", function () { removeBox(slide, "region", index); });
  remove.title = "Remove this region";
  head.appendChild(remove);
  card.appendChild(head);

  const title = createEl("input", "small-field region-card__title");
  title.value = region.name || "";
  title.placeholder = "Title";
  const desc = createEl("textarea", "small-area region-card__desc");
  desc.rows = 2;
  desc.value = region.description || "";
  desc.placeholder = "Description";
  const warning = createEl("span", "region-card__warning", "Add a title or a description.");

  const update = function () {
    warning.hidden = !!(region.name.trim() || region.description.trim());
  };
  title.addEventListener("input", function () {
    recordChange("region-name:" + slide.id + ":" + index);
    region.name = title.value;
    update();
  });
  desc.addEventListener("input", function () {
    recordChange("region-desc:" + slide.id + ":" + index);
    region.description = desc.value;
    update();
  });
  card.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    focusInPanel(".region-box[data-index=\"" + index + "\"]");
  });

  card.appendChild(withHiddenLabel("Title", title));
  card.appendChild(withHiddenLabel("Description", desc));
  card.appendChild(warning);
  update();
  return card;
}

// Put the region card below its box if it fits, else above, else beside it, else inside its top-left corner
function placeRegionCard(stage, slide) {
  window.requestAnimationFrame(function () {
    const frame = stage.parentElement;
    const card = frame ? frame.querySelector(".region-card") : null;
    const region = slide.regions[state.selRegion];
    if (!card || !region) return;
    const area = getFrameArea(frame, stage);
    const w = area.width;
    const h = area.height;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const box = {
      x1: area.left + region.x / 100 * area.stageW, y1: area.top + region.y / 100 * area.stageH,
      x2: area.left + (region.x + region.w) / 100 * area.stageW, y2: area.top + (region.y + region.h) / 100 * area.stageH
    };
    const gap = REGION_CARD_GAP;
    const clampX = function (value) { return Math.max(CARD_EDGE, Math.min(w - cw - CARD_EDGE, value)); };
    const clampY = function (value) { return Math.max(CARD_EDGE, Math.min(h - ch - CARD_EDGE, value)); };
    const arrow = card.querySelector(".region-card__arrow");
    let left;
    let top;
    let side = "none";

    if (box.y2 + gap + ch <= h - CARD_EDGE) {
      side = "top";
      top = box.y2 + gap;
      left = clampX(region.x > 55 ? box.x2 - cw : box.x1);
    } else if (box.y1 - gap - ch >= CARD_EDGE) {
      side = "bottom";
      top = box.y1 - gap - ch;
      left = clampX(region.x > 55 ? box.x2 - cw : box.x1);
    } else if (box.x2 + gap + cw <= w - CARD_EDGE) {
      left = box.x2 + gap;
      top = clampY(box.y1);
    } else if (box.x1 - gap - cw >= CARD_EDGE) {
      left = box.x1 - gap - cw;
      top = clampY(box.y1);
    } else {
      left = clampX(box.x1 + gap);
      top = clampY(box.y1 + gap);
    }

    card.style.left = left + "px";
    card.style.top = top + "px";
    arrow.className = "region-card__arrow region-card__arrow--" + side;
    if (side !== "none") {
      const anchor = region.x > 55 ? box.x2 - 24 : box.x1 + 24;
      arrow.style.left = Math.max(12, Math.min(cw - 24, anchor - left - 6)) + "px";
    }
  });
}

//----------------------------------
//  Redaction Images
//----------------------------------

// Work out the centered 16:9 part of an image that the stage and viewer show
function getCoverRect(width, height) {
  const ratio = 16 / 9;
  if (width / height > ratio) {
    const w = height * ratio;
    return { x: (width - w) / 2, y: 0, w: w, h: height };
  }
  const h = width / ratio;
  return { x: 0, y: (height - h) / 2, w: width, h: h };
}

// A tiny copy of the visible frame; stretched without smoothing, it gives the pixelated look
function makePixelCanvas(source, width, height, crop) {
  const area = crop || FULL_CROP;
  const rect = { x: area.x / 100 * width, y: area.y / 100 * height, w: area.w / 100 * width, h: area.h / 100 * height };
  const canvas = document.createElement("canvas");
  canvas.width = PIXEL_COLUMNS;
  canvas.height = Math.max(1, Math.round(PIXEL_COLUMNS * rect.h / rect.w));
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, rect.x, rect.y, rect.w, rect.h, 0, 0, canvas.width, canvas.height);
  return canvas;
}

// A short key for a slide's crop, so pixel images are made once per crop
function getCropKey(slide) {
  const crop = getCrop(slide);
  return [crop.x, crop.y, crop.w, crop.h].join(",");
}
// Make the tiny pixel image for a screenshot once, then fill in any pixelated boxes on the stage
function ensurePixelUrl(slide, img, stage) {
  const entry = images[slide.imageId];
  if (!entry || state.tool === "crop") return;
  const key = getCropKey(slide);
  entry.pixels = entry.pixels || {};
  if (!entry.pixels[key]) entry.pixels[key] = makePixelCanvas(img, img.naturalWidth, img.naturalHeight, getCrop(slide)).toDataURL("image/png");
  stage.querySelectorAll(".redact-box--pixelate").forEach(function (node) {
    node.style.backgroundImage = "url(\"" + entry.pixels[key] + "\")";
  });
}
// Show the matching patch of the tiny pixel image inside a box
function setPixelBackground(node, box, slide) {
  const entry = images[slide.imageId];
  const url = entry && entry.pixels ? entry.pixels[getCropKey(slide)] : "";
  if (url) node.style.backgroundImage = "url(\"" + url + "\")";
  node.style.backgroundSize = (100 / box.w * 100) + "% " + (100 / box.h * 100) + "%";
  node.style.backgroundPosition = (box.w < 100 ? box.x / (100 - box.w) * 100 : 0) + "% " + (box.h < 100 ? box.y / (100 - box.h) * 100 : 0) + "%";
}
// Draw the slide's cropped screenshot with every redaction burned in, for Preview and export
async function bakeSlideImage(slide) {
  const crop = getCrop(slide);
  const key = slide.imageId + JSON.stringify(crop) + JSON.stringify(slide.redactions || []);
  if (bakedImages[key]) return bakedImages[key];

  const bitmap = await createImageBitmap(images[slide.imageId].blob);
  const rect = { x: crop.x / 100 * bitmap.width, y: crop.y / 100 * bitmap.height, w: crop.w / 100 * bitmap.width, h: crop.h / 100 * bitmap.height };
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(rect.w));
  canvas.height = Math.max(1, Math.round(rect.h));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, rect.x, rect.y, rect.w, rect.h, 0, 0, canvas.width, canvas.height);
  const pixels = makePixelCanvas(bitmap, bitmap.width, bitmap.height, crop);
  bitmap.close();

  (slide.redactions || []).forEach(function (box) {
    const x = box.x / 100 * canvas.width;
    const y = box.y / 100 * canvas.height;
    const w = box.w / 100 * canvas.width;
    const h = box.h / 100 * canvas.height;
    if (box.kind === "solid") {
      ctx.fillStyle = REDACT_COLOR;
      ctx.fillRect(x, y, w, h);
    } else {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pixels, box.x / 100 * pixels.width, box.y / 100 * pixels.height, box.w / 100 * pixels.width, box.h / 100 * pixels.height, x, y, w, h);
      ctx.imageSmoothingEnabled = true;
    }
  });

  const blob = await canvasToWebp(canvas);
  bakedImages[key] = { blob: blob, url: URL.createObjectURL(blob) };
  return bakedImages[key];
}

//----------------------------------
//  Paste
//----------------------------------

// Pull the first image out of a paste, if there is one
function getPastedImage(event) {
  const items = (event.clipboardData && event.clipboardData.items) || [];
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].kind === "file" && items[i].type.indexOf("image/") === 0) return items[i].getAsFile();
  }
  return null;
}

// Paste fills an empty step or overview, asks before replacing, and does nothing on other slides
function handlePaste(event) {
  if (els.app.hidden) return;
  if (!els.preview.hidden || els.addDialog.open) return;
  const file = getPastedImage(event);
  if (!file) return;
  event.preventDefault();
  const slide = getSelectedSlide();
  if (!slide || !hasScreenshot(slide)) return;
  addImageToSlide(file, slide);
}

// True when something being dragged in from outside is a file
function isFileDrag(event) {
  return !!event.dataTransfer && Array.prototype.indexOf.call(event.dataTransfer.types || [], "Files") >= 0;
}

// Let image files be dropped anywhere in the editor, and highlight the screenshot area while dragging
function handleFileDrag(event) {
  if (!isFileDrag(event) || !els.preview.hidden || els.app.hidden) return;
  event.preventDefault();
  const slide = getSelectedSlide();
  const canDrop = slide && hasScreenshot(slide);
  event.dataTransfer.dropEffect = canDrop ? "copy" : "none";
  document.body.classList.toggle("is-file-drag", !!canDrop);
}

// Stop highlighting once the file leaves the window
function handleFileDragLeave(event) {
  if (!isFileDrag(event)) return;
  if (!event.relatedTarget) document.body.classList.remove("is-file-drag");
}

// Put a dropped image on the selected step or overview
function handleFileDrop(event) {
  if (!isFileDrag(event)) return;
  event.preventDefault();
  document.body.classList.remove("is-file-drag");
  if (!els.preview.hidden || els.app.hidden) return;
  const slide = getSelectedSlide();
  const file = Array.prototype.find.call(event.dataTransfer.files, function (item) { return item.type.indexOf("image/") === 0; });
  if (!file) {
    showToast("That file isn't an image.");
    return;
  }
  if (!slide || !hasScreenshot(slide)) {
    showToast("Select a step or layout overview to add a screenshot.");
    return;
  }
  addImageToSlide(file, slide);
}

//----------------------------------
//  Viewer Files
//----------------------------------

// Load the viewer's three files as text, once
async function loadViewerFiles() {
  if (viewerFiles) return viewerFiles;
  const names = ["viewer.html", "viewer.css", "viewer.js"];
  const texts = await Promise.all(names.map(function (name) {
    return fetch(VIEWER_FOLDER + name, { cache: "no-store" }).then(function (response) {
      if (!response.ok) throw new Error(name + " " + response.status);
      return response.text();
    });
  }));
  viewerFiles = { html: texts[0], css: texts[1], js: texts[2] };
  return viewerFiles;
}

// Put guide data into the viewer page, in place of its sample data
function withGuideData(html, data) {
  const json = JSON.stringify(data, null, 2).replace(/<\//g, "<\\/");
  return html.replace(/<script type="application\/json" id="guide-data">[\s\S]*?<\/script>/, function () {
    return "<script type=\"application/json\" id=\"guide-data\">\n" + json + "\n</script>";
  });
}

// Escape text for use inside HTML
function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Tell people why Preview or Export can't load the viewer
function showViewerError(error) {
  console.error("QuickStep: could not load the viewer files", error);
  showToast("Couldn't load the viewer files. Run the editor from a local server.");
}

//----------------------------------
//  Preview
//----------------------------------

// Open the full-page preview on the selected slide
async function openPreview() {
  let files;
  try {
    files = await loadViewerFiles();
  } catch (error) {
    showViewerError(error);
    return;
  }

  const built = await buildViewerGuide(false);
  if (!built.data.slides.length) {
    showToast("Every slide is hidden. Show one to preview the guide.");
    return;
  }
  state.previewSlideIds = built.slideIds;
  state.previewIndex = getPreviewStart(built.slideIds);

  const base = "<base href=\"" + new URL(VIEWER_FOLDER, window.location.href).href + "\">";
  const html = withGuideData(files.html, built.data).replace("<head>", function () { return "<head>\n" + base; });

  els.previewTitle.textContent = guide.title.trim() || PLACEHOLDERS.title;
  els.previewFrame.style.height = "";
  els.preview.hidden = false;
  els.previewStage.scrollTop = 0;
  els.previewFrame.srcdoc = html;
  els.previewBack.focus();
}

// The preview starts on the selected slide, or the closest shown slide before it
function getPreviewStart(slideIds) {
  for (let i = getSlideIndex(state.selectedId); i >= 0; i -= 1) {
    const at = slideIds.indexOf(guide.slides[i].id);
    if (at >= 0) return at;
  }
  return 0;
}

// The height the preview should fill at least: the gray stage minus its padding
function getPreviewFill() {
  const styles = window.getComputedStyle(els.previewStage);
  return els.previewStage.clientHeight - parseFloat(styles.paddingTop) - parseFloat(styles.paddingBottom);
}

// Size the preview frame to the guide's full height, so the outer page scrolls instead of the frame
function fitPreviewFrame() {
  const doc = els.previewFrame.contentDocument;
  if (els.preview.hidden || !doc || !doc.body) return;
  doc.body.style.minHeight = getPreviewFill() + "px";
  const height = Math.ceil(Math.max(doc.body.getBoundingClientRect().height, doc.body.scrollHeight));
  if (els.previewFrame.style.height !== height + "px") els.previewFrame.style.height = height + "px";
  sendPreviewView();
}

// Turn off the guide page's own scrolling and keep the frame sized to it as it changes
function startPreviewFit() {
  const doc = els.previewFrame.contentDocument;
  if (!doc || !doc.body) return;
  doc.documentElement.classList.add("is-autoheight");
  doc.documentElement.style.overflow = "hidden";
  doc.documentElement.style.height = "auto";
  doc.body.style.overflow = "hidden";
  doc.body.style.height = "auto";
  const header = doc.querySelector(".viewer-header");
  if (header) {
    header.style.position = "relative";
    header.style.zIndex = "10";
  }
  const steps = doc.querySelector(".steps-view");
  if (steps) steps.style.overflow = "visible";
  if (previewObserver) previewObserver.disconnect();
  previewObserver = new ResizeObserver(fitPreviewFrame);
  previewObserver.observe(doc.body);
  doc.addEventListener("click", function (event) {
    const toggle = event.target.closest("#toggle-interactive, #toggle-steps");
    window.setTimeout(function () {
      fitPreviewFrame();
      if (toggle) scrollPreviewToCurrent();
    }, 50);
  });
  window.clearInterval(previewTimer);
  previewTimer = window.setInterval(fitPreviewFrame, 400);
  fitPreviewFrame();
}

// After switching views, scroll the outer page: to the top, or to the current card in Steps
function scrollPreviewToCurrent() {
  const doc = els.previewFrame.contentDocument;
  if (!doc) return;
  const stepsView = doc.getElementById("steps-view");
  const current = stepsView && !stepsView.hidden ? doc.querySelector(".steps-card--current") : null;
  const isFirst = current && current === doc.querySelector(".steps-card");
  if (!current || isFirst) {
    els.previewStage.scrollTop = 0;
    return;
  }
  const stageTop = els.previewStage.getBoundingClientRect().top;
  const frameTop = els.previewFrame.getBoundingClientRect().top;
  const cardTop = current.getBoundingClientRect().top;
  els.previewStage.scrollTop += frameTop + cardTop - stageTop - 16;
}

// Once the preview loads: fit it to the guide, then jump to the selected slide
function syncPreviewStart() {
  if (els.preview.hidden) return;
  const frame = els.previewFrame.contentWindow;
  startPreviewFit();
  if (state.previewIndex > 0) frame.postMessage({ type: "quickstep:goto", index: state.previewIndex }, "*");
}

// Close the preview and select the slide it ended on
function closePreview() {
  if (previewObserver) previewObserver.disconnect();
  previewObserver = null;
  window.clearInterval(previewTimer);
  els.preview.hidden = true;
  els.previewFrame.srcdoc = "";
  renderAll();
  els.previewButton.focus();
}

// Tell the preview which part of it is on screen, so its header can stay pinned
function sendPreviewView() {
  if (els.preview.hidden || !els.previewFrame.contentWindow) return;
  const stage = els.previewStage.getBoundingClientRect();
  const frame = els.previewFrame.getBoundingClientRect();
  const fill = getPreviewFill();
  const top = stage.top - frame.top;
  const height = Math.min(frame.bottom, stage.bottom) - Math.max(frame.top, stage.top);
  els.previewFrame.contentWindow.postMessage({ type: "quickstep:view", top: top, height: height, fill: fill }, "*");
}

// Keep the editor's selection in step with the preview
function handlePreviewMessage(event) {
  const data = event.data || {};
  if (event.source !== els.previewFrame.contentWindow) return;
  if (data.type === "quickstep:position") {
    const id = state.previewSlideIds[data.index];
    if (id) state.selectedId = id;
  }
}

//----------------------------------
//  Export
//----------------------------------

// Remove a file's opening comment block (the project header), which doesn't belong in someone's exported guide
function stripHeader(text) {
  return text.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, "");
}

// Build the exported page: viewer files inlined, guide data and images embedded
async function buildExportHtml() {
  const files = await loadViewerFiles();
  const built = await buildViewerGuide(true);
  const js = stripHeader(files.js).replace(/<\/script/gi, "<\\/script");
  const css = stripHeader(files.css);
  const title = (guide.title || "").trim() || PLACEHOLDERS.title;
  const date = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const header = "<!--\n  " + title.replace(/--/g, "\u2013") + "\n  Made with QuickStep Builder on " + date + "\n-->";

  const source = await buildSourceData(built.slideIds, true);
  const sourceJson = JSON.stringify(source).replace(/<\//g, "<\\/");
  return withGuideData(files.html, built.data)
    .replace(/^\s*<!--[\s\S]*?-->/, function () { return header; })
    .replace(/(<script type="application\/json" id="guide-data">[\s\S]*?<\/script>)/, function (block) {
      return block + "\n  <!-- Editable copy for QuickStep Builder's Open file. The viewer doesn't use it. -->\n  <script type=\"application/json\" id=\"quickstep-source\">" + sourceJson + "</script>";
    })
    .replace(/<title>[\s\S]*?<\/title>/, function () { return "<title>" + escapeHtml(guide.title || "Untitled guide") + "</title>"; })
    .replace(/<link rel="stylesheet" href="viewer\.css">/, function () { return "<style>\n" + css + "\n</style>"; })
    .replace(/<script src="viewer\.js"><\/script>/, function () { return "<script>\n" + js + "\n</script>"; });
}

// Name a slide in a sentence: "the Introduction", "Step 2", or "the Layout overview on slide 3"
function getSlideName(slide, number) {
  if (slide.kind === "intro") return "the Introduction";
  if (slide.kind === "overview") return "the Layout overview on slide " + number;
  return getKindLabel(slide);
}

// Turn the guide title into a file name
function getFileName() {
  const slug = (guide.title || "guide").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return (slug || "guide") + ".html";
}

// Download the guide as one HTML file
async function exportGuide() {
  let html;
  try {
    html = await buildExportHtml();
  } catch (error) {
    showViewerError(error);
    return;
  }
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const link = createEl("a");
  link.href = url;
  link.download = getFileName();
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  guide.exportedAt = Date.now();
  guide.changedSinceExport = false;
  await saveGuide();
  showToast("Exported " + getFileName());
}

//----------------------------------
//  Pages
//----------------------------------

// The guide id in the address (#guide=...), or null for Guides home
function getRouteGuideId() {
  const match = window.location.hash.match(/guide=([\w-]+)/);
  return match ? match[1] : null;
}

// The slide id in the address (#guide=...&slide=...), or null
function getRouteSlideId() {
  const match = window.location.hash.match(/slide=([\w-]+)/);
  return match ? match[1] : null;
}

// Keep the selected slide in the address without adding history entries, so a refresh comes back to it
function syncSlideToAddress() {
  if (!guide || els.app.hidden) return;
  const hash = "#guide=" + guide.id + (state.selectedId ? "&slide=" + state.selectedId : "");
  if (window.location.hash !== hash) history.replaceState(null, "", hash);
}

// Show Guides home or the editor, based on the address
async function route() {
  if (saveTimer) await saveGuide();
  const id = getRouteGuideId();
  if (!els.preview.hidden) closePreview();
  if (id && db) {
    const ok = await openGuide(id);
    if (ok) return;
    history.replaceState(null, "", window.location.pathname);
  }
  showHome();
}

// Go to Guides home, saving the open guide first
function goHome() {
  flushSave();
  history.pushState(null, "", window.location.pathname);
  route();
}

// Go to a guide's editor
function goToGuide(id) {
  window.location.hash = "guide=" + id;
}

// Load a guide and its screenshots into the editor and show it
async function openGuide(id) {
  const ok = await loadGuideIntoMemory(id);
  if (!ok) return false;
  state.past = [];
  state.future = [];
  state.tool = "base";
  state.selRegion = null;
  state.selRedact = null;
  state.openMenu = null;
  state.multi = [];
  const saved = getRouteSlideId();
  const first = guide.slides.find(function (slide) { return slide.id === saved; }) || guide.slides[0];
  state.selectedId = first ? first.id : null;
  state.cardMin = isCardMinSaved(state.selectedId);
  els.home.hidden = true;
  els.app.hidden = false;
  document.title = (guide.title.trim() || "Untitled guide") + " · QuickStep Builder";
  setSaveStatus(db ? "saved" : saveState);
  applyAccent();
  renderAll();
  updateHistoryButtons();
  const row = els.slideList.querySelector(".slide-row--selected");
  if (row) row.scrollIntoView({ block: "center" });
  return true;
}

// Read a guide record and its screenshots from the browser into memory
async function loadGuideIntoMemory(id) {
  const record = await runStore("guides", "readonly", function (store) { return store.get(id); });
  if (!record || !record.slides) return false;
  clearImages();
  guide = record;
  guide.slides.forEach(function (slide) {
    if (slide.kind === "step" || slide.kind === "overview") slide.redactions = slide.redactions || [];
    if (slide.kind === "overview") slide.regions = slide.regions || [];
  });
  await loadGuideImages(guide.id);
  return true;
}

// Let go of every screenshot held in memory
function clearImages() {
  Object.keys(images).forEach(function (id) {
    URL.revokeObjectURL(images[id].url);
    URL.revokeObjectURL(images[id].thumbUrl);
    Object.keys(images[id].display || {}).forEach(function (key) {
      images[id].display[key].then(function (url) { if (url) URL.revokeObjectURL(url); });
    });
    delete images[id];
  });
  Object.keys(bakedImages).forEach(function (key) {
    URL.revokeObjectURL(bakedImages[key].url);
    delete bakedImages[key];
  });
}

//----------------------------------
//  Guides Home
//----------------------------------

// Show Guides home with the list of saved guides
async function showHome() {
  homeMulti = [];
  homeAnchor = null;
  els.app.hidden = true;
  els.home.hidden = false;
  document.title = "QuickStep Builder";
  await renderHome();
}

// Every saved guide, most recently edited first
async function loadAllGuides() {
  if (!db) return [];
  const all = await runStore("guides", "readonly", function (store) { return store.getAll(); });
  return (all || []).sort(function (a, b) { return b.updatedAt - a.updatedAt; });
}

// Draw Guides home: the heading, the storage note, and the guide cards with the New guide tile
async function renderHome() {
  const guides = await loadAllGuides();
  homeGuides = guides;
  homeMulti = homeMulti.filter(function (id) { return guides.some(function (record) { return record.id === id; }); });
  homeThumbUrls.forEach(function (url) { URL.revokeObjectURL(url); });
  homeThumbUrls = [];
  els.homeContent.innerHTML = "";
  const atCap = guides.length >= MAX_GUIDES;
  els.openFileButton.disabled = atCap;
  els.openFileButton.title = atCap ? GUIDE_CAP_MESSAGE : "";

  if (!db) {
    els.homeContent.appendChild(createEl("p", "home__error", "This browser isn't letting QuickStep save guides, so Guides home can't be shown. Try a regular (not private) window."));
    return;
  }
  const head = createEl("div", "home__head");
  head.appendChild(createEl("h1", "home__title", "Your guides"));
  const bar = createEl("div", "bulk-bar bulk-bar--home");
  bar.id = "home-bulk-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Selected guides");
  head.appendChild(bar);
  head.appendChild(createEl("span", "home__count" + (atCap ? " home__count--full" : ""), guides.length + " of " + MAX_GUIDES + " guides"));
  els.homeContent.appendChild(head);
  els.homeContent.appendChild(createStorageNote("Guides are saved locally in your browser", STORAGE_NOTE));
  if (atCap) els.homeContent.appendChild(createEl("div", "home__cap", GUIDE_CAP_MESSAGE));

  const grid = createEl("div", "guide-grid");
  guides.forEach(function (record) { grid.appendChild(createGuideCard(record)); });
  if (!atCap) {
    const tile = createButton("new-guide-tile", "", newGuide);
    tile.innerHTML = ICONS.plus;
    tile.appendChild(createEl("span", "new-guide-tile__label", "New guide"));
    grid.appendChild(tile);
  }
  els.homeContent.appendChild(grid);
  updateHomeSelection();
}

// The purple note about where guides are saved
function createStorageNote(title, text) {
  const note = createEl("div", "storage-note");
  note.setAttribute("role", "note");
  note.innerHTML = ICONS.info;
  const body = createEl("div", "storage-note__body");
  body.appendChild(createEl("strong", "storage-note__title", title));
  body.appendChild(createEl("span", "", text));
  note.appendChild(body);
  return note;
}

// One guide card: thumbnail, title, slide count, last edited, and hover actions
function createGuideCard(record) {
  const card = createEl("div", "guide-card");
  card.dataset.id = record.id;
  card.style.setProperty("--card-accent", record.accent || SWATCHES[0].hex);
  const title = (record.title || "").trim() || "Untitled guide";

  const open = createButton("guide-card__open", "", function (event) { handleGuideClick(event, record.id); });
  open.title = "Open this guide";
  const thumb = createEl("span", "guide-card__thumb");
  const placeholder = createEl("span", "guide-card__placeholder");
  placeholder.appendChild(createEl("span", "", "No screenshots yet"));
  thumb.appendChild(placeholder);
  open.appendChild(thumb);
  const body = createEl("span", "guide-card__body");
  body.appendChild(createEl("span", "guide-card__title", title));
  const meta = createEl("span", "guide-card__meta");
  const count = record.slides.length;
  meta.appendChild(createEl("span", "", count + (count === 1 ? " slide" : " slides") + " · Edited " + formatEdited(record.updatedAt)));
  if (isNotExported(record)) {
    const tag = createEl("span", "guide-card__tag", record.exportedAt ? "Unexported changes" : "Not exported");
    meta.appendChild(tag);
  }
  body.appendChild(meta);
  open.appendChild(body);
  card.appendChild(open);

  const actions = createEl("div", "guide-card__actions");
  const duplicateButton = createIconButton("guide-action", ICONS.duplicate, "Duplicate " + title, "Duplicate", function () { duplicateGuide(record); });
  const exportButton = createIconButton("guide-action", ICONS.download, "Download " + title + " as an HTML file", "Download as HTML", function () { exportGuideById(record.id); });
  const deleteButton = createIconButton("guide-action", ICONS.trash, "Delete " + title, "Delete", function () { askDeleteGuide(record); });
  actions.appendChild(duplicateButton);
  actions.appendChild(exportButton);
  actions.appendChild(deleteButton);
  card.appendChild(actions);

  const check = createEl("input", "slide-check guide-check");
  check.type = "checkbox";
  check.setAttribute("aria-label", "Select " + title);
  check.title = "Select";
  check.addEventListener("click", function (event) {
    event.stopPropagation();
    toggleGuideChecked(record.id);
  });
  card.appendChild(check);

  fillGuideThumb(thumb, record);
  return card;
}

// Show the guide's first screenshot on its card, if it has one
async function fillGuideThumb(thumb, record) {
  const slide = record.slides.find(function (item) { return item.imageId && !item.hidden; }) || record.slides.find(function (item) { return item.imageId; });
  if (!slide) return;
  const row = await runStore("images", "readonly", function (store) { return store.get(slide.imageId); }).catch(function () { return null; });
  if (!row) return;
  let canvas;
  try {
    canvas = await drawCardImage(row.blob || row.thumb, slide, (thumb.clientWidth || 360) * (window.devicePixelRatio || 1));
  } catch (error) {
    return;
  }
  canvas.className = "guide-card__image";
  canvas.setAttribute("aria-hidden", "true");
  thumb.innerHTML = "";
  thumb.appendChild(canvas);
}

// Draw a card's screenshot with its crop and redactions, scaled down in steps to the card's size so text stays crisp
async function drawCardImage(blob, slide, width) {
  const bitmap = await decodeImage(blob);
  const crop = getCrop(slide);
  const rect = { x: crop.x / 100 * bitmap.width, y: crop.y / 100 * bitmap.height, w: crop.w / 100 * bitmap.width, h: crop.h / 100 * bitmap.height };
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(rect.w));
  canvas.height = Math.max(1, Math.round(rect.h));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, rect.x, rect.y, rect.w, rect.h, 0, 0, canvas.width, canvas.height);
  const redactions = slide.redactions || [];
  const pixels = redactions.some(function (box) { return box.kind !== "solid"; }) ? makePixelCanvas(bitmap, bitmap.width, bitmap.height, crop) : null;
  if (bitmap.close) bitmap.close();
  redactions.forEach(function (box) {
    const x = box.x / 100 * canvas.width;
    const y = box.y / 100 * canvas.height;
    const w = box.w / 100 * canvas.width;
    const h = box.h / 100 * canvas.height;
    if (box.kind === "solid" || !pixels) {
      ctx.fillStyle = REDACT_COLOR;
      ctx.fillRect(x, y, w, h);
    } else {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pixels, box.x / 100 * pixels.width, box.y / 100 * pixels.height, box.w / 100 * pixels.width, box.h / 100 * pixels.height, x, y, w, h);
      ctx.imageSmoothingEnabled = true;
    }
  });
  return drawScaled(canvas, Math.round(width));
}

// True when a guide has changed since it was last exported (or was never exported)
function isNotExported(record) {
  if (typeof record.changedSinceExport === "boolean") return record.changedSinceExport;
  return !(record.exportedAt && record.exportedAt >= record.updatedAt);
}

// "just now", "5 minutes ago", "yesterday", "Mar 4, 2026"
function formatEdited(time) {
  const minutes = Math.round((Date.now() - time) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return minutes + (minutes === 1 ? " minute ago" : " minutes ago");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return days + " days ago";
  return new Date(time).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Start a new guide and open it
async function newGuide() {
  const guides = await loadAllGuides();
  if (guides.length >= MAX_GUIDES) {
    showToast(GUIDE_CAP_MESSAGE);
    return;
  }
  clearImages();
  guide = createGuide();
  await saveGuide();
  goToGuide(guide.id);
}

// Ask before deleting a guide; warn when it was never exported
function askDeleteGuide(record) {
  const title = (record.title || "").trim() || "Untitled guide";
  els.deleteGuideTitle.textContent = "Delete \u201C" + title + "\u201D? This action is permanent.";
  els.deleteGuideDialog.returnValue = "cancel";
  els.deleteGuideDialog.addEventListener("close", function () {
    if (els.deleteGuideDialog.returnValue === "ok") deleteGuide(record.id, title);
  }, { once: true });
  els.deleteGuideDialog.showModal();
}

// Remove a guide and its screenshots from the browser
async function deleteGuide(id, title) {
  try {
    const imageIds = await runStore("images", "readonly", function (store) { return store.index("guideId").getAllKeys(id); });
    await runStore("images", "readwrite", function (store) { (imageIds || []).forEach(function (key) { store.delete(key); }); });
    await runStore("guides", "readwrite", function (store) { return store.delete(id); });
    showToast("Deleted " + title);
  } catch (error) {
    showToast("That guide couldn't be deleted.");
  }
  renderHome();
}

//----------------------------------
//  Guides Home Multi-select
//----------------------------------

// Plain click opens a guide; Ctrl/Cmd+click (or any click while selecting) adds or removes one; Shift+click selects a range
function handleGuideClick(event, id) {
  if (event.shiftKey && (homeAnchor || homeMulti.length)) {
    selectGuideRange(id);
  } else if (event.ctrlKey || event.metaKey || event.shiftKey || homeMulti.length) {
    toggleGuideChecked(id);
  } else {
    goToGuide(id);
  }
}

// Add or remove one guide from the selection
function toggleGuideChecked(id) {
  const at = homeMulti.indexOf(id);
  if (at >= 0) homeMulti.splice(at, 1);
  else homeMulti.push(id);
  homeAnchor = id;
  updateHomeSelection();
  announce(homeMulti.length + (homeMulti.length === 1 ? " guide selected" : " guides selected"));
}

// Select every guide between the last one clicked and this one
function selectGuideRange(id) {
  const ids = homeGuides.map(function (record) { return record.id; });
  const from = ids.indexOf(homeAnchor || homeMulti[homeMulti.length - 1]);
  const to = ids.indexOf(id);
  if (from < 0 || to < 0) {
    toggleGuideChecked(id);
    return;
  }
  homeMulti = ids.slice(Math.min(from, to), Math.max(from, to) + 1);
  updateHomeSelection();
  announce(homeMulti.length + " guides selected");
}

// Clear the guide selection
function clearGuideChecked() {
  if (!homeMulti.length) return;
  homeMulti = [];
  homeAnchor = null;
  updateHomeSelection();
}

// Match the cards, checkboxes, and bar to the current selection
function updateHomeSelection() {
  const grid = els.homeContent.querySelector(".guide-grid");
  if (grid) grid.classList.toggle("guide-grid--selecting", homeMulti.length > 0);
  els.homeContent.querySelectorAll(".guide-card").forEach(function (card) {
    const on = homeMulti.indexOf(card.dataset.id) >= 0;
    card.classList.toggle("guide-card--checked", on);
    card.querySelector(".guide-check").checked = on;
    card.querySelector(".guide-card__open").title = homeMulti.length ? "Select this guide" : "Open this guide";
  });
  const bar = document.getElementById("home-bulk-bar");
  if (!bar) return;
  bar.textContent = "";
  bar.hidden = !homeMulti.length;
  if (bar.hidden) return;
  bar.appendChild(createEl("span", "bulk-bar__count", homeMulti.length + " selected"));
  const actions = createEl("span", "bulk-bar__actions");
  actions.appendChild(createIconButton("bulk-action", ICONS.duplicate, "Duplicate selected guides", "Duplicate", duplicateCheckedGuides));
  actions.appendChild(createIconButton("bulk-action", ICONS.trash, "Delete selected guides", "Delete", deleteCheckedGuides));
  actions.appendChild(createIconButton("bulk-action", ICONS.close, "Clear selection", "Clear selection (Esc)", clearGuideChecked));
  bar.appendChild(actions);
}

// Delete every selected guide and its screenshots after one confirm
async function deleteCheckedGuides() {
  const ids = homeMulti.slice();
  if (!ids.length) return;
  const ok = await askToConfirm("Delete " + ids.length + (ids.length === 1 ? " guide" : " guides") + "? This action is permanent.", "", "Delete", true);
  if (!ok) return;
  try {
    for (const id of ids) {
      const imageIds = await runStore("images", "readonly", function (store) { return store.index("guideId").getAllKeys(id); });
      await runStore("images", "readwrite", function (store) { (imageIds || []).forEach(function (key) { store.delete(key); }); });
      await runStore("guides", "readwrite", function (store) { return store.delete(id); });
    }
    showToast(ids.length + (ids.length === 1 ? " guide deleted" : " guides deleted"));
  } catch (error) {
    showToast("Some guides couldn't be deleted.");
  }
  homeMulti = [];
  homeAnchor = null;
  renderHome();
}

// Copy every selected guide, with its screenshots, as "[title] copy", within the guide limit
async function duplicateCheckedGuides() {
  const records = homeGuides.filter(function (record) { return homeMulti.indexOf(record.id) >= 0; });
  if (!records.length) return;
  if (homeGuides.length + records.length > MAX_GUIDES) {
    showToast(GUIDE_CAP_MESSAGE);
    return;
  }
  try {
    const now = Date.now();
    const copies = [];
    for (let i = records.length - 1; i >= 0; i--) {
      copies.push(await copyGuideRecord(records[i], now + (records.length - i)));
    }
    showToast(copies.length + (copies.length === 1 ? " guide duplicated" : " guides duplicated"));
    homeMulti = copies;
  } catch (error) {
    showToast("Some guides couldn't be duplicated.");
  }
  renderHome();
}

// Copy one guide from its card, within the guide limit
async function duplicateGuide(record) {
  if (homeGuides.length >= MAX_GUIDES) {
    showToast(GUIDE_CAP_MESSAGE);
    return;
  }
  try {
    await copyGuideRecord(record, Date.now());
    showToast("Guide duplicated");
  } catch (error) {
    showToast("The guide couldn't be duplicated.");
  }
  renderHome();
}

// Save a copy of one guide and its screenshots under new ids; returns the copy's id
async function copyGuideRecord(record, time) {
  const copy = JSON.parse(JSON.stringify(record));
  copy.id = makeId("g");
  copy.title = ((record.title || "").trim() || "Untitled guide") + " copy";
  copy.createdAt = time;
  copy.updatedAt = time;
  copy.exportedAt = null;
  copy.changedSinceExport = true;
  const rows = await runStore("images", "readonly", function (store) { return store.index("guideId").getAll(record.id); });
  const newIds = {};
  (rows || []).forEach(function (row) { newIds[row.id] = makeId("img"); });
  copy.slides.forEach(function (slide) {
    if (slide.imageId) slide.imageId = newIds[slide.imageId] || "";
  });
  await runStore("images", "readwrite", function (store) {
    (rows || []).forEach(function (row) {
      store.put(Object.assign({}, row, { id: newIds[row.id], guideId: copy.id }));
    });
  });
  await runStore("guides", "readwrite", function (store) { return store.put(copy); });
  return copy.id;
}

// Escape clears the guide selection on Guides home
function handleHomeKeydown(event) {
  if (els.home.hidden || document.querySelector("dialog[open]")) return;
  if (event.key === "Escape") clearGuideChecked();
  else if ((event.key === "Delete" || event.key === "Backspace") && homeMulti.length && !isTyping(event.target)) {
    event.preventDefault();
    deleteCheckedGuides();
  }
}

// Export a guide straight from its card on Guides home
async function exportGuideById(id) {
  const ok = await loadGuideIntoMemory(id);
  if (!ok) return;
  await exportGuide();
  renderHome();
}

//----------------------------------
//  Open File
//----------------------------------

// Read an exported guide file and add it to the list as a new guide
async function openGuideFile(file) {
  let text;
  try {
    text = await file.text();
  } catch (error) {
    showToast("Cannot open file. It couldn't be read.");
    return;
  }
  const doc = new DOMParser().parseFromString(text, "text/html");
  const viewerData = readJson(doc, "guide-data");
  const source = readJson(doc, "quickstep-source");
  if (!viewerData || !viewerData.slides) {
    showToast("Cannot open file. It isn't a QuickStep guide.");
    return;
  }

  const imported = source && source.guide ? source : convertViewerData(viewerData);
  clearImages();
  const record = imported.guide;
  record.id = makeId("g");
  record.title = ((record.title || "").trim() || "Untitled guide") + " (imported)";
  record.createdAt = Date.now();
  record.updatedAt = Date.now();
  record.changedSinceExport = false;
  record.exportedAt = Date.now();
  guide = record;

  for (const slide of guide.slides) {
    const image = slide.image;
    delete slide.image;
    slide.imageId = "";
    if (slide.kind === "step" || slide.kind === "overview") slide.redactions = [];
    if (record.layout === LAYOUT_VERSION) slide.crop = null;
    if (!image) continue;
    const dataUrl = typeof image.viewerIndex === "number" ? (viewerData.slides[image.viewerIndex] || {}).image : image.dataUrl;
    if (!dataUrl || dataUrl.indexOf("data:image") !== 0) continue;
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const bitmap = await createImageBitmap(blob);
      const thumb = await canvasToWebp(drawScaled(bitmap, THUMB_WIDTH));
      const size = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      slide.imageId = storeImage({ blob: blob, thumb: thumb, width: size.width, height: size.height });
    } catch (error) {
      slide.imageId = "";
    }
  }

  await saveGuide();
  showToast("Guide opened");
  goToGuide(guide.id);
}

// Parse a JSON script block from an exported file
function readJson(doc, id) {
  const node = doc.getElementById(id);
  if (!node) return null;
  try {
    return JSON.parse(node.textContent);
  } catch (error) {
    return null;
  }
}

// Rebuild an editable guide from an older export that only has the viewer's data
function convertViewerData(data) {
  const clean = function (text) {
    const value = (text || "").trim();
    return /^\[.*\]$/.test(value) || value === "Untitled guide" ? "" : value;
  };
  const out = createGuide();
  delete out.layout;
  out.title = clean(data.title);
  out.accent = data.accent || out.accent;
  out.hotspotStyle = data.hotspotStyle || "pulse";
  out.slides = data.slides.map(function (item, index) {
    const slide = createSlide(item.kind === "outro" || item.kind === "intro" || item.kind === "overview" ? item.kind : "step");
    slide.callout = item.callout || null;
    if (item.kind === "intro") {
      slide.body = clean(item.body);
      slide.prerequisites = item.prerequisites || [];
      slide.changelog = item.changelog || [];
    } else if (item.kind === "outro") {
      slide.heading = item.heading || "Complete";
      slide.body = clean(item.body);
    } else if (item.kind === "overview") {
      slide.regions = (item.regions || []).map(function (region) {
        return { x: region.x, y: region.y, w: region.w, h: region.h, name: clean(region.name), description: region.description || "" };
      });
      slide.image = { viewerIndex: index };
    } else {
      slide.hotspot = item.hotspot || null;
      slide.action = item.action || "click";
      slide.obj = clean(item.obj);
      slide.tail = item.tail || "";
      slide.image = { viewerIndex: index };
    }
    return slide;
  });
  return { guide: out, hadRedactions: false };
}

// The editor's own copy of the guide, saved inside every export so Open file can bring it back
async function buildSourceData(slideIds, useDataUrls) {
  const copy = JSON.parse(JSON.stringify(guide));
  let hadRedactions = false;
  for (const slide of copy.slides) {
    const original = getSlide(slide.id);
    if (original && original.redactions && original.redactions.length) hadRedactions = true;
    if (slide.imageId && original) {
      const viewerIndex = slideIds.indexOf(slide.id);
      slide.image = viewerIndex >= 0 ? { viewerIndex: viewerIndex } : { dataUrl: await getImageForViewer(original, useDataUrls) };
    }
    delete slide.imageId;
    slide.crop = null;
    if (slide.redactions) slide.redactions = [];
  }
  copy.layout = LAYOUT_VERSION;
  return { version: 1, guide: copy, hadRedactions: hadRedactions };
}

//----------------------------------
//  Sidebar State
//----------------------------------

// Show the keyboard shortcuts, with Mac key names on a Mac
function openShortcuts() {
  if (/Mac|iPhone|iPad/.test(navigator.platform || "")) {
    els.shortcutsDialog.querySelectorAll("kbd").forEach(function (key) {
      if (key.textContent === "Ctrl") key.textContent = "\u2318";
      if (key.textContent === "Alt") key.textContent = "\u2325";
      if (key.textContent === "Shift") key.textContent = "\u21E7";
    });
  }
  els.shortcutsDialog.showModal();
}

// Remember whether the sidebar is open, across guides and visits
function saveRailState() {
  try {
    window.localStorage.setItem(RAIL_KEY, state.railOpen ? "open" : "closed");
  } catch (error) {
    // Storage can be unavailable (private windows); the sidebar just won't be remembered
  }
}

// Put the sidebar back the way it was last left
function restoreRailState() {
  let saved = null;
  try {
    saved = window.localStorage.getItem(RAIL_KEY);
  } catch (error) {
    saved = null;
  }
  if (saved === "closed" && state.railOpen) toggleRail();
}

//----------------------------------
//  Keyboard
//----------------------------------

// True when typing in a field, where keys should do their normal thing
function isTyping(target) {
  return !!target.closest("input, textarea, select, [contenteditable=\"true\"]");
}

// Move the selection up or down the slide list
function selectNeighbor(step) {
  const index = getSlideIndex(state.selectedId) + step;
  const slide = guide.slides[index];
  if (!slide) return;
  selectSlide(slide.id);
  const row = els.slideList.querySelector("[data-id=\"" + slide.id + "\"] .slide-row__main");
  if (row) row.focus();
}

// Editor shortcuts: undo, redo, reorder, move between slides, delete
function handleKeydown(event) {
  if (els.app.hidden) return;
  if (event.key === "Escape") {
    if (state.multi.length && !document.querySelector("dialog[open]")) {
      clearChecked();
      return;
    }
    if (state.tool === "crop") {
      cancelCrop();
      return;
    }
    if (state.openMenu) {
      closeToolMenu(true);
      return;
    }
    if (!els.accentMenu.hidden) {
      toggleAccentMenu(false);
      els.accentButton.focus();
      return;
    }
    if (!els.preview.hidden && !els.confirmDialog.open) closePreview();
    return;
  }
  if (!els.preview.hidden || document.querySelector("dialog[open]")) return;
  if (isTyping(event.target)) return;
  if (event.key === "?") {
    event.preventDefault();
    openShortcuts();
    return;
  }

  const mod = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();

  if (mod && key === "z" && !event.shiftKey) {
    event.preventDefault();
    undo();
  } else if (mod && ((key === "z" && event.shiftKey) || key === "y")) {
    event.preventDefault();
    redo();
  } else if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
    event.preventDefault();
    const slide = getSelectedSlide();
    if (slide && moveSlide(slide.id, getSlideIndex(slide.id) + (event.key === "ArrowUp" ? -1 : 1))) {
      const row = els.slideList.querySelector("[data-id=\"" + slide.id + "\"] .slide-row__main");
      if (row) row.focus();
    }
  } else if (event.shiftKey && (event.key === "ArrowUp" || event.key === "ArrowDown") && (els.rail.contains(event.target) || event.target === document.body)) {
    event.preventDefault();
    extendSelection(event.key === "ArrowUp" ? -1 : 1);
  } else if ((event.key === "ArrowUp" || event.key === "ArrowDown") && (els.rail.contains(event.target) || event.target === document.body)) {
    event.preventDefault();
    selectNeighbor(event.key === "ArrowUp" ? -1 : 1);
  } else if (event.key === "Delete" && (els.rail.contains(event.target) || event.target === document.body)) {
    event.preventDefault();
    const slide = getSelectedSlide();
    if (state.multi.length) deleteChecked();
    else if (slide) deleteSlide(slide.id);
  }
}

//----------------------------------
//  Event Listeners
//----------------------------------

document.addEventListener("paste", handlePaste);
document.addEventListener("dragenter", handleFileDrag);
document.addEventListener("dragover", handleFileDrag);
document.addEventListener("dragleave", handleFileDragLeave);
document.addEventListener("drop", handleFileDrop);
document.addEventListener("keydown", handleKeydown);
document.addEventListener("keydown", handleHomeKeydown);

// Close the accent menu when clicking anywhere else
document.addEventListener("click", function (event) {
  if (!els.accentMenu.hidden && !els.accentMenu.contains(event.target) && !els.accentButton.contains(event.target)) toggleAccentMenu(false);
  if (state.openMenu && !event.target.closest(".tool-split")) closeToolMenu(false);
});

els.fileInput.addEventListener("change", function () {
  const file = els.fileInput.files[0];
  if (file) addImageToSlide(file, getSelectedSlide());
  els.fileInput.value = "";
});

document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "hidden") flushSave();
});
window.addEventListener("pagehide", flushSave);
window.addEventListener("beforeunload", function (event) {
  if (!saveTimer && !isSaving) return;
  flushSave();
  event.preventDefault();
  event.returnValue = "";
});

els.railTitleInput.addEventListener("input", function () {
  recordChange("guide-title");
  guide.title = els.railTitleInput.value;
});

els.undoButton.addEventListener("click", undo);
els.redoButton.addEventListener("click", redo);
els.railToggle.addEventListener("click", toggleRail);
els.accentButton.addEventListener("click", function () { toggleAccentMenu(); });
els.addSlide.addEventListener("click", openAddDialog);
els.miniAdd.addEventListener("click", openAddDialog);
els.addClose.addEventListener("click", function () { els.addDialog.close(); });
els.toastAction.addEventListener("click", function () {
  const handler = toastHandler;
  hideToast();
  if (handler) handler();
});
els.previewButton.addEventListener("click", openPreview);
els.previewBack.addEventListener("click", closePreview);
els.exportButton.addEventListener("click", exportGuide);
els.previewExport.addEventListener("click", exportGuide);
els.brandLink.addEventListener("click", function (event) {
  event.preventDefault();
  goHome();
});
els.openFileButton.addEventListener("click", function () { els.openInput.click(); });
els.openInput.addEventListener("change", function () {
  const file = els.openInput.files[0];
  els.openInput.value = "";
  if (file) openGuideFile(file);
});
els.aboutButton.addEventListener("click", function () { els.aboutDialog.showModal(); });
els.aboutShortcuts.addEventListener("click", function () {
  els.aboutDialog.close();
  openShortcuts();
});
window.addEventListener("hashchange", route);
window.addEventListener("popstate", route);
els.previewFrame.addEventListener("load", syncPreviewStart);
els.previewStage.addEventListener("scroll", sendPreviewView);
window.addEventListener("message", handlePreviewMessage);

// Re-place the step card when the window size changes
window.addEventListener("resize", function () {
  fitPreviewFrame();
  const slide = getSelectedSlide();
  const stage = els.panel.querySelector(".stage");
  if (stage && slide && slide.kind === "step" && slide.hotspot && state.tool !== "redact") placeStepCard(stage, slide);
  if (stage && slide && slide.kind === "overview" && state.selRegion !== null && state.tool !== "redact") placeRegionCard(stage, slide);
});

//----------------------------------
//  Initialization
//----------------------------------

// Open the browser database, then show Guides home or the guide in the address
async function init() {
  try {
    db = await openDatabase();
    setSaveStatus("saved");
  } catch (error) {
    db = null;
    setSaveStatus("error", getSaveErrorText(error));
  }
  restoreRailState();
  route();
}

init();
