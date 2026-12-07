const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.querySelector(".sr-only").textContent = isOpen
    ? "Close navigation menu"
    : "Open navigation menu";
  primaryNav.classList.toggle("is-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isExpanded);
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

const revealTargets = document.querySelectorAll([
  ".intro-heading",
  ".intro-copy",
  ".value-card",
  ".mission-heading",
  ".mission-card",
  ".learning-copy",
  ".learning-list article",
  ".clubs-heading > *",
  ".club-card",
  ".gallery-heading > *",
  ".gallery-card",
  ".enrollment-top > *",
  ".step",
  ".inquiry-form",
  ".school-calendar",
  ".closing-content",
].join(", "));
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("has-scroll-reveal");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealTargets.forEach((target) => {
    target.dataset.reveal = "";
    revealObserver.observe(target);
  });
}

const siteHeader = document.querySelector(".site-header");
const backToTop = document.querySelector(".back-to-top");
let pageChromeFrame = 0;

function updatePageChrome() {
  pageChromeFrame = 0;
  const hasScrolled = window.scrollY > 12;
  siteHeader.classList.toggle("is-scrolled", hasScrolled);
  backToTop.hidden = window.scrollY < 500;

  if (window.scrollY < 200) {
    sectionLinks.forEach((link) => link.removeAttribute("aria-current"));
  }
}

function parseCsvRows(csv) {
  const rows = [];
  let row = [];
  let field = "";
  let insideQuotes = false;

  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];

    if (insideQuotes) {
      if (character === '"' && csv[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        insideQuotes = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      insideQuotes = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && csv[index + 1] === "\n") index += 1;
      row.push(field);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((value) => value.trim() !== "")) rows.push(row);
  }

  return rows;
}

const demoSessionStorageKey = "dhla-demo-session";
const acceptedApplicationStatusStorageKey = "dhla-demo-accepted-application-status";

function getDemoSession() {
  const savedSession = sessionStorage.getItem(demoSessionStorageKey);
  if (!savedSession) return null;

  try {
    const account = JSON.parse(savedSession);
    if (account && typeof account.email === "string") return account;
    sessionStorage.removeItem(demoSessionStorageKey);
    return null;
  } catch (error) {
    console.error("Unable to read the demo account session.", error);
    sessionStorage.removeItem(demoSessionStorageKey);
    return null;
  }
}

const sessionAction = document.querySelector("[data-session-action]");
if (sessionAction) {
  const demoSession = getDemoSession();
  if (demoSession) {
    sessionAction.textContent = "Sign out";
    sessionAction.href = "#";
    sessionAction.setAttribute("aria-label", `Sign out ${demoSession.email}`);
    sessionAction.addEventListener("click", (event) => {
      event.preventDefault();
      sessionStorage.removeItem(demoSessionStorageKey);
      sessionStorage.removeItem(acceptedApplicationStatusStorageKey);
      localStorage.removeItem("dhla-demo-account-email");
      window.location.assign("login.html");
    });
  }
}

window.addEventListener("scroll", () => {
  if (!pageChromeFrame) {
    pageChromeFrame = window.requestAnimationFrame(updatePageChrome);
  }
}, { passive: true });

