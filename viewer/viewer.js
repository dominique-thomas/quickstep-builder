/*
  Project: QuickStep Builder
  Description: Renders a guide in the viewer (interactive and steps views) from the embedded guide data.
  Author: Dominique Thomas (github.com/dominique-thomas)
  Usage: Publicly accessible for demonstration and educational reference. Viewing is permitted; reuse, modification, or redistribution requires prior written permission.
*/

//----------------------------------
//  Global Variables
//----------------------------------

const VERBS = {
  click: "Click",
  double: "Double-click",
  right: "Right-click",
  type: "Type",
  shortcut: "Press"
};

const CALLOUT_LABELS = {
  note: "Note",
  caution: "Caution",
  warning: "Warning"
};

const CARD_WIDTH = 320;
const CARD_GAP = 26;
const REGION_GAP = 14;
const CARD_MARGIN = 12;
const DOCK_BELOW_WIDTH = 640;
const READING_LINE = 0.3;

const els = {
  title: document.getElementById("guide-title"),
  meta: document.getElementById("guide-meta"),
  pdfButton: document.getElementById("pdf-button"),
  toggleInteractive: document.getElementById("toggle-interactive"),
  toggleSteps: document.getElementById("toggle-steps"),
  interactiveView: document.getElementById("interactive-view"),
  stepsView: document.getElementById("steps-view"),
  player: document.getElementById("player"),
  playerStage: document.getElementById("player-stage"),
  playerImage: document.getElementById("player-image"),
  playerLayer: document.getElementById("player-layer"),
  cardDock: document.getElementById("card-dock"),
  stepsList: document.getElementById("steps-list"),
  liveRegion: document.getElementById("live-region")
};

const guide = loadGuide();
const slides = (guide.slides || []).filter(function (slide) { return !slide.hidden; });
const isEmbedded = window.parent !== window;

const state = {
  mode: "interactive",
  position: getStartPosition(),
  minimized: false,
  changelogOpen: false,
  region: 0
};

let resizeTimer = null;

//----------------------------------
//  Guide Data
//----------------------------------

// Read the guide JSON embedded in the page
function loadGuide() {
  const dataEl = document.getElementById("guide-data");
  try {
    return JSON.parse(dataEl.textContent);
  } catch (error) {
    console.error("QuickStep: could not read guide data", error);
    return { title: "Untitled guide", accent: "#5B3FD9", slides: [] };
  }
}

// Start on the slide named in the URL hash (#slide=3), otherwise the first slide
function getStartPosition() {
  const match = window.location.hash.match(/slide=(\d+)/);
  const index = match ? parseInt(match[1], 10) : 0;
  return Math.max(0, Math.min(slides.length - 1, index));
}

// Split a step into its sentence parts: verb, object, and optional result
function getSentenceParts(slide) {
  const verb = VERBS[slide.action] || VERBS.click;
  const obj = slide.obj || "";
  return { verb: verb, obj: obj, tail: slide.tail || "" };
}

// Build the full step sentence as plain text
function getSentence(slide) {
  const parts = getSentenceParts(slide);
  return endSentence([parts.verb, parts.obj, parts.tail].filter(Boolean).join(" "));
}

