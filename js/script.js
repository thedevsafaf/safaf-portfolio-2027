// ==========================================================================
// Settings and elements used across the page
// ==========================================================================
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const header = document.querySelector(".site-header");
const scrollProgress = document.querySelector(".scroll-progress");
const hero = document.querySelector(".hero");
const heroBackground = document.querySelector(".hero-bg");
const heroContent = document.querySelector(".hero-inner");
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
// Scroll reveal: elements get "is-visible" when they enter the screen
// ==========================================================================

// Give each child of a [data-stagger] group its position (--i),
// so the CSS can delay them one after another
function setStaggerIndexes() {
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.from(group.children).forEach(function (child, index) {
      child.style.setProperty("--i", index);
    });
  });
}

function revealOnScroll() {
  setStaggerIndexes();

  const items = document.querySelectorAll(".reveal, [data-stagger], .section");

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -8% 0px" }
  );

  items.forEach(function (item) {
    observer.observe(item);
  });
}

// ==========================================================================
// Scroll effects: progress bar, glass header and hero parallax
// ==========================================================================
let scrollTicking = false;

function updateHeroParallax(scrollY) {
  const heroHeight = hero.offsetHeight;

  if (scrollY > heroHeight) {
    return;
  }

  heroBackground.style.transform = "translate3d(0, " + scrollY * 0.35 + "px, 0)";
  heroContent.style.transform = "translate3d(0, " + scrollY * 0.15 + "px, 0)";
  heroContent.style.opacity = Math.max(0, 1 - (scrollY / heroHeight) * 1.1);
}

function updateOnScroll() {
  const scrollY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? scrollY / maxScroll : 0;

  scrollProgress.style.transform = "scaleX(" + progress + ")";
  header.classList.toggle("is-scrolled", scrollY > 20);

  if (!reduceMotion) {
    updateHeroParallax(scrollY);
  }

  scrollTicking = false;
}

function setupScrollEffects() {
  // requestAnimationFrame makes sure we update at most once per frame
  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );

  updateOnScroll();
}

// ==========================================================================
// Mouse parallax: hero layers follow the mouse at different depths
// ==========================================================================
const pointerTarget = { x: 0, y: 0 };
const pointerSmooth = { x: 0, y: 0 };
let parallaxFrame = null;

function moveParallaxLayers() {
  // Ease the smooth position towards the real mouse position
  pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * 0.08;
  pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * 0.08;

  document.querySelectorAll("[data-depth]").forEach(function (layer) {
    const depth = Number(layer.dataset.depth);
    const moveX = pointerSmooth.x * depth;
    const moveY = pointerSmooth.y * depth;
    layer.style.transform = "translate3d(" + moveX + "px, " + moveY + "px, 0)";
  });

  // Keep animating only while the layers are still catching up
  const stillMoving =
    Math.abs(pointerTarget.x - pointerSmooth.x) > 0.001 ||
    Math.abs(pointerTarget.y - pointerSmooth.y) > 0.001;

  parallaxFrame = stillMoving ? requestAnimationFrame(moveParallaxLayers) : null;
}

function startParallax() {
  if (!parallaxFrame) {
    parallaxFrame = requestAnimationFrame(moveParallaxLayers);
  }
}

function setupMouseParallax() {
  hero.addEventListener("pointermove", function (event) {
    // Convert the mouse position to a value between -1 and 1
    pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointerTarget.y = (event.clientY / window.innerHeight) * 2 - 1;
    startParallax();
  });

  hero.addEventListener("pointerleave", function () {
    pointerTarget.x = 0;
    pointerTarget.y = 0;
    startParallax();
  });
}

// ==========================================================================
// Magnetic buttons: buttons lean towards the mouse
// ==========================================================================
function setupMagneticButtons() {
  document.querySelectorAll("[data-magnetic]").forEach(function (button) {
    button.addEventListener("pointermove", function (event) {
      const rect = button.getBoundingClientRect();
      const offsetX = event.clientX - rect.left - rect.width / 2;
      const offsetY = event.clientY - rect.top - rect.height / 2;
      button.style.transform = "translate(" + offsetX * 0.25 + "px, " + offsetY * 0.4 + "px)";
    });

    button.addEventListener("pointerleave", function () {
      button.style.transform = "";
    });
  });
}