const sectionLinks = [...primaryNav.querySelectorAll('a[href^="#"]')];
const navSections = [...new Set(sectionLinks.map((link) => link.hash.slice(1)))]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const activeSection = entries.find((entry) => entry.isIntersecting)?.target;
    if (!activeSection) return;

    sectionLinks.forEach((link) => {
      if (link.hash === `#${activeSection.id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }, { rootMargin: "-25% 0px -65% 0px" });

  navSections.forEach((section) => sectionObserver.observe(section));
}

updatePageChrome();

const inquiryForm = document.querySelector("#inquiry-form");
if (inquiryForm) {
const formFeedback = document.querySelector("#form-feedback");
const statusFeedback = document.querySelector("#status-feedback");
const gradeSelect = document.querySelector("#grade");
const strandRow = document.querySelector("#strand-row");
const strandSelect = document.querySelector("#strand");
const submitButton = inquiryForm.querySelector('button[type="submit"]');
const responseFrame = document.querySelector('iframe[name="google-form-response"]');
const applicationStatusTrigger = document.querySelector("#application-status-trigger");
const signedInEmail = document.querySelector("#signed-in-email");
let submissionInProgress = false;
let statusCheckInProgress = false;
let accountStatusRefreshTimer = null;

function updateStrandField() {
  const isSeniorHigh = gradeSelect.value === "SHS";
  strandRow.hidden = !isSeniorHigh;
  strandSelect.disabled = !isSeniorHigh;
  strandSelect.required = isSeniorHigh;

  if (!isSeniorHigh) {
    strandSelect.value = "";
  }
}

gradeSelect.addEventListener("change", updateStrandField);
updateStrandField();

const applicationStatusCsvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSdLE3Iwag4JTKcZs8JPrwL2Gj4L9eQG6GycI-1BOqQMvcEzcozHvYJ7lVTk_rUJW5NmSS2Bx3JAO-t/pub?output=csv";
const inquiryEmailInput = inquiryForm.querySelector("#email");
const accountStatusRefreshInterval = 5000;

function displayApplicationStatus(kind, status, detail) {
  const statusKey = JSON.stringify([kind, status, detail]);
  if (statusFeedback.dataset.statusKey !== statusKey) {
    statusFeedback.className = `status-feedback status-${kind}`;
    statusFeedback.setAttribute("role", "region");
    statusFeedback.setAttribute("aria-label", "Enrollment application status");
    const badge = makeElement("span", "status-badge", status);
    const message = makeElement("p", "status-detail", detail);
    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");
    const updated = makeElement("span", "status-updated");
    updated.setAttribute("aria-live", "off");
    statusFeedback.replaceChildren(badge, message, updated);
    statusFeedback.dataset.statusKey = statusKey;
  }
  const updated = statusFeedback.querySelector(".status-updated");
  const refreshNote = kind === "accepted"
    ? "refresh paused for this session"
    : "auto-refreshes every 5 seconds";
  updated.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · ${refreshNote}`;
  updated.classList.remove("is-stale");
  updated.removeAttribute("title");
  statusFeedback.hidden = false;
}

async function lookupApplication(email) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  let response;
  try {
    response = await fetch(applicationStatusCsvUrl, {
      cache: "no-store",
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timeout);
  }
  if (!response.ok) {
    throw new Error(`The published spreadsheet returned ${response.status}.`);
  }

  const rows = parseCsvRows(await response.text());
  const headers = rows.shift()?.map((header) => header.trim().replace(/^\uFEFF/, "").toLowerCase()) ?? [];
  const emailColumn = headers.indexOf("email address");
  const statusColumn = headers.indexOf("status");
  if (emailColumn < 0 || statusColumn < 0) {
    throw new Error("The published spreadsheet needs “Email Address” and “Status” columns.");
  }
  const matchingRow = rows.slice().reverse().find((values) => (
    (values[emailColumn] ?? "").trim().toLowerCase() === email.trim().toLowerCase()
  ));
  if (!matchingRow) return null;

  const recordedStatus = (matchingRow[statusColumn] ?? "").trim();
  const status = recordedStatus || "Pending";
  const normalizedStatus = status.toLocaleLowerCase();
  const kind = normalizedStatus === "accepted"
    ? "accepted"
    : normalizedStatus === "pending" || !recordedStatus
      ? "pending"
      : "other";
  const detail = !recordedStatus
    ? "No review status has been entered yet; this demo shows it as pending."
    : kind === "accepted"
      ? "Your application is marked as accepted."
      : kind === "pending"
        ? "Your application is awaiting review."
        : "This is the latest status listed for your application.";
  return { kind, status, detail };
}

function showStatus(kind, status, detail, { focus = true } = {}) {
  displayApplicationStatus(kind, status, detail);
  if (focus) statusFeedback.focus();
}

function setSessionAccount(email) {
  inquiryEmailInput.value = email;
  signedInEmail.textContent = `This inquiry will be sent as ${email}.`;
  signedInEmail.hidden = false;
}

function showSignInRequired({ focus = true } = {}) {
  displayApplicationStatus("not-found", "Sign in required", "Sign in to check your application status or send an enrollment inquiry.");
  statusFeedback.querySelector(".status-updated").hidden = true;
  if (!statusFeedback.querySelector(".status-sign-in-link")) {
    const signInLink = makeElement("a", "status-sign-in-link", "Sign in");
    signInLink.href = "login.html";
    statusFeedback.append(signInLink);
  }
  inquiryForm.hidden = true;
  if (focus) statusFeedback.focus();
}

function showNoApplicationMessage(detail, { focus = true } = {}) {
  showStatus("not-found", "No application found", detail, { focus });
  inquiryForm.hidden = false;
}

function getAcceptedStatusForSession(email) {
  const savedStatus = sessionStorage.getItem(acceptedApplicationStatusStorageKey);
  if (!savedStatus) return null;

  try {
    const application = JSON.parse(savedStatus);
    if (
      application
      && application.email?.toLowerCase() === email.toLowerCase()
      && application.kind === "accepted"
      && typeof application.status === "string"
      && typeof application.detail === "string"
    ) {
      return application;
    }
  } catch (error) {
    console.error("Unable to read the accepted application status for this session.", error);
  }

  sessionStorage.removeItem(acceptedApplicationStatusStorageKey);
  return null;
}

async function checkAndDisplayAccount(email, { focus = true } = {}) {
  const signedInAccount = getDemoSession();
  if (!signedInAccount?.email || signedInAccount.email.toLowerCase() !== email.toLowerCase()) {
    showSignInRequired({ focus });
    return null;
  }
  if (statusCheckInProgress) return null;
  statusCheckInProgress = true;
  try {
    const application = await lookupApplication(email);
    if (getDemoSession()?.email.toLowerCase() !== email.toLowerCase()) {
      return null;
    }
    if (application) {
      showStatus(application.kind, application.status, application.detail, { focus });
      inquiryForm.hidden = true;
      if (application.kind === "accepted") {
        sessionStorage.setItem(acceptedApplicationStatusStorageKey, JSON.stringify({
          email: email.toLowerCase(),
          ...application,
        }));
        stopAccountStatusRefresh();
      }
    } else {
      showNoApplicationMessage("No inquiry is recorded for this email yet. You can complete the form below.", { focus });
    }
    return application;
  } finally {
    statusCheckInProgress = false;
  }
}

function stopAccountStatusRefresh() {
  if (accountStatusRefreshTimer !== null) {
    window.clearInterval(accountStatusRefreshTimer);
    accountStatusRefreshTimer = null;
  }
}

function startAccountStatusRefresh(email) {
  stopAccountStatusRefresh();
  accountStatusRefreshTimer = window.setInterval(async () => {
    if (statusCheckInProgress || getDemoSession()?.email.toLowerCase() !== email.toLowerCase()) return;

    try {
      await checkAndDisplayAccount(email, { focus: false });
    } catch (error) {
      console.error("Unable to refresh the application status.", error);
      if (getDemoSession()?.email.toLowerCase() === email.toLowerCase()) {
        const updated = statusFeedback.querySelector(".status-updated");
        if (updated) {
          updated.textContent = "Could not refresh; retrying in 5 seconds";
          updated.title = error.message;
          updated.classList.add("is-stale");
        }
      }
    }
  }, accountStatusRefreshInterval);
}

applicationStatusTrigger.addEventListener("click", async () => {
  const signedInAccount = getDemoSession();
  if (!signedInAccount?.email) {
    showSignInRequired();
    return;
  }
  const acceptedStatus = getAcceptedStatusForSession(signedInAccount.email);
  if (acceptedStatus) {
    showStatus(acceptedStatus.kind, acceptedStatus.status, acceptedStatus.detail);
    inquiryForm.hidden = true;
    return;
  }
  if (statusCheckInProgress) return;

  applicationStatusTrigger.disabled = true;
  try {
    await checkAndDisplayAccount(signedInAccount.email);
  } catch (error) {
    console.error("Unable to check the application status.", error);
    showStatus(
      "unavailable",
      "Status unavailable",
      error.name === "AbortError"
        ? "The status check timed out. Please try again."
        : "The published spreadsheet could not be reached. Please try again later.",
    );
  } finally {
    applicationStatusTrigger.disabled = false;
  }
});

inquiryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!inquiryForm.reportValidity() || submissionInProgress || statusCheckInProgress) return;
  const signedInAccount = getDemoSession();
  if (!signedInAccount?.email) {
    showSignInRequired();
    return;
  }
  const email = signedInAccount.email.trim().toLowerCase();
  inquiryEmailInput.value = email;
  submitButton.disabled = true;
  formFeedback.textContent = "Checking for an existing inquiry before sending…";
  formFeedback.hidden = false;

  try {
    const application = await lookupApplication(email);
    if (application) {
      showStatus(application.kind, application.status, "An inquiry with this email is already recorded. No duplicate inquiry was sent.");
      inquiryForm.hidden = true;
      return;
    }

    showNoApplicationMessage("No previous inquiry was found. Your inquiry is being sent now.");
    if (getDemoSession()?.email.toLowerCase() !== email) {
      showSignInRequired();
      return;
    }
    formFeedback.textContent = "Sending your inquiry to Google Forms…";
    formFeedback.hidden = false;
    submissionInProgress = true;
    HTMLFormElement.prototype.submit.call(inquiryForm);
  } catch (error) {
    console.error("Unable to check for an existing inquiry.", error);
    showStatus(
      "unavailable",
      "Unable to verify",
      error.name === "AbortError"
        ? "The spreadsheet check timed out. Your inquiry was not sent; please try again."
        : "The spreadsheet could not be reached. Your inquiry was not sent; please try again later or contact the academy.",
    );
    formFeedback.textContent = "Your inquiry was not sent because the duplicate check could not be completed.";
    formFeedback.hidden = false;
  } finally {
    if (!submissionInProgress) submitButton.disabled = false;
  }
});

