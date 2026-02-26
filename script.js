/* ============================================================
   BLUEPRINT ARCHITECTURE PORTFOLIO — JavaScript
   Mardonbek Davletov
   ============================================================ */

// ============================================================
// THEME TOGGLE (Global — used by onclick in HTML)
// ============================================================
(function initTheme() {
  var saved = localStorage.getItem('theme') || 'dark';
  if (saved === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  // Update toggle icon once DOM is ready
  function updateIcon() {
    var btn = document.getElementById('themeToggle');
    if (btn) {
      btn.textContent = saved === 'light' ? '\u{1F319}' : '\u2600\uFE0F';
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateIcon);
  } else {
    updateIcon();
  }
})();

function toggleTheme() {
  var current = document.documentElement.getAttribute('data-theme');
  var btn = document.getElementById('themeToggle');
  if (current === 'light') {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'dark');
    if (btn) btn.textContent = '\u2600\uFE0F';
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('theme', 'light');
    if (btn) btn.textContent = '\u{1F319}';
  }
}

(function () {
  'use strict';

  // ---- DOM REFERENCES ----
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const langToggle = document.getElementById('langToggle');
  const langLabel = document.getElementById('langLabel');
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  // ---- STATE ----
  let currentLang = 'uz'; // Default language

  // ============================================================
  // NAVBAR SCROLL EFFECT
  // ============================================================
  function handleNavbarScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll(); // Init on load

  // ============================================================
  // MOBILE NAV TOGGLE
  // ============================================================
  navToggle.addEventListener('click', function () {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile nav on link click
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close mobile nav on outside click
  document.addEventListener('click', function (e) {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !navToggle.contains(e.target)
    ) {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // ============================================================
  // LANGUAGE TOGGLE (UZ / EN)
  // ============================================================
  langToggle.addEventListener('click', function () {
    currentLang = currentLang === 'uz' ? 'en' : 'uz';
    applyLanguage(currentLang);
  });

  function applyLanguage(lang) {
    // Update toggle button display
    if (lang === 'uz') {
      langLabel.textContent = 'UZ';
      langLabel.nextElementSibling.nextElementSibling.textContent = 'EN';
      langLabel.classList.add('lang-active');
      langLabel.nextElementSibling.nextElementSibling.classList.remove('lang-active');
      langLabel.nextElementSibling.nextElementSibling.classList.add('lang-inactive');
      langLabel.classList.remove('lang-inactive');
    } else {
      langLabel.textContent = 'UZ';
      langLabel.nextElementSibling.nextElementSibling.textContent = 'EN';
      langLabel.classList.remove('lang-active');
      langLabel.classList.add('lang-inactive');
      langLabel.nextElementSibling.nextElementSibling.classList.add('lang-active');
      langLabel.nextElementSibling.nextElementSibling.classList.remove('lang-inactive');
    }

    // Update all elements with data-uz / data-en attributes
    document.querySelectorAll('[data-uz][data-en]').forEach(function (el) {
      var text = el.getAttribute('data-' + lang);
      if (text) {
        // Check if element has child nodes that are not text
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          el.placeholder = text;
        } else {
          // Only replace text content, preserve child elements
          // For elements that might have child SVGs or spans inside, we need to be careful
          var hasChildElements = false;
          for (var i = 0; i < el.childNodes.length; i++) {
            if (el.childNodes[i].nodeType === 1) {
              hasChildElements = true;
              break;
            }
          }

          if (hasChildElements) {
            // Find the text node and update it
            for (var j = 0; j < el.childNodes.length; j++) {
              if (el.childNodes[j].nodeType === 3 && el.childNodes[j].textContent.trim()) {
                el.childNodes[j].textContent = text;
                break;
              }
            }
            // If no standalone text node found, try updating innerText more carefully
            // For buttons and links with only text
            if (el.childNodes.length === 1 && el.childNodes[0].nodeType === 3) {
              el.textContent = text;
            }
          } else {
            el.textContent = text;
          }
        }
      }
    });

    // Update the HTML lang attribute
    document.documentElement.lang = lang;
  }

  // ============================================================
  // INTERSECTION OBSERVER — Reveal on Scroll
  // ============================================================
  function initRevealObserver() {
    var revealElements = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');

              // Animate skill bars if in skills section
              if (entry.target.closest('.skills')) {
                animateSkillBars();
              }

              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.15,
          rootMargin: '0px 0px -40px 0px',
        }
      );

      revealElements.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      // Fallback: show all immediately
      revealElements.forEach(function (el) {
        el.classList.add('visible');
      });
      animateSkillBars();
    }
  }

  // ============================================================
  // SKILL BARS ANIMATION
  // ============================================================
  var skillBarsAnimated = false;

  function animateSkillBars() {
    if (skillBarsAnimated) return;
    skillBarsAnimated = true;

    var bars = document.querySelectorAll('.skill-bar-fill');
    bars.forEach(function (bar, index) {
      var targetWidth = bar.getAttribute('data-width');
      setTimeout(function () {
        bar.style.width = targetWidth + '%';
        bar.classList.add('animated');
      }, index * 100);
    });
  }

  // ============================================================
  // SMOOTH SCROLL (enhanced for older browsers)
  // ============================================================
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      var targetId = this.getAttribute('href');
      var targetEl = document.querySelector(targetId);
      if (targetEl) {
        var navHeight = navbar.offsetHeight;
        var targetPos = targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight - 10;

        window.scrollTo({
          top: targetPos,
          behavior: 'smooth',
        });
      }
    });
  });

  // ============================================================
  // ACTIVE NAV LINK HIGHLIGHTING
  // ============================================================
  function highlightActiveNav() {
    var sections = document.querySelectorAll('.section, .hero');
    var navAnchors = document.querySelectorAll('.nav-links a');
    var scrollPos = window.scrollY + navbar.offsetHeight + 80;

    var currentSection = '';

    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) {
        currentSection = section.getAttribute('id');
      }
    });

    navAnchors.forEach(function (anchor) {
      anchor.classList.remove('active');
      if (anchor.getAttribute('href') === '#' + currentSection) {
        anchor.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', highlightActiveNav, { passive: true });

  // ============================================================
  // CONTACT FORM HANDLER
  // ============================================================
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    var nameVal = document.getElementById('name').value.trim();
    var emailVal = document.getElementById('email').value.trim();
    var messageVal = document.getElementById('message').value.trim();

    // Validation
    if (!nameVal || !emailVal || !messageVal) {
      showFormStatus(
        currentLang === 'uz'
          ? 'Iltimos, barcha maydonlarni to\'ldiring.'
          : 'Please fill in all fields.',
        'error'
      );
      return;
    }

    if (!isValidEmail(emailVal)) {
      showFormStatus(
        currentLang === 'uz'
          ? 'Iltimos, to\'g\'ri email manzilini kiriting.'
          : 'Please enter a valid email address.',
        'error'
      );
      return;
    }

    // Simulate sending (static site — no backend)
    var submitBtn = contactForm.querySelector('.btn-submit');
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.6';

    setTimeout(function () {
      showFormStatus(
        currentLang === 'uz'
          ? 'Xabaringiz muvaffaqiyatli yuborildi! Tez orada javob beraman.'
          : 'Your message has been sent successfully! I will respond soon.',
        'success'
      );
      contactForm.reset();
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
    }, 1200);
  });

  function showFormStatus(message, type) {
    formStatus.textContent = message;
    formStatus.className = 'form-status ' + type;

    setTimeout(function () {
      formStatus.textContent = '';
      formStatus.className = 'form-status';
    }, 5000);
  }

  function isValidEmail(email) {
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  // ============================================================
  // FOOTER YEAR
  // ============================================================
  var footerYear = document.getElementById('footerYear');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  // ============================================================
  // SKILL DIAGRAM — SVG CONNECTOR LINES (Desktop only)
  // ============================================================
  function drawSkillConnectors() {
    var wrapper = document.querySelector('.diagram-wrapper');
    if (!wrapper || window.innerWidth < 900) return;

    // Remove old SVG if exists
    var oldSvg = wrapper.querySelector('.connector-svg');
    if (oldSvg) oldSvg.remove();

    var centerNode = wrapper.querySelector('.center-node');
    if (!centerNode) return;

    var wrapperRect = wrapper.getBoundingClientRect();
    var centerRect = centerNode.getBoundingClientRect();
    var cx = centerRect.left + centerRect.width / 2 - wrapperRect.left;
    var cy = centerRect.top + centerRect.height / 2 - wrapperRect.top;

    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'connector-svg');
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';
    svg.style.width = '100%';
    svg.style.height = '100%';
    svg.style.pointerEvents = 'none';
    svg.style.zIndex = '1';

    var nodes = wrapper.querySelectorAll('.node-box');
    nodes.forEach(function (node) {
      var nodeRect = node.getBoundingClientRect();
      var nx = nodeRect.left + nodeRect.width / 2 - wrapperRect.left;
      var ny = nodeRect.top + nodeRect.height / 2 - wrapperRect.top;

      var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', cx);
      line.setAttribute('y1', cy);
      line.setAttribute('x2', nx);
      line.setAttribute('y2', ny);
      line.setAttribute('stroke', 'rgba(65, 135, 210, 0.18)');
      line.setAttribute('stroke-width', '1');
      line.setAttribute('stroke-dasharray', '4 4');
      svg.appendChild(line);

      // Small circle at the endpoint
      var circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', nx);
      circle.setAttribute('cy', ny);
      circle.setAttribute('r', '3');
      circle.setAttribute('fill', 'rgba(65, 135, 210, 0.3)');
      svg.appendChild(circle);
    });

    wrapper.insertBefore(svg, wrapper.firstChild);
  }

  // ============================================================
  // BLUEPRINT BACKGROUND PARALLAX (subtle)
  // ============================================================
  var blueprintGrid = document.querySelector('.blueprint-grid');

  function blueprintParallax() {
    if (window.innerWidth < 640) return;
    var scrolled = window.scrollY;
    blueprintGrid.style.transform = 'translateY(' + scrolled * 0.03 + 'px)';
  }

  window.addEventListener('scroll', blueprintParallax, { passive: true });

  // ============================================================
  // TYPING EFFECT on Hero Title (optional enhancement)
  // ============================================================
  function initTypingEffect() {
    var heroTitle = document.querySelector('.hero-title');
    if (!heroTitle) return;

    var originalText = heroTitle.textContent;
    heroTitle.textContent = '';
    heroTitle.style.borderRight = '2px solid ' + 'rgba(91, 163, 230, 0.7)';

    var charIndex = 0;
    var typingInterval = setInterval(function () {
      if (charIndex < originalText.length) {
        heroTitle.textContent += originalText.charAt(charIndex);
        charIndex++;
      } else {
        clearInterval(typingInterval);
        // Remove cursor after typing completes
        setTimeout(function () {
          heroTitle.style.borderRight = 'none';
        }, 1500);
      }
    }, 45);
  }

  // ============================================================
  // KEYBOARD NAVIGATION — Escape to close mobile nav
  // ============================================================
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // ============================================================
  // INITIALIZATION
  // ============================================================
  function init() {
    initRevealObserver();
    initTypingEffect();

    // Draw connector lines after layout settles
    setTimeout(function () {
      drawSkillConnectors();
    }, 500);

    // Redraw connectors on resize
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        drawSkillConnectors();
      }, 250);
    });
  }

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
