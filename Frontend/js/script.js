/* ==========================================================================
   SachYani Badminton Academy — script.js
   Vanilla JS: navbar behaviour, scroll reveals, back-to-top,
   gallery lightbox + filtering, contact form validation.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initRevealAnimations();
  initBackToTop();
  initGalleryLightbox();
  initGalleryFilter();
  initContactForm();
});

/* --------------------------------------------------------------------------
   Navbar: shrink on scroll + mobile toggle
   -------------------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');

  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const isOpen = links.classList.toggle('is-open');
      toggle.classList.toggle('is-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    links.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        links.classList.remove('is-open');
        toggle.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }
}

/* --------------------------------------------------------------------------
   Scroll reveal using IntersectionObserver
   -------------------------------------------------------------------------- */
function initRevealAnimations() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   Back to top button
   -------------------------------------------------------------------------- */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('is-visible', window.scrollY > 480);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* --------------------------------------------------------------------------
   Gallery lightbox
   -------------------------------------------------------------------------- */
function initGalleryLightbox() {
  const items = Array.from(document.querySelectorAll('[data-lightbox]'));
  const lightbox = document.querySelector('.lightbox');
  if (!items.length || !lightbox) return;

  const imgEl = lightbox.querySelector('img');
  const captionEl = lightbox.querySelector('.lightbox-caption');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const prevBtn = lightbox.querySelector('.lightbox-prev');
  const nextBtn = lightbox.querySelector('.lightbox-next');

  let currentIndex = 0;

  const getVisibleItems = () => items.filter(el => el.offsetParent !== null);

  function openLightbox(index) {
    const visible = getVisibleItems();
    currentIndex = visible.indexOf(items[index]) !== -1 ? index : 0;
    updateLightbox();
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function updateLightbox() {
    const el = items[currentIndex];
    const img = el.querySelector('img');
    imgEl.src = img.src;
    imgEl.alt = img.alt;
    captionEl.textContent = el.dataset.caption || img.alt || '';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function step(dir) {
    const visible = getVisibleItems();
    if (!visible.length) return;
    let visIndex = visible.indexOf(items[currentIndex]);
    if (visIndex === -1) visIndex = 0;
    visIndex = (visIndex + dir + visible.length) % visible.length;
    currentIndex = items.indexOf(visible[visIndex]);
    updateLightbox();
  }

  items.forEach((el, index) => {
    el.addEventListener('click', () => openLightbox(index));
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', 'Open image in lightbox');
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  closeBtn && closeBtn.addEventListener('click', closeLightbox);
  prevBtn && prevBtn.addEventListener('click', () => step(-1));
  nextBtn && nextBtn.addEventListener('click', () => step(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
}

/* --------------------------------------------------------------------------
   Gallery tab filter (Court Images / Training Images / All)
   -------------------------------------------------------------------------- */
function initGalleryFilter() {
  const tabs = document.querySelectorAll('.gallery-tab');
  const sections = document.querySelectorAll('[data-gallery-section]');
  if (!tabs.length || !sections.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;

      sections.forEach(section => {
        const match = filter === 'all' || section.dataset.gallerySection === filter;
        section.style.display = match ? '' : 'none';
      });
    });
  });
}

/* --------------------------------------------------------------------------
   Contact form validation
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.querySelector('#inquiryForm');
  if (!form) return;

  const successBox = document.querySelector('.form-success');

  const fields = {
    name: {
      el: form.querySelector('#name'),
      validate: (v) => v.trim().length >= 2,
      message: 'Please enter your full name (at least 2 characters).'
    },
    phone: {
      el: form.querySelector('#phone'),
      validate: (v) => /^[0-9+\s()-]{7,15}$/.test(v.trim()),
      message: 'Please enter a valid phone number.'
    },
    email: {
      el: form.querySelector('#email'),
      validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: 'Please enter a valid email address.'
    },
    message: {
      el: form.querySelector('#message'),
      validate: (v) => v.trim().length >= 10,
      message: 'Please enter a message (at least 10 characters).'
    }
  };

  function showError(key, show) {
    const group = fields[key].el.closest('.form-group');
    group.classList.toggle('has-error', show);
    fields[key].el.classList.toggle('invalid', show);
  }

  function validateField(key) {
    const value = fields[key].el.value;
    const valid = fields[key].validate(value);
    showError(key, !valid);
    return valid;
  }

  Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener('blur', () => validateField(key));
    fields[key].el.addEventListener('input', () => {
      if (fields[key].el.closest('.form-group').classList.contains('has-error')) {
        validateField(key);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let allValid = true;

    Object.keys(fields).forEach(key => {
      const valid = validateField(key);
      if (!valid) allValid = false;
    });

    if (!allValid) {
      const firstError = form.querySelector('.has-error input, .has-error textarea');
      if (firstError) firstError.focus();
      if (successBox) successBox.classList.remove('is-visible');
      return;
    }

    // Simulated submit (no backend) — show success state and reset form.
    if (successBox) successBox.classList.add('is-visible');
    form.reset();
    Object.keys(fields).forEach(key => showError(key, false));

    if (successBox) {
      successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}