const signedInAccount = getDemoSession();
if (signedInAccount?.email) {
  setSessionAccount(signedInAccount.email);
  const acceptedStatus = getAcceptedStatusForSession(signedInAccount.email);
  if (acceptedStatus) {
    showStatus(acceptedStatus.kind, acceptedStatus.status, acceptedStatus.detail, { focus: false });
    inquiryForm.hidden = true;
  } else {
    inquiryForm.hidden = false;
    startAccountStatusRefresh(signedInAccount.email);
    checkAndDisplayAccount(signedInAccount.email, { focus: false }).catch((error) => {
      console.error("Unable to check the signed-in account application status.", error);
      showStatus("unavailable", "Status unavailable", "The spreadsheet could not be reached. Automatic checks will retry every 5 seconds.", { focus: false });
      const updated = statusFeedback.querySelector(".status-updated");
      if (updated) {
        updated.textContent = "Could not refresh; retrying in 5 seconds";
        updated.classList.add("is-stale");
      }
    });
  }
} else {
  showSignInRequired({ focus: false });
}

responseFrame.addEventListener("load", () => {
  if (!submissionInProgress) return;

  submissionInProgress = false;
  submitButton.disabled = false;
  formFeedback.replaceChildren(
    document.createTextNode("Google Forms may require sign-in, and this page cannot confirm whether your inquiry was accepted. If prompted, open the form directly or contact the academy: "),
  );
  const formLink = document.createElement("a");
  formLink.href = "https://docs.google.com/forms/d/e/1FAIpQLSd4diHGpYbc2F1xBsvnhcep1Gwej70uXtsUgeBL7k_y_dfuPQ/viewform";
  formLink.target = "_blank";
  formLink.rel = "noopener noreferrer";
  formLink.textContent = "open the Google Form";
  formFeedback.append(formLink, document.createTextNode(" or email deehwaliongacademy@gmail.com."));
  formFeedback.focus();
});
}

function makeElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function makeIcon(name, className = "icon") {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  icon.classList.add(...className.split(" "));
  icon.setAttribute("aria-hidden", "true");
  use.setAttribute("href", `#icon-${name}`);
  icon.append(use);
  return icon;
}

function createCarouselCard(item, index, total, kind) {
  const card = makeElement(kind === "gallery" ? "figure" : "article", `${kind}-card`);
  card.classList.add("carousel-slide");
  if (kind !== "gallery") card.classList.add("update-card");
  card.setAttribute("role", "group");
  card.setAttribute("aria-roledescription", kind === "gallery" ? "slide" : "slide");
  card.setAttribute("aria-label", `${index + 1} of ${total}`);

  if (kind === "gallery") {
    const imageWrap = makeElement("div", "gallery-image");
    const image = makeElement("img");
    image.src = item.image;
    image.alt = item.imageAlt;
    image.loading = index === 0 ? "eager" : "lazy";
    image.decoding = "async";
    image.draggable = false;
    imageWrap.append(image);
    const caption = makeElement("figcaption");
    caption.append(makeElement("span", "", item.title));
    caption.append(makeElement("span", "", String(index + 1).padStart(2, "0")));
    card.append(imageWrap, caption);
    return card;
  }

  const image = makeElement("img", "update-image");
  image.src = item.image;
  image.alt = item.imageAlt;
  image.loading = index === 0 ? "eager" : "lazy";
  image.decoding = "async";
  image.draggable = false;

  const content = makeElement("div", "update-content");
  const meta = makeElement("div", "update-meta");
  meta.append(makeElement("span", "update-category", item.category));
  meta.append(makeElement("time", "", item.dateLabel));
  meta.lastElementChild.dateTime = item.date;
  const title = makeElement("h4", "", item.title);
  const description = makeElement("p", "", item.description);
  content.append(meta, title, description);
  if (item.link && item.linkLabel) {
    const link = makeElement("a", "update-link");
    link.href = item.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.append(document.createTextNode(item.linkLabel), makeIcon("arrow-up-right"));
    content.append(link);
  }

  card.append(image, content);
  return card;
}