// Add a period unless the text already ends with punctuation
function endSentence(text) {
  return /[.!?…:;]["”')\]]*$/.test(text.trim()) ? text : text.replace(/\s+$/, "") + ".";
}

// The introduction's prerequisites, without empty entries
function getPrerequisites(slide) {
  return (slide.prerequisites || []).filter(function (item) { return item && item.trim(); });
}

// Read a region as one line of text: its name, its description, or both
function getRegionText(region) {
  if (region.name && region.description) return region.name + ". " + region.description;
  return region.name || region.description || "Untitled area";
}

// All step slides, in order
function getAllSteps() {
  return slides.filter(function (slide) { return slide.kind === "step"; });
}

// Number of a step within the guide (1-based)
function getStepNumber(slide) {
  return getAllSteps().indexOf(slide) + 1;
}

// The screenshot to show behind slides that have none: the first one for the intro, the last one for the conclusion
function getBackdropImage(slide) {
  const list = slide && slide.kind === "outro" ? slides.slice().reverse() : slides;
  const withImage = list.find(function (item) { return item.image; });
  return withImage ? withImage.image : "";
}

// Estimate reading time at about 200 words a minute plus a few seconds per step
function getReadingTime() {
  let words = 0;
  const countWords = function (text) {
    return (text || "").trim().split(/\s+/).filter(Boolean).length;
  };

  slides.forEach(function (slide) {
    words += slide.kind === "step" ? countWords(getSentence(slide)) : countWords(slide.kind === "outro" ? slide.heading : "");
    words += countWords(slide.body);
    if (slide.callout) words += countWords(slide.callout.text);
    getPrerequisites(slide).forEach(function (item) {
      words += countWords(item);
    });
    (slide.regions || []).forEach(function (region) {
      words += countWords(region.name) + countWords(region.description);
    });
  });

  const minutes = Math.round(((words / 200) * 60 + getAllSteps().length * 5) / 30) / 2;
  return minutes < 1 ? "under 1 min" : "about " + minutes + " min";
}

// Turn a "2026-11-10" date into "Nov 10, 2026"
function formatDate(value) {
  const parts = (value || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return value || "";
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

//----------------------------------
//  Theme
//----------------------------------

// Pick dark or white text so it stays readable on the accent color
function getTextColorFor(hex) {
  const clean = (hex || "").replace("#", "");
  if (clean.length !== 6) return "#FFFFFF";

  const channel = function (start) {
    const value = parseInt(clean.substr(start, 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return luminance > 0.35 ? "#18181B" : "#FFFFFF";
}

// Apply the guide's accent color to the whole page
function applyAccent() {
  const accent = guide.accent || "#5B3FD9";
  document.documentElement.style.setProperty("--accent", accent);
  document.documentElement.style.setProperty("--accent-text", getTextColorFor(accent));
}

//----------------------------------
//  DOM Helpers
//----------------------------------

// Create an element with an optional class name and text
function createEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

// Create a button with a class name, label text, and click handler
function createButton(className, text, onClick) {
  const button = createEl("button", className, text);
  button.type = "button";
  if (onClick) button.addEventListener("click", onClick);
  return button;
}

// Build the step sentence with the object in bold
function createSentence(slide, tag, className) {
  const parts = getSentenceParts(slide);
  const node = createEl(tag, className + " sentence");
  node.appendChild(document.createTextNode(parts.verb + " "));
  node.appendChild(createEl("strong", "", parts.obj.trim()));
  if (parts.tail.trim()) node.appendChild(document.createTextNode(" " + parts.tail.trim()));
  const raw = [parts.verb, parts.obj, parts.tail].filter(Boolean).join(" ");
  if (endSentence(raw) !== raw) node.appendChild(document.createTextNode("."));
  return node;
}

// Build the Prerequisites list for the introduction
function createPrerequisites(items) {
  const wrap = createEl("div", "prereqs");
  wrap.appendChild(createEl("h3", "prereqs__title", "Prerequisites"));
  const list = createEl("ul", "prereqs__list");
  items.forEach(function (item) {
    list.appendChild(createEl("li", "", item));
  });
  wrap.appendChild(list);
  return wrap;
}

// Build a Note, Caution, or Warning callout
function createCallout(callout) {
  const kind = CALLOUT_LABELS[callout.kind] ? callout.kind : "note";
  const box = createEl("div", "callout callout--" + kind);
  box.appendChild(createEl("strong", "callout__label", CALLOUT_LABELS[kind]));
  box.appendChild(createEl("span", "", callout.text));
  return box;
}

// Build a short horizontal line icon for the minimize button
function createMinus() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "15");
  svg.setAttribute("height", "15");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M6 12h12");
  svg.appendChild(path);
  return svg;
}

// Build a small chevron icon
function createChevron(direction) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "15");
  svg.setAttribute("height", "15");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", direction === "up" ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6");
  svg.appendChild(path);
  return svg;
}

// Announce a change to screen readers
function announce(message) {
  els.liveRegion.textContent = "";
  window.setTimeout(function () {
    els.liveRegion.textContent = message;
  }, 50);
}

//----------------------------------
//  Header
//----------------------------------

// Fill in the guide title and the step count / reading time line
function renderHeader() {
  const title = guide.title || "Untitled guide";
  const stepCount = getAllSteps().length;

  els.title.textContent = title;
  els.meta.textContent = stepCount + (stepCount === 1 ? " step" : " steps") + " · " + getReadingTime();
  document.title = title;
}

//----------------------------------
//  Navigation
//----------------------------------

// Move to a slide by index and redraw the interactive view
function goTo(index, options) {
  const next = Math.max(0, Math.min(slides.length - 1, index));
  const changed = next !== state.position;
  const target = slides[next];
  state.position = next;
  state.minimized = false;
  if (changed) state.changelogOpen = false;

  const regionCount = target && target.kind === "overview" ? (target.regions || []).length : 0;
  state.region = options && options.atEnd && regionCount ? regionCount - 1 : 0;

  renderInteractive({ focusCard: !options || options.focus !== false });
  announceSlide();
  notifyParent();
}

// Go forward one region on an overview, otherwise one slide
function goNext() {
  const slide = slides[state.position];
  if (slide && slide.kind === "overview" && state.region < (slide.regions || []).length - 1) {
    showRegion(state.region + 1);
  } else {
    goTo(state.position + 1);
  }
}

// Go back one region on an overview, otherwise one slide
function goBack() {
  const slide = slides[state.position];
  if (slide && slide.kind === "overview" && state.region > 0) {
    showRegion(state.region - 1);
  } else {
    goTo(state.position - 1, { atEnd: true });
  }
}

// Point the overview card at a region
function showRegion(index) {
  state.region = index;
  state.minimized = false;
  renderInteractive({ focusCard: true });
  announceSlide();
}

// Tell a parent page (the builder's Preview) which slide is showing
function notifyParent() {
  if (!isEmbedded) return;
  window.parent.postMessage({ type: "quickstep:position", index: state.position }, "*");
}

// Read out the current slide for screen readers
function announceSlide() {
  const slide = slides[state.position];
  if (!slide) return;

  if (slide.kind === "step") {
    announce("Step " + getStepNumber(slide) + " of " + getAllSteps().length + ": " + getSentence(slide));
  } else if (slide.kind === "overview") {
    const regions = slide.regions || [];
    const region = regions[state.region];
    announce("Layout overview" + (region ? ", area " + (state.region + 1) + " of " + regions.length + ": " + getRegionText(region) : ""));
  } else if (slide.kind === "intro") {
    announce("Intro: " + (guide.title || ""));
  } else {
    announce(slide.heading || "Complete");
  }
}

//----------------------------------
//  Interactive View
//----------------------------------

// Draw the current slide in interactive mode
function renderInteractive(options) {
  const slide = slides[state.position];
  els.playerLayer.textContent = "";
  els.cardDock.textContent = "";
  els.player.querySelectorAll(".step-card, .end-backdrop, .jump-menu").forEach(function (node) { node.remove(); });
  if (!slide) return;

  const imageSrc = slide.image || getBackdropImage(slide);
  els.playerImage.hidden = !imageSrc;
  if (imageSrc && els.playerImage.getAttribute("src") !== imageSrc) els.playerImage.src = imageSrc;
  else if (!imageSrc) els.playerImage.removeAttribute("src");
  sizePlayerStage();
  els.player.classList.toggle("player--docked", els.player.clientWidth < DOCK_BELOW_WIDTH);

  if (slide.kind === "step") {
    renderHotspot(slide);
    renderStepCard(slide, options);
  } else if (slide.kind === "overview") {
    renderRegions(slide);
    renderOverviewCard(slide, options);
  } else {
    renderEndCard(slide, options);
  }
}

// Fit the screenshot inside the 16:9 player at its own shape; plain bars fill any leftover space
function sizePlayerStage() {
  const width = els.playerImage.naturalWidth;
  const height = els.playerImage.naturalHeight;
  const ratio = width && height ? width / height : 16 / 9;
  els.playerStage.style.aspectRatio = String(ratio);
  els.playerStage.style.width = ratio >= 16 / 9 ? "100%" : "auto";
  els.playerStage.style.height = ratio >= 16 / 9 ? "auto" : "100%";
}

// Draw the hotspot for a step. It only marks where to look; Next and Back move between steps.
function renderHotspot(slide) {
  els.playerLayer.appendChild(createHotspot(slide, true));
}

// The hotspot in the guide's style (Pulse, Dot, or Box); the Pulse only animates when asked
function createHotspot(slide, animate) {
  const style = guide.hotspotStyle || "pulse";
  const spot = slide.hotspot || { x: 50, y: 50 };
  const marker = createEl("span", "hotspot hotspot--" + style);

  marker.setAttribute("aria-hidden", "true");

  if (style === "box") {
    const width = spot.w || 12;
    const height = spot.h || 8;
    marker.style.left = (spot.x - width / 2) + "%";
    marker.style.top = (spot.y - height / 2) + "%";
    marker.style.width = width + "%";
    marker.style.height = height + "%";
  } else {
    marker.style.left = spot.x + "%";
    marker.style.top = spot.y + "%";
  }

  if (style === "pulse" && animate) marker.appendChild(createEl("span", "hotspot__ping"));
  marker.appendChild(createEl("span", "hotspot__ring"));
  return marker;
}

// Build a row of progress dots
function createDots(count, activeIndex) {
  const dots = createEl("div", "dots");
  dots.setAttribute("aria-hidden", "true");
  for (let i = 0; i < count; i += 1) {
    let className = "dot";
    if (i === activeIndex) className += " dot--active";
    else if (activeIndex > -1 && i < activeIndex) className += " dot--done";
    dots.appendChild(createEl("span", className));
  }
  return dots;
}

// Build the Back / dots / Next row used on step and overview cards
function createCardNav(dotCount, dotIndex) {
  const nav = createEl("div", "step-card__nav");
  nav.appendChild(createButton("button button--text", "Back", goBack));
  nav.appendChild(createDots(dotCount, dotIndex));
  nav.appendChild(createButton("button button--primary", "Next", goNext));
  return nav;
}

// Build the card header: a label on the left, then optional extras and minimize on the right
function createCardHeader(labelText, extras) {
  const header = createEl("div", "step-card__header");
  const jump = createButton("step-card__count step-card__jump", labelText, function () { toggleJumpMenu(jump); });
  jump.setAttribute("aria-haspopup", "true");
  jump.setAttribute("aria-expanded", "false");
  jump.title = "Go to a step";
  jump.appendChild(createChevron("down"));
  header.appendChild(jump);

  const tools = createEl("div", "step-card__tools");
  (extras || []).forEach(function (node) { tools.appendChild(node); });
  const minimize = createButton("step-card__minimize", "", minimizeCard);
  minimize.setAttribute("aria-label", "Minimize step card");
  minimize.title = "Minimize step card (Esc)";
  minimize.appendChild(createMinus());
  tools.appendChild(minimize);
  header.appendChild(tools);
  return header;
}

// What a slide is called in the step menu
function getJumpLabel(slide) {
  if (slide.kind === "intro") return "Introduction";
  if (slide.kind === "outro") return "Conclusion";
  if (slide.kind === "overview") return "Layout overview";
  return getStepNumber(slide) + ". " + getSentence(slide);
}

// Open or close the list of every slide, under the card's label
function toggleJumpMenu(trigger) {
  const open = els.player.querySelector(".jump-menu");
  if (open) {
    closeJumpMenu(true);
    return;
  }
  const menu = createEl("div", "jump-menu");
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", "Go to a step");
  slides.forEach(function (slide, index) {
    const item = createButton("jump-menu__item", "", function () {
      closeJumpMenu(false);
      goTo(index);
    });
    item.setAttribute("role", "menuitem");
    item.title = getJumpLabel(slide);
    item.appendChild(createEl("span", "jump-menu__text", getJumpLabel(slide)));
    if (index === state.position) {
      item.classList.add("jump-menu__item--current");
      item.setAttribute("aria-current", "step");
    }
    menu.appendChild(item);
  });
  menu.addEventListener("keydown", handleJumpKey);
  els.player.appendChild(menu);

  const playerRect = els.player.getBoundingClientRect();
  const rect = trigger.getBoundingClientRect();
  const maxLeft = els.player.clientWidth - menu.offsetWidth - CARD_MARGIN;
  menu.style.left = Math.max(CARD_MARGIN, Math.min(maxLeft, rect.left - playerRect.left)) + "px";
  const below = rect.bottom - playerRect.top + 6;
  const room = els.player.clientHeight - below - CARD_MARGIN;
  if (room >= Math.min(menu.offsetHeight, 200)) {
    menu.style.top = below + "px";
    menu.style.maxHeight = room + "px";
  } else {
    const above = rect.top - playerRect.top - 6;
    menu.style.maxHeight = (above - CARD_MARGIN) + "px";
    menu.style.top = Math.max(CARD_MARGIN, above - menu.offsetHeight) + "px";
  }
  trigger.setAttribute("aria-expanded", "true");
  const current = menu.querySelector(".jump-menu__item--current") || menu.firstChild;
  current.scrollIntoView({ block: "nearest" });
  current.focus({ preventScroll: true });
  window.setTimeout(function () { document.addEventListener("pointerdown", closeJumpOnOutside); }, 0);
}

// Close the step menu, optionally putting focus back on its trigger
function closeJumpMenu(refocus) {
  const menu = els.player.querySelector(".jump-menu");
  if (menu) menu.remove();
  document.removeEventListener("pointerdown", closeJumpOnOutside);
  const trigger = els.player.querySelector(".step-card__jump");
  if (trigger) {
    trigger.setAttribute("aria-expanded", "false");
    if (refocus) trigger.focus({ preventScroll: true });
  }
}

// A click anywhere outside the step menu closes it
function closeJumpOnOutside(event) {
  if (!event.target.closest(".jump-menu, .step-card__jump")) closeJumpMenu(false);
}

// Up/Down move through the step menu, Home/End jump to the ends, Escape closes it
function handleJumpKey(event) {
  const items = Array.prototype.slice.call(event.currentTarget.querySelectorAll(".jump-menu__item"));
  const at = items.indexOf(document.activeElement);
  let next = -1;
  if (event.key === "ArrowDown") next = Math.min(items.length - 1, at + 1);
  else if (event.key === "ArrowUp") next = Math.max(0, at - 1);
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = items.length - 1;
  else if (event.key === "Escape" || event.key === "Tab") {
    if (event.key === "Escape") event.preventDefault();
    closeJumpMenu(event.key === "Escape");
  }
  if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "Escape") event.stopPropagation();
  if (next >= 0) {
    event.preventDefault();
    items[next].focus();
  }
}

