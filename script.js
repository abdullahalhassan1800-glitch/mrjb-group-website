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

  // Hero slideshow
  const slides = document.querySelectorAll('.hero-slide');
  if (slides.length) {
    const dots = document.querySelectorAll('.hero-dot');
    let current = 0;
    let timer;
    const go = (i) => {
      slides.forEach((s) => s.classList.remove('active'));
      dots.forEach((d) => d.classList.remove('active'));
      slides[i].classList.add('active');
      dots[i].classList.add('active');
      current = i;
    };
    const next = () => go((current + 1) % slides.length);
    const restart = () => { clearInterval(timer); timer = setInterval(next, 4500); };
    dots.forEach((d, i) => d.addEventListener('click', () => { go(i); restart(); }));
    restart();
  }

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

  // Lead capture -> Google Apps Script
  // TODO: appsscript.gs deploy karke yahan Web app URL paste karo.
  // Khali chhodne par form sirf demo success message dikhata hai.
  const APP_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxQ_FgT88syRVI2AkViGAdrbdpoAR3c4778yO-FucbEWDVcViGW_KRYt15M9W4BBifurQ/exec';

  const sendLead = (data) => {
    if (!APP_SCRIPT_URL) return;
    try {
      fetch(APP_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data)
      }).catch((err) => console.error('Lead submit failed', err));
    } catch (err) {
      console.error('Lead submit failed', err);
    }
  };

  const sourceValue = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
  document.querySelectorAll('input[name="source"]').forEach((s) => { s.value = sourceValue; });

  // Contact form (lead submission)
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
    sendLead({
      name,
      phone,
      email: (form.email && form.email.value.trim()) || '',
      city: (form.city && form.city.value.trim()) || '',
      message: (form.message && form.message.value.trim()) || '',
      interest: (form.project && form.project.value) || '',
      source: (form.source && form.source.value) || ''
    });
    setTimeout(() => { window.location.href = 'thank-you.html'; }, 800);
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
      sendLead({
        name,
        phone,
        email: (popupForm.email && popupForm.email.value.trim()) || '',
        city: (popupForm.city && popupForm.city.value.trim()) || '',
        message: (popupForm.message && popupForm.message.value.trim()) || '',
        interest: (popupForm.project && popupForm.project.value) || '',
        source: (popupForm.source && popupForm.source.value) || ''
      });
      popupForm.reset();
      setTimeout(() => { window.location.href = 'thank-you.html'; }, 800);
    });

    setTimeout(openPopup, 2500);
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