function setupCarousel(root, items, kind) {
  const slidesRegion = root.querySelector("[data-slides]");
  const count = root.querySelector("[data-count]");
  const previous = root.querySelector("[data-previous]");
  const next = root.querySelector("[data-next]");
  const carouselName = kind === "gallery" ? "school photos" : kind === "events" ? "school events" : "news stories";

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error(`The ${kind} carousel needs at least one item in content.json.`);
  }

  const slides = items.map((item, index) => createCarouselCard(item, index, items.length, kind));
  slidesRegion.replaceChildren(...slides);
  let activeIndex = 0;
  let pointerStart = null;
  let dragOffset = 0;
  let dragged = false;
  slidesRegion.setAttribute("aria-label", `Swipe or drag to browse ${carouselName}. Arrow buttons are also available.`);
  slidesRegion.setAttribute("tabindex", "0");

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.inert = !isActive;
      slide.classList.toggle("is-active", isActive);
    });
    slidesRegion.style.transform = `translate3d(-${activeIndex * 100}%, 0, 0)`;
    count.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  }

  slidesRegion.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showSlide(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showSlide(activeIndex + 1);
    }
  });

  slidesRegion.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("a, button, input, select, textarea")) return;

    event.preventDefault();
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    dragOffset = 0;
    dragged = false;
    slidesRegion.setPointerCapture(event.pointerId);
    slidesRegion.style.transition = "none";
  });

  slidesRegion.addEventListener("pointermove", (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;

    dragOffset = event.clientX - pointerStart.x;
    const verticalOffset = event.clientY - pointerStart.y;
    if (Math.abs(dragOffset) <= Math.abs(verticalOffset)) return;

    if (Math.abs(dragOffset) > 8) dragged = true;
    slidesRegion.style.transform = `translate3d(calc(-${activeIndex * 100}% + ${dragOffset}px), 0, 0)`;
  });

  function finishDrag(event) {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;

    const threshold = Math.min(80, slidesRegion.clientWidth * 0.18);
    const direction = Math.abs(dragOffset) >= threshold
      ? (dragOffset < 0 ? 1 : -1)
      : 0;
    pointerStart = null;
    dragOffset = 0;
    slidesRegion.style.transition = "";
    showSlide(activeIndex + direction);

    if (dragged) {
      window.setTimeout(() => {
        dragged = false;
      }, 0);
    }
  }

  slidesRegion.addEventListener("pointerup", finishDrag);
  slidesRegion.addEventListener("pointercancel", finishDrag);
  slidesRegion.addEventListener("click", (event) => {
    if (!dragged) return;
    event.preventDefault();
    event.stopPropagation();
    dragged = false;
  }, true);

  previous.addEventListener("click", () => showSlide(activeIndex - 1));
  next.addEventListener("click", () => showSlide(activeIndex + 1));
  showSlide(0);
}

