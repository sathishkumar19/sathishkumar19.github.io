/* ── script.js — Sathish Kumar Portfolio ──────────────── */

// ── NAVBAR scroll behaviour ───────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ── HAMBURGER menu toggle ─────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.querySelector('.nav-links');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
// Close nav when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ── INTERSECTION OBSERVER — reveal + skill bars ───────
const observerOptions = { threshold: 0.15 };

// Reveal elements
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, idx) => {
    if (entry.isIntersecting) {
      // Stagger children if parent is arch-grid / cloud-grid etc.
      entry.target.style.transitionDelay = `${(entry.target.dataset.index || 0) * 80}ms`;
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.reveal, .arch-card, .cloud-card, .cert-card, .stat-card, .timeline-item, .project-card, .learning-item').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// Skill bar animation
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.pct + '%';
      });
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const skillsSection = document.getElementById('skills');
if (skillsSection) skillObserver.observe(skillsSection);

// ── HERO stat counter animation ───────────────────────
function animateCounter(el, target, suffix = '') {
  const duration = 1800;
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    // ease-out
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(ease * target) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.stat-num').forEach(el => {
        const text = el.textContent.trim();
        const match = text.match(/^(\d+)/);
        if (match) {
          const num = parseInt(match[1]);
          const hasSup = el.querySelector('sup');
          if (hasSup) {
            el.innerHTML = '0<sup>+</sup>';
            const sup = el.querySelector('sup');
            const span = document.createTextNode('');
            const updateText = (val) => { el.childNodes[0].textContent = val; };
            const startT = performance.now();
            const tick = (now) => {
              const p = Math.min((now - startT) / 1800, 1);
              const e = 1 - Math.pow(1 - p, 3);
              updateText(Math.round(e * num));
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          } else {
            const suffix = text.replace(/^\d+/, '');
            const animate = () => {
              const startT = performance.now();
              const tick = (now) => {
                const p = Math.min((now - startT) / 1800, 1);
                const e = 1 - Math.pow(1 - p, 3);
                el.textContent = Math.round(e * num) + suffix;
                if (p < 1) requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            };
            animate();
          }
        }
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroSection = document.getElementById('hero');
if (heroSection) statsObserver.observe(heroSection);

// ── ACTIVE NAV link highlighting ──────────────────────
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const activeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a => {
        a.classList.remove('active');
        const href = a.getAttribute('href');
        if (href === '#' + entry.target.id) a.classList.add('active');
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => activeObserver.observe(s));

// Add active style via JS
const style = document.createElement('style');
style.textContent = `.nav-links a.active { color: #e2e8f0; } .nav-links a.active::after { width: 100%; }`;
document.head.appendChild(style);

// ── ARCH CARDS stagger on scroll ──────────────────────
const archObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    document.querySelectorAll('.arch-card').forEach((card, i) => {
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, i * 80);
    });
    archObserver.disconnect();
  }
}, { threshold: 0.1 });

const archSection = document.getElementById('architecture');
if (archSection) {
  document.querySelectorAll('.arch-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(28px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  });
  archObserver.observe(archSection);
}

// ── CERT CARDS stagger ────────────────────────────────
const certObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    document.querySelectorAll('.cert-card').forEach((card, i) => {
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, i * 100);
    });
    certObserver.disconnect();
  }
}, { threshold: 0.15 });

const certSection = document.getElementById('certifications');
if (certSection) {
  document.querySelectorAll('.cert-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(24px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  });
  certObserver.observe(certSection);
}

// ── CLOUD CARDS stagger ───────────────────────────────
const cloudObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    document.querySelectorAll('.cloud-card').forEach((card, i) => {
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, i * 90);
    });
    cloudObserver.disconnect();
  }
}, { threshold: 0.1 });

const cloudSection = document.getElementById('cloud');
if (cloudSection) {
  document.querySelectorAll('.cloud-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(24px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  });
  cloudObserver.observe(cloudSection);
}

// ── TIMELINE items stagger ────────────────────────────
const tlObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      tlObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.timeline-item').forEach((item, i) => {
  item.style.opacity = '0';
  item.style.transform = 'translateY(32px)';
  item.style.transition = `opacity 0.7s ease ${i * 100}ms, transform 0.7s ease ${i * 100}ms`;
  tlObserver.observe(item);
});

// ── SMOOTH hover tilt for arch cards ──────────────────
document.querySelectorAll('.arch-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width  / 2;
    const cy = rect.height / 2;
    const rotX = ((y - cy) / cy) * -4;
    const rotY = ((x - cx) / cx) *  4;
    card.style.transform = `translateY(-6px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});
