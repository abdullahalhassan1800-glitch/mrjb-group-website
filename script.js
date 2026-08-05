document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const scrollTopBtn = document.getElementById('scrollTop');
  const yearSpan = document.getElementById('year');

  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Sticky navbar
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    scrollTopBtn.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll);
  onScroll();

  // Mobile menu
  const closeMenu = () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
  };
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  // Scroll to top
  scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = navLinks.querySelectorAll('a[href^="#"]:not(.nav-cta)');
  const spy = () => {
    const pos = window.scrollY + 140;
    let currentId = '';
    sections.forEach((sec) => {
      if (pos >= sec.offsetTop) currentId = sec.id;
    });
    navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`));
  };
  window.addEventListener('scroll', spy);
  spy();

  // Reveal on scroll
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  // Animated counters
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1400;
        const start = performance.now();
        const step = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll('.stat-num[data-count]').forEach((el) => counterObserver.observe(el));

  // Contact form (demo submission)
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    if (!name || !phone) {
      note.textContent = 'Please fill in your name and phone number.';
      note.style.color = '#c62828';
      return;
    }
    note.textContent = 'Thank you! Our team will call you shortly.';
    note.style.color = '#2e7d32';
    form.reset();
  });

  // Book Now popup
  const popup = document.getElementById('bookPopup');
  if (popup) {
    const popupClose = document.getElementById('popupClose');
    const popupForm = document.getElementById('popupForm');
    const popupNote = document.getElementById('popupNote');

    const openPopup = () => {
      popup.classList.add('open');
      popup.setAttribute('aria-hidden', 'false');
      document.body.classList.add('popup-open');
      const nameInput = popupForm.querySelector('input[name="name"]');
      if (nameInput) nameInput.focus();
    };
    const closePopup = () => {
      popup.classList.remove('open');
      popup.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('popup-open');
      popupNote.textContent = '';
    };

    document.querySelectorAll('a[href="#contact"].btn, a[href="#contact"].float-book').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        openPopup();
      });
    });

    popupClose.addEventListener('click', closePopup);
    popup.addEventListener('click', (e) => {
      if (e.target === popup) closePopup();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && popup.classList.contains('open')) closePopup();
    });

    popupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = popupForm.name.value.trim();
      const phone = popupForm.phone.value.trim();
      if (!name || !phone) {
        popupNote.textContent = 'Please fill in your name and phone number.';
        popupNote.style.color = '#c62828';
        return;
      }
      popupNote.textContent = 'Thank you! Our team will call you shortly.';
      popupNote.style.color = '#2e7d32';
      popupForm.reset();
      setTimeout(closePopup, 1600);
    });

    if (!sessionStorage.getItem('bookPopupShown')) {
      setTimeout(() => {
        sessionStorage.setItem('bookPopupShown', '1');
        openPopup();
      }, 4500);
    }
  }

  // Lightbox gallery
  const galleryItems = [...document.querySelectorAll('.gallery-item')];
  if (galleryItems.length) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
      <button class="lightbox-close" aria-label="Close">&times;</button>
      <button class="lightbox-prev" aria-label="Previous">&#8249;</button>
      <img src="" alt="Township image" />
      <button class="lightbox-next" aria-label="Next">&#8250;</button>
    `;
    document.body.appendChild(lightbox);
    const lbImg = lightbox.querySelector('img');
    const lbClose = lightbox.querySelector('.lightbox-close');
    const lbPrev = lightbox.querySelector('.lightbox-prev');
    const lbNext = lightbox.querySelector('.lightbox-next');
    let current = 0;

    const show = (index) => {
      current = (index + galleryItems.length) % galleryItems.length;
      lbImg.src = galleryItems[current].href;
    };
    galleryItems.forEach((item, i) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        show(i);
        lightbox.classList.add('open');
      });
    });
    lbClose.addEventListener('click', () => lightbox.classList.remove('open'));
    lbPrev.addEventListener('click', () => show(current - 1));
    lbNext.addEventListener('click', () => show(current + 1));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') lightbox.classList.remove('open');
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }
});