function setupSchoolCalendar(events) {
  const calendar = document.querySelector("[data-school-calendar]");
  const monthLabel = calendar.querySelector("[data-calendar-month]");
  const daysContainer = calendar.querySelector("[data-calendar-days]");
  const selectedDateLabel = calendar.querySelector("[data-calendar-selected-date]");
  const eventList = calendar.querySelector("[data-calendar-event-list]");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = new Date(today);

  const eventsByDate = new Map();
  events.forEach((event) => {
    const [year, month, day] = event.date.split("-").map(Number);
    const eventDate = new Date(year, month - 1, day);
    if (Number.isNaN(eventDate.getTime())) return;
    const key = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dayEvents = eventsByDate.get(key) ?? [];
    dayEvents.push(event);
    eventsByDate.set(key, dayEvents);
  });

  function dateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function renderSelectedDate() {
    selectedDateLabel.textContent = selectedDate.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    const selectedEvents = eventsByDate.get(dateKey(selectedDate)) ?? [];
    if (selectedEvents.length === 0) {
      eventList.replaceChildren(makeElement(
        "p",
        "calendar-empty",
        selectedDate > today
          ? "No events have been announced for this date."
          : "No events are listed for this date.",
      ));
      return;
    }

    const eventCards = selectedEvents.map((event) => {
      const card = makeElement("article", "calendar-event");
      card.append(
        makeElement("span", "calendar-event-category", event.category),
        makeElement("h5", "", event.title),
      );
      if (event.description) {
        card.append(makeElement("p", "", event.description));
      }
      return card;
    });
    eventList.replaceChildren(...eventCards);
  }

  function renderCalendar() {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    monthLabel.textContent = visibleMonth.toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
    daysContainer.setAttribute("aria-label", monthLabel.textContent);

    const calendarCells = [];
    for (let blank = 0; blank < firstWeekday; blank += 1) {
      calendarCells.push(makeElement("span", "calendar-day calendar-day-empty"));
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      const key = dateKey(date);
      const dayEvents = eventsByDate.get(key) ?? [];
      const button = makeElement("button", "calendar-day", String(day));
      button.type = "button";
      button.dataset.date = key;
      button.setAttribute("aria-pressed", String(key === dateKey(selectedDate)));
      button.setAttribute("aria-label", `${date.toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })}${dayEvents.length ? `, ${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}` : ""}`);
      if (key === dateKey(today)) button.classList.add("is-today");
      if (dayEvents.length > 0) button.classList.add("has-event");
      button.addEventListener("click", () => {
        selectedDate = date;
        daysContainer.querySelectorAll("button[data-date]").forEach((dateButton) => {
          dateButton.setAttribute("aria-pressed", String(dateButton.dataset.date === key));
        });
        renderSelectedDate();
      });
      calendarCells.push(button);
    }

    daysContainer.replaceChildren(...calendarCells);
  }

  function changeMonth(offset) {
    const day = selectedDate.getDate();
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1);
    const lastDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
    selectedDate = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), Math.min(day, lastDay));
    renderCalendar();
    renderSelectedDate();
  }

  calendar.querySelector("[data-calendar-previous]").addEventListener("click", () => changeMonth(-1));
  calendar.querySelector("[data-calendar-next]").addEventListener("click", () => changeMonth(1));
  renderCalendar();
  renderSelectedDate();
}