// Collapse the current card into a small chip in the same spot
function minimizeCard() {
  state.minimized = true;
  renderInteractive({ focusCard: true });
}

// Bring the full card back from its chip
function restoreCard() {
  state.minimized = false;
  renderInteractive({ focusCard: true });
}

// Cards float over the screenshot, or sit below it on narrow screens
function getCardParent() {
  return els.player.classList.contains("player--docked") ? els.cardDock : els.player;
}

// Create an empty card shell with its pointer arrow
function createCardShell(className, label) {
  const card = createEl("div", "step-card " + (className || ""));
  card.tabIndex = -1;
  card.setAttribute("role", "group");
  card.setAttribute("aria-label", label);
  const arrow = createEl("span", "step-card__arrow");
  arrow.setAttribute("aria-hidden", "true");
  card.appendChild(arrow);
  return { card: card, arrow: arrow };
}

// Build the minimized chip, which keeps the card's spot
function createChip(labelText) {
  const shell = createCardShell("step-card--chip", labelText);
  const button = createButton("chip__button", "", restoreCard);
  button.setAttribute("aria-label", "Expand step card");
  button.title = "Expand step card";
  button.appendChild(createEl("span", "card-pill__dot"));
  button.appendChild(document.createTextNode(labelText));
  button.appendChild(createChevron("up"));
  shell.card.appendChild(button);
  return shell;
}

