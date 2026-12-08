// ==========================================================================
// Elements used across the page
// ==========================================================================
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const navAnchors = document.querySelectorAll(".nav-links a");
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

// ==========================================================================
// Mobile menu
// ==========================================================================
function setMenuOpen(isOpen) {
  navLinks.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

function toggleMenu() {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
}

function setupMenu() {
  menuToggle.addEventListener("click", toggleMenu);

  // Close the menu after a link is clicked
  navAnchors.forEach(function (link) {
    link.addEventListener("click", function () {
      setMenuOpen(false);
    });
  });

  // Close the menu with the Escape key
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setMenuOpen(false);
    }
  });
}

// ==========================================================================
// Highlight the nav link for the section in view
// ==========================================================================
function highlightActiveLink() {
  const sections = document.querySelectorAll("main section[id]");

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        navAnchors.forEach(function (link) {
          const isMatch = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("active", isMatch);
        });
      });
    },
    { rootMargin: "-50% 0px -50% 0px" }
  );

  sections.forEach(function (section) {
    observer.observe(section);
  });
}

// ==========================================================================
// Fade sections in as they scroll into view
// ==========================================================================
function revealOnScroll() {
  const revealItems = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealItems.forEach(function (item) {
    observer.observe(item);
  });
}

// ==========================================================================
// Contact form
// ==========================================================================
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

function showStatus(message, type) {
  formStatus.textContent = message;
  formStatus.className = "form-status " + type;
}

// Returns an error message, or an empty string when the form is valid
function validateForm() {
  const fields = contactForm.querySelectorAll("input, textarea");
  let errorMessage = "";

  fields.forEach(function (field) {
    const value = field.value.trim();
    let fieldError = "";

    if (value === "") {
      fieldError = "Please fill in all fields.";
    } else if (field.type === "email" && !isValidEmail(value)) {
      fieldError = "Please enter a valid email address.";
    }

    field.classList.toggle("invalid", fieldError !== "");
    field.setAttribute("aria-invalid", fieldError !== "");

    if (fieldError && !errorMessage) {
      errorMessage = fieldError;
    }
  });

  return errorMessage;
}

function handleFormSubmit(event) {
  event.preventDefault();

  const errorMessage = validateForm();

  if (errorMessage) {
    showStatus(errorMessage, "error");
    contactForm.querySelector(".invalid").focus();
    return;
  }

  // There is no backend yet, so we only show a success message
  showStatus("Thanks! Your message has been sent.", "success");
  contactForm.reset();
}

// ==========================================================================
// Footer year
// ==========================================================================
function setCurrentYear() {
  document.getElementById("current-year").textContent = new Date().getFullYear();
}

// ==========================================================================
// Start everything when the page is ready
// ==========================================================================
document.addEventListener("DOMContentLoaded", function () {
  setupMenu();
  highlightActiveLink();
  revealOnScroll();
  contactForm.addEventListener("submit", handleFormSubmit);
  setCurrentYear();
});