function renderFeaturedClubs(clubs) {
  const grid = document.querySelector("[data-clubs]");
  if (!Array.isArray(clubs) || clubs.length === 0) {
    throw new Error("The featured clubs list needs at least one entry in content.json.");
  }

  const cards = clubs.map((club) => {
    const card = makeElement("article", "club-card");
    const logoFrame = makeElement("div", "club-logo-frame");
    const logo = makeElement("img", "club-logo");
    logo.src = club.logo;
    logo.alt = club.logoAlt;
    logo.loading = "lazy";
    logo.decoding = "async";
    logo.draggable = false;
    logoFrame.append(logo);

    const content = makeElement("div", "club-content");
    content.append(
      makeElement("span", "club-category", club.category),
      makeElement("h3", "", club.name),
      makeElement("p", "", club.description),
    );
    card.append(logoFrame, content);
    return card;
  });

  grid.replaceChildren(...cards);
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const clubRevealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    cards.forEach((card, index) => {
      card.dataset.reveal = "";
      card.style.transitionDelay = `${Math.min(index, 3) * 70}ms`;
      clubRevealObserver.observe(card);
    });
  }
}

async function loadSchoolContent() {
  try {
    const response = await fetch("content.json");
    if (!response.ok) {
      throw new Error(`Could not load content.json (${response.status}).`);
    }

    const content = await response.json();
    setupCarousel(document.querySelector('[data-carousel="news"]'), content.news, "news");
    setupCarousel(document.querySelector('[data-carousel="events"]'), content.events, "events");
    setupSchoolCalendar(content.events);
    setupCarousel(document.querySelector('[data-carousel="gallery"]'), content.gallery, "gallery");
    renderFeaturedClubs(content.clubs);
  } catch (error) {
    console.error("Unable to load the school news, events, and gallery.", error);
    document.querySelectorAll(".carousel-message").forEach((message) => {
      message.textContent = "School updates could not be loaded. Please refresh the page to try again.";
      message.classList.add("carousel-load-error");
    });
    const calendar = document.querySelector("[data-school-calendar]");
    if (calendar) {
      calendar.querySelector("[data-calendar-month]").textContent = "Calendar unavailable";
      calendar.querySelector("[data-calendar-days]").replaceChildren(makeElement(
        "p",
        "calendar-load-error",
        "School events could not be loaded. Please refresh the page to try again.",
      ));
      calendar.querySelector("[data-calendar-previous]").disabled = true;
      calendar.querySelector("[data-calendar-next]").disabled = true;
    }
    const clubsMessage = document.querySelector("[data-clubs] .club-message");
    if (clubsMessage) {
      clubsMessage.textContent = "Featured clubs could not be loaded. Please refresh the page to try again.";
      clubsMessage.classList.add("carousel-load-error");
    }
  }
}

if (document.querySelector("[data-carousel]")) {
  loadSchoolContent();
}