// Add a card to the page, place it next to its anchor, and focus it if asked
function mountCard(shell, anchor, place, gap, options) {
  getCardParent().appendChild(shell.card);
  positionCard(shell.card, shell.arrow, anchor, place, gap);
  if (options && options.focusCard) {
    const target = shell.card.querySelector(".chip__button") || shell.card;
    target.focus({ preventScroll: true });
  }
}

// Draw the floating card for a step, anchored to its hotspot
function renderStepCard(slide, options) {
  const steps = getAllSteps();
  const stepIndex = steps.indexOf(slide);
  const label = "Step " + getStepNumber(slide) + " of " + steps.length;
  const spot = slide.hotspot || { x: 50, y: 50 };
  const anchor = getHotspotAnchor(spot);

  const slideIndex = String(slides.indexOf(slide));
  if (state.minimized) {
    const chip = createChip(label);
    chip.card.dataset.prefer = slideIndex;
    mountCard(chip, anchor, slide.cardPlace, CARD_GAP, options);
    return;
  }

  const shell = createCardShell("", label);
  shell.card.appendChild(createCardHeader(label));
  shell.card.appendChild(createSentence(slide, "p", "step-card__title"));
  if (slide.callout && slide.callout.text) shell.card.appendChild(createCallout(slide.callout));
  shell.card.appendChild(createCardNav(steps.length, stepIndex));
  shell.card.dataset.prefer = slideIndex;
  mountCard(shell, anchor, slide.cardPlace, CARD_GAP, options);
}