// ==========================================================================
// Cards: glow follows the mouse, and [data-tilt] cards tilt in 3D
// ==========================================================================
const MAX_TILT_DEGREES = 6;

function handleCardMove(card, event) {
  const rect = card.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;

  card.style.setProperty("--mx", x * 100 + "%");
  card.style.setProperty("--my", y * 100 + "%");

  if (card.hasAttribute("data-tilt") && !reduceMotion) {
    const rotateY = (x - 0.5) * MAX_TILT_DEGREES * 2;
    const rotateX = (0.5 - y) * MAX_TILT_DEGREES * 2;
    card.style.transform =
      "perspective(1000px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) translateY(-6px)";
  }
}

function setupCards() {
  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (event) {
      handleCardMove(card, event);
    });

    card.addEventListener("pointerleave", function () {
      card.style.transform = "";
    });
  });
}

// ==========================================================================
// Particles: small dots drifting upwards in the hero
// ==========================================================================
function createParticles(count, width, height) {
  const particles = [];

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.4,
      speedX: (Math.random() - 0.5) * 0.15,
      speedY: -(Math.random() * 0.25 + 0.05),
      alpha: Math.random() * 0.5 + 0.15
    });
  }

  return particles;
}

function moveParticle(particle, width, height) {
  particle.x += particle.speedX;
  particle.y += particle.speedY;

  // When a particle leaves the top, bring it back at the bottom
  if (particle.y < -5) {
    particle.y = height + 5;
    particle.x = Math.random() * width;
  }
  if (particle.x < -5) {
    particle.x = width + 5;
  }
  if (particle.x > width + 5) {
    particle.x = -5;
  }
}

function setupParticles() {
  const canvas = document.querySelector(".particles");
  const context = canvas.getContext("2d");
  let particles = [];
  let width = 0;
  let height = 0;
  let frameId = null;

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    particles = createParticles(Math.round(Math.min(60, width / 22)), width, height);
  }

  function drawFrame() {
    context.clearRect(0, 0, width, height);

    particles.forEach(function (particle) {
      moveParticle(particle, width, height);
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(199, 210, 254, " + particle.alpha + ")";
      context.fill();
    });

    frameId = requestAnimationFrame(drawFrame);
  }

  // Only animate while the hero is on screen, to save battery
  const observer = new IntersectionObserver(function (entries) {
    const isOnScreen = entries[0].isIntersecting;

    if (isOnScreen && !frameId) {
      frameId = requestAnimationFrame(drawFrame);
    } else if (!isOnScreen && frameId) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
  });

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  observer.observe(hero);
}

// ==========================================================================
// Certifications: filter the cards by issuer
// ==========================================================================
function matchesFilter(cert, filter) {
  return filter === "all" || cert.dataset.issuer === filter;
}

// Shows matching cards, hides the rest, and returns how many are shown
function filterCertifications(certs, filter) {
  let visibleCount = 0;

  certs.forEach(function (cert) {
    const isMatch = matchesFilter(cert, filter);
    cert.hidden = !isMatch;

    // Re-number visible cards so they animate in one after another
    if (isMatch) {
      cert.style.setProperty("--i", visibleCount);
      visibleCount++;
    }
  });

  return visibleCount;
}

function setupCertificationFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const certs = document.querySelectorAll(".cert");
  const status = document.getElementById("cert-status");

  buttons.forEach(function (button) {
    const filter = button.dataset.filter;

    // Show how many certificates each button matches
    const count = Array.from(certs).filter(function (cert) {
      return matchesFilter(cert, filter);
    }).length;
    button.querySelector(".filter-count").textContent = count;

    button.addEventListener("click", function () {
      buttons.forEach(function (otherButton) {
        const isActive = otherButton === button;
        otherButton.classList.toggle("is-active", isActive);
        otherButton.setAttribute("aria-pressed", isActive);
      });

      const shown = filterCertifications(certs, filter);
      status.textContent = "Showing " + shown + " certifications";
    });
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
  setupScrollEffects();
  setupCertificationFilters();
  contactForm.addEventListener("submit", handleFormSubmit);
  setCurrentYear();

  // Mouse-only effects
  if (hasMouse) {
    setupCards();
  }

  // Continuous animations are skipped when the user prefers less motion
  if (!reduceMotion) {
    setupParticles();

    if (hasMouse) {
      setupMouseParallax();
      setupMagneticButtons();
    }
  }
});