// The area the card sits beside: the hotspot's point, or the whole box for the Box style
function getHotspotAnchor(spot) {
  if (guide.hotspotStyle !== "box") return { x1: spot.x, y1: spot.y, x2: spot.x, y2: spot.y };
  const w = spot.w || 12;
  const h = spot.h || 8;
  return { x1: spot.x - w / 2, y1: spot.y - h / 2, x2: spot.x + w / 2, y2: spot.y + h / 2 };
}

// Place a card beside its anchor (a point or a box, in percent), measuring its real size first
function positionCard(card, arrow, anchor, place, gap) {
  if (els.player.classList.contains("player--docked")) {
    card.classList.add("step-card--docked");
    return;
  }

  const playerWidth = els.player.clientWidth;
  const playerHeight = els.player.clientHeight;
  const stageLeft = els.playerStage.offsetLeft;
  const stageTop = els.playerStage.offsetTop;
  const stageWidth = els.playerStage.offsetWidth;
  const stageHeight = els.playerStage.offsetHeight;
  if (!card.classList.contains("step-card--chip")) {
    card.style.width = Math.min(CARD_WIDTH, playerWidth - CARD_MARGIN * 2) + "px";
  }

  const cardWidth = card.offsetWidth;
  const cardHeight = card.offsetHeight;
  const box = {
    x1: stageLeft + anchor.x1 / 100 * stageWidth,
    y1: stageTop + anchor.y1 / 100 * stageHeight,
    x2: stageLeft + anchor.x2 / 100 * stageWidth,
    y2: stageTop + anchor.y2 / 100 * stageHeight
  };
  const placement = getCardPlacement(box, playerWidth, playerHeight, cardWidth, cardHeight, place, gap, card.dataset.prefer ? getStickySide(card.dataset.prefer, cardWidth, cardHeight, gap) : null);

  card.style.left = placement.left + "px";
  card.style.top = placement.top + "px";
  arrow.className = "step-card__arrow step-card__arrow--" + placement.arrowSide;
  if (placement.arrowSide === "top" || placement.arrowSide === "bottom") {
    arrow.style.left = (placement.arrowOffset - 7) + "px";
  } else {
    arrow.style.top = (placement.arrowOffset - 7) + "px";
  }

  if (cardHeight > playerHeight - CARD_MARGIN * 2) {
    card.style.maxHeight = (playerHeight - CARD_MARGIN * 2) + "px";
    card.style.overflowY = "auto";
  }
}

// Turn a hotspot into its anchor box in player pixels
function getPlayerBox(spot) {
  const anchor = getHotspotAnchor(spot);
  const left = els.playerStage.offsetLeft;
  const top = els.playerStage.offsetTop;
  const width = els.playerStage.offsetWidth;
  const height = els.playerStage.offsetHeight;
  return { x1: left + anchor.x1 / 100 * width, y1: top + anchor.y1 / 100 * height, x2: left + anchor.x2 / 100 * width, y2: top + anchor.y2 / 100 * height };
}

// The side the previous step's card used, when that step's hotspot was close by, so near-identical steps keep their card on the same side
function getStickySide(slideIndex, cardWidth, cardHeight, gap) {
  const index = Number(slideIndex);
  const slide = slides[index];
  const prev = slides[index - 1];
  if (!slide || !prev || prev.kind !== "step" || slide.kind !== "step" || !isNearSpot(prev.hotspot, slide.hotspot)) return null;
  const prefer = getStickySide(index - 1, cardWidth, cardHeight, gap);
  return getCardPlacement(getPlayerBox(prev.hotspot), els.player.clientWidth, els.player.clientHeight, cardWidth, cardHeight, prev.cardPlace, gap, prefer).side;
}

// Whether two hotspots sit within about 15% of the screenshot of each other
function isNearSpot(a, b) {
  if (!a || !b) return false;
  return Math.abs(a.x - b.x) <= 15 && Math.abs(a.y - b.y) <= 15;
}

// Work out which side of the anchor the card fits on, and where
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

  // Nothing fits outside the anchor (a very large box): sit inside its top-left corner
  if (!side) {
    return {
      left: clamp(box.x1 + CARD_MARGIN, CARD_MARGIN, width - cardWidth - CARD_MARGIN),
      top: clamp(box.y1 + CARD_MARGIN, CARD_MARGIN, Math.max(CARD_MARGIN, height - cardHeight - CARD_MARGIN)),
      side: null,
      arrowSide: "none",
      arrowOffset: 0
    };
  }

  if (side === "below" || side === "above") {
    const left = clamp(cx - cardWidth / 2, CARD_MARGIN, width - cardWidth - CARD_MARGIN);
    const top = side === "below" ? box.y2 + gap : box.y1 - gap - cardHeight;
    return {
      left: left,
      top: clamp(top, CARD_MARGIN, Math.max(CARD_MARGIN, height - cardHeight - CARD_MARGIN)),
      side: side,
      arrowSide: side === "below" ? "top" : "bottom",
      arrowOffset: clamp(cx - left, 20, cardWidth - 20)
    };
  }

  const top = clamp(cy - cardHeight / 2, CARD_MARGIN, Math.max(CARD_MARGIN, height - cardHeight - CARD_MARGIN));
  return {
    left: side === "right" ? box.x2 + gap : box.x1 - gap - cardWidth,
    top: top,
    side: side,
    arrowSide: side === "right" ? "left" : "right",
    arrowOffset: clamp(cy - top, 20, cardHeight - 20)
  };
}

// Draw the numbered areas on an overview slide; the active one is highlighted
function renderRegions(slide) {
  (slide.regions || []).forEach(function (region, i) {
    const box = createButton("region" + (i === state.region ? " region--active" : ""), "", function () {
      showRegion(i);
    });
    box.style.left = region.x + "%";
    box.style.top = region.y + "%";
    box.style.width = region.w + "%";
    box.style.height = region.h + "%";
    box.setAttribute("aria-label", "Area " + (i + 1) + ": " + getRegionText(region));
    if (i === state.region) box.setAttribute("aria-current", "true");
    if (region.x < 2 || region.y < 4) box.classList.add("region--badge-inside");

    const badge = createEl("span", "region__badge", String(i + 1));
    badge.setAttribute("aria-hidden", "true");
    box.appendChild(badge);
    els.playerLayer.appendChild(box);
  });
}

// Draw the overview card, pointing at the current region (a short tour)
function renderOverviewCard(slide, options) {
  const regions = slide.regions || [];
  const region = regions[state.region];
  const label = region ? "Layout overview · " + (state.region + 1) + " of " + regions.length : "Layout overview";

  if (!region) {
    const plain = createCardShell("step-card--overview", "Layout overview");
    plain.card.appendChild(createCardHeader("Layout overview"));
    plain.card.appendChild(createCardNav(0, -1));
    getCardParent().appendChild(plain.card);
    if (els.player.classList.contains("player--docked")) plain.card.classList.add("step-card--docked");
    if (options && options.focusCard) plain.card.focus({ preventScroll: true });
    return;
  }

  const anchor = { x1: region.x, y1: region.y, x2: region.x + region.w, y2: region.y + region.h };
  if (state.minimized) {
    mountCard(createChip(label), anchor, "auto", REGION_GAP, options);
    return;
  }

  const shell = createCardShell("", label);
  shell.card.appendChild(createCardHeader(label));
  shell.card.appendChild(createEl("p", "step-card__title", region.name || region.description || "Untitled area"));
  if (region.name && region.description) shell.card.appendChild(createEl("p", "step-card__desc", region.description));
  if (state.region === 0 && slide.callout && slide.callout.text) shell.card.appendChild(createCallout(slide.callout));
  shell.card.appendChild(createCardNav(regions.length, state.region));
  mountCard(shell, anchor, "auto", REGION_GAP, options);
}

// Draw the intro or outro card: centered over the dimmed screenshot, or below the plain screenshot on narrow screens
function renderEndCard(slide, options) {
  const isIntro = slide.kind === "intro";
  const backdrop = createEl("div", "end-backdrop");
  const card = createEl("div", "end-card");
  card.tabIndex = -1;
  card.setAttribute("role", "group");
  card.setAttribute("aria-label", isIntro ? "Introduction" : "Conclusion");

  card.appendChild(createEl("h2", "end-card__title", isIntro ? (guide.title || "Untitled guide") : (slide.heading || "Complete")));
  if (slide.body) card.appendChild(createEl("p", "end-card__body", slide.body));
  if (isIntro && getPrerequisites(slide).length) card.appendChild(createPrerequisites(getPrerequisites(slide)));
  if (slide.callout && slide.callout.text) card.appendChild(createCallout(slide.callout));
  if (isIntro && slide.changelog && slide.changelog.length) card.appendChild(createChangelogToggle(slide.changelog));

  const actions = createEl("div", "end-card__actions");
  if (isIntro) {
    actions.appendChild(createButton("button button--primary", "Start", goNext));
  } else {
    actions.appendChild(createButton("button button--text end-card__back", "Back", goBack));
    actions.appendChild(createButton("button button--secondary", "View as steps", function () {
      setMode("steps");
    }));
    actions.appendChild(createButton("button button--primary", "Start over", function () {
      goTo(0);
    }));
  }
  card.appendChild(actions);

  if (els.player.classList.contains("player--docked")) {
    card.classList.add("end-card--docked");
    els.cardDock.appendChild(card);
  } else {
    backdrop.appendChild(card);
    els.player.appendChild(backdrop);
  }
  if (options && options.focusCard) card.focus({ preventScroll: true });
}

// Build the quiet "Updated ... · See changes" link and its list
function createChangelogToggle(changelog) {
  const wrap = createEl("div", "");
  const latest = formatDate(changelog[0].date);
  const link = createButton("changelog-link", "Updated " + latest + " · " + (state.changelogOpen ? "Hide changes" : "See changes"), function () {
    state.changelogOpen = !state.changelogOpen;
    renderInteractive({ focusCard: false });
    const again = els.player.querySelector(".changelog-link");
    if (again) again.focus();
  });
  link.setAttribute("aria-expanded", String(state.changelogOpen));
  wrap.appendChild(link);
  if (state.changelogOpen) wrap.appendChild(createChangelogList(changelog));
  return wrap;
}

// Build the list of dated changelog entries
function createChangelogList(changelog) {
  const list = createEl("div", "changelog-list");
  changelog.forEach(function (entry) {
    const row = createEl("div", "changelog-row");
    row.appendChild(createEl("span", "changelog-row__date", formatDate(entry.date)));
    row.appendChild(createEl("span", "", entry.text));
    list.appendChild(row);
  });
  return list;
}

//----------------------------------
//  Steps View
//----------------------------------

// Draw the written steps list (also used for the PDF)
function renderSteps() {
  els.stepsList.textContent = "";
  let stepNumber = 0;

  slides.forEach(function (slide, index) {
    let card = null;
    if (slide.kind === "intro") {
      card = createIntroCard(slide, index);
    } else if (slide.kind === "overview") {
      card = createOverviewStepsCard(slide, index);
    } else if (slide.kind === "step") {
      stepNumber += 1;
      card = createStepsCard(slide, index, stepNumber);
    } else if (slide.kind === "outro") {
      card = createOutroCard(slide, index);
    }
    if (!card) return;
    card.dataset.index = String(index);
    els.stepsList.appendChild(card);
  });
}

// The line, measured from the top of the window, that decides which card is being read
function getReadingLine() {
  const header = document.querySelector(".viewer-header");
  const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
  return headerBottom + (window.innerHeight - headerBottom) * READING_LINE;
}

// Add just enough space below the last card for it to scroll up to the reading line
function updateStepsSpacer() {
  const cards = els.stepsList.querySelectorAll(".steps-card");
  els.stepsList.style.paddingBottom = "";
  if (isEmbedded || !cards.length || state.mode !== "steps") return;
  const last = cards[cards.length - 1];
  const line = getReadingLine();
  let padding = 0;
  for (let pass = 0; pass < 2; pass += 1) {
    const targetScroll = last.getBoundingClientRect().top + window.scrollY - line;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const shortfall = targetScroll - maxScroll;
    if (shortfall <= 0) break;
    padding += shortfall;
    els.stepsList.style.paddingBottom = padding + "px";
  }
}

// Find the slide being read in the steps view: the last card that starts above the reading line
function getTopStepsIndex() {
  const line = getReadingLine();
  const cards = els.stepsList.querySelectorAll(".steps-card");
  let index = cards.length ? Number(cards[0].dataset.index) : state.position;
  for (let i = 0; i < cards.length; i += 1) {
    if (cards[i].getBoundingClientRect().top <= line + 2) index = Number(cards[i].dataset.index);
  }
  return index;
}

// Find which steps-view card matches the slide showing in interactive mode
function getCurrentStepsIndex() {
  return state.position;
}

// Build the Intro card for the steps view
function createIntroCard(slide, index) {
  const card = createEl("section", "steps-card");
  if (index === getCurrentStepsIndex()) card.classList.add("steps-card--current");
  card.appendChild(createEl("h2", "eyebrow", "Introduction"));
  if (slide.body) card.appendChild(createEl("p", "steps-card__body", slide.body));
  if (getPrerequisites(slide).length) card.appendChild(createPrerequisites(getPrerequisites(slide)));
  if (slide.callout && slide.callout.text) card.appendChild(createCallout(slide.callout));
  if (slide.changelog && slide.changelog.length) {
    const changelog = createEl("div", "steps-card__changelog");
    changelog.appendChild(createEl("h3", "changelog__title", "Changelog"));
    changelog.appendChild(createChangelogList(slide.changelog));
    card.appendChild(changelog);
  }
  return card;
}

// Build the screenshot for a steps-view card
function createStepsImage(slide, label) {
  const frame = createEl("div", "steps-card__image");
  const img = createEl("img");
  img.src = slide.image || "";
  img.alt = "Screenshot for " + label;
  frame.appendChild(img);
  return frame;
}

// Build an overview card with numbered regions and a legend
function createOverviewStepsCard(slide, index) {
  const card = createEl("section", "steps-card");
  if (index === getCurrentStepsIndex()) card.classList.add("steps-card--current");
  card.appendChild(createEl("span", "eyebrow", "Layout overview"));

  const image = createStepsImage(slide, "the overview");
  (slide.regions || []).forEach(function (region, i) {
    const box = createEl("span", "steps-card__region");
    box.style.left = region.x + "%";
    box.style.top = region.y + "%";
    box.style.width = region.w + "%";
    box.style.height = region.h + "%";
    if (region.x < 2 || region.y < 4) box.classList.add("region--badge-inside");
    box.appendChild(createEl("span", "region__badge", String(i + 1)));
    image.appendChild(box);
  });
  card.appendChild(image);

  const legend = createEl("ol", "legend");
  (slide.regions || []).forEach(function (region, i) {
    const item = createEl("li", "legend__item");
    item.appendChild(createEl("span", "legend__number", String(i + 1)));
    const text = createEl("div", "legend__text");
    text.appendChild(createEl("strong", "legend__name", region.name || region.description || "Untitled area"));
    if (region.name && region.description) text.appendChild(createEl("span", "legend__desc", region.description));
    item.appendChild(text);
    legend.appendChild(item);
  });
  card.appendChild(legend);
  if (slide.callout && slide.callout.text) card.appendChild(createCallout(slide.callout));
  return card;
}

// Build a numbered step card for the steps view
function createStepsCard(slide, index, stepNumber) {
  const card = createEl("article", "steps-card");
  if (index === getCurrentStepsIndex()) card.classList.add("steps-card--current");

  card.appendChild(createEl("span", "eyebrow", "Step " + stepNumber));
  card.appendChild(createSentence(slide, "h2", "steps-card__title"));
  if (slide.callout && slide.callout.text) card.appendChild(createCallout(slide.callout));

  const image = createStepsImage(slide, "step " + stepNumber);
  image.appendChild(createHotspot(slide, false));
  card.appendChild(image);
  return card;
}


// Build the closing card for the steps view
function createOutroCard(slide, index) {
  const card = createEl("section", "steps-card");
  if (index === getCurrentStepsIndex()) card.classList.add("steps-card--current");
  card.appendChild(createEl("h2", "eyebrow", "Conclusion"));
  if (slide.body) card.appendChild(createEl("p", "steps-card__body", slide.body));
  if (slide.callout && slide.callout.text) card.appendChild(createCallout(slide.callout));
  return card;
}

//----------------------------------
//  View Modes
//----------------------------------

// Switch between the interactive and steps views
function setMode(mode) {
  const topIndex = state.mode === "steps" && mode === "interactive" ? getTopStepsIndex() : null;
  state.mode = mode;
  const isInteractive = mode === "interactive";

  els.interactiveView.hidden = !isInteractive;
  els.stepsView.hidden = isInteractive;
  els.pdfButton.hidden = isInteractive;
  els.toggleInteractive.setAttribute("aria-pressed", String(isInteractive));
  els.toggleSteps.setAttribute("aria-pressed", String(!isInteractive));

  if (isInteractive && topIndex !== null && topIndex !== state.position) {
    goTo(topIndex, { focus: false });
  } else if (isInteractive) {
    renderInteractive({ focusCard: false });
  } else {
    renderSteps();
    updateStepsSpacer();
    const current = els.stepsList.querySelector(".steps-card--current");
    if (current && slides[state.position].kind !== "intro") current.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }
}

//----------------------------------
//  Event Listeners
//----------------------------------

els.toggleInteractive.addEventListener("click", function () {
  setMode("interactive");
});

els.toggleSteps.addEventListener("click", function () {
  setMode("steps");
});

els.pdfButton.addEventListener("click", function () {
  window.print();
});

// Arrow keys move between slides (and overview areas); Escape minimizes the card
els.player.addEventListener("keydown", function (event) {
  if (event.target.closest(".changelog-link")) return;
  const kind = slides[state.position] ? slides[state.position].kind : "";
  if (event.key === "ArrowRight") {
    event.preventDefault();
    goNext();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    goBack();
  } else if (event.key === "Escape" && (kind === "step" || kind === "overview") && !state.minimized) {
    event.preventDefault();
    minimizeCard();
  }
});

// Make sure the PDF always has the latest steps list
window.addEventListener("beforeprint", renderSteps);

// Re-place the card when the window size changes
window.addEventListener("resize", function () {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(function () {
    if (state.mode === "interactive") renderInteractive({ focusCard: false });
    else updateStepsSpacer();
  }, 120);
});

// Let the builder's Preview jump to a slide
window.addEventListener("message", function (event) {
  const data = event.data || {};
  if (data.type === "quickstep:goto" && typeof data.index === "number") {
    goTo(data.index, { focus: false });
  }
});

//----------------------------------
//  Initialization
//----------------------------------

applyAccent();
renderHeader();
renderSteps();
setMode("interactive");
// Each new screenshot can have its own shape, so redraw once it has loaded
els.playerImage.addEventListener("load", function () {
  if (state.mode !== "interactive") return;
  const hadFocus = els.player.contains(document.activeElement);
  renderInteractive({ focusCard: hadFocus });
});
