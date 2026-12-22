/* ============================================================
   BALAYOGESH V — PORTFOLIO JAVASCRIPT
   ============================================================ */

// ---- LOADER ----
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    const progress = document.getElementById('loader-progress');
    let pct = 0;
    const interval = setInterval(() => {
        pct += Math.random() * 18;
        if (pct >= 100) {
            pct = 100;
            clearInterval(interval);
            setTimeout(() => {
                loader.classList.add('hidden');
                document.body.style.overflow = '';
                // Trigger hero animations
                document.querySelectorAll('.hero .reveal-up').forEach((el, i) => {
                    setTimeout(() => el.classList.add('visible'), i * 120);
                });
            }, 400);
        }
        progress.style.width = pct + '%';
    }, 80);
});
document.body.style.overflow = 'hidden';

// ---- CANVAS PARTICLE BACKGROUND ----
(function () {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    function Particle() {
        this.reset = function () {
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.r = Math.random() * 1.5 + 0.3;
            this.sx = (Math.random() - 0.5) * 0.25;
            this.sy = (Math.random() - 0.5) * 0.25;
            this.alpha = Math.random() * 0.5 + 0.1;
        };
        this.reset();
    }

    function init() {
        resize();
        particles = Array.from({ length: 120 }, () => new Particle());
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 229, 255, ${p.alpha})`;
            ctx.fill();
            p.x += p.sx;
            p.y += p.sy;
            if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) p.reset();
        });
        requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    init();
    draw();
})();

// ---- CUSTOM CURSOR ----
(function () {
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursor-follower');
    let fx = 0, fy = 0;

    document.addEventListener('mousemove', e => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        fx += (e.clientX - fx) * 0.12;
        fy += (e.clientY - fy) * 0.12;
        follower.style.left = fx + 'px';
        follower.style.top = fy + 'px';
    });

    function animateFollower() {
        requestAnimationFrame(animateFollower);
    }
    animateFollower();

    document.querySelectorAll('a, button').forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.transform = 'translate(-50%,-50%) scale(2)';
            follower.style.transform = 'translate(-50%,-50%) scale(1.5)';
            follower.style.borderColor = 'rgba(0,229,255,0.6)';
        });
        el.addEventListener('mouseleave', () => {
            cursor.style.transform = 'translate(-50%,-50%) scale(1)';
            follower.style.transform = 'translate(-50%,-50%) scale(1)';
            follower.style.borderColor = '';
        });
    });
})();

// ---- NAVBAR SCROLL ----
(function () {
    const nav = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 30);
    });
})();

// ---- HAMBURGER / MOBILE MENU ----
(function () {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');

    hamburger.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('open');
        hamburger.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close on link click
    document.querySelectorAll('.mob-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            hamburger.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
        });
    });

    // Close on outside click
    document.addEventListener('click', e => {
        if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
            mobileMenu.classList.remove('open');
            hamburger.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
        }
    });
})();

// ---- ACTIVE NAV LINK ON SCROLL ----
(function () {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(sec => {
            if (window.scrollY >= sec.offsetTop - 150) {
                current = sec.getAttribute('id');
            }
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
    });
})();

// ---- SCROLL REVEAL ----
(function () {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
        observer.observe(el);
    });
})();

// ---- TYPEWRITER EFFECT ----
(function () {
    const el = document.getElementById('typewriter');
    const phrases = [
        'AI & Software Developer',
        'Machine Learning Enthusiast',
        'Python Developer',
        'Problem Solver',
        'MCA Student',
    ];
    let phraseIdx = 0, charIdx = 0, deleting = false;

    function type() {
        const phrase = phrases[phraseIdx];
        el.textContent = deleting
            ? phrase.slice(0, charIdx--)
            : phrase.slice(0, charIdx++);

        let delay = deleting ? 50 : 85;

        if (!deleting && charIdx > phrase.length) {
            delay = 1800;
            deleting = true;
        } else if (deleting && charIdx < 0) {
            deleting = false;
            charIdx = 0;
            phraseIdx = (phraseIdx + 1) % phrases.length;
            delay = 400;
        }
        setTimeout(type, delay);
    }
    type();
})();

// ---- BACK TO TOP ----
(function () {
    const btn = document.getElementById('back-to-top');
    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 400);
    });
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();

// ---- COPYRIGHT YEAR ----
document.getElementById('year').textContent = new Date().getFullYear();

// ---- CONTACT FORM (Formspree — works on GitHub Pages static hosting) ----
// Sign up free at https://formspree.io, create a form, and replace
// YOUR_FORMSPREE_ID below with your actual form ID (e.g. "xpzgkdqw").
// -----------------------------------------------------------------------
(function () {
    const FORMSPREE_ID = 'YOUR_FORMSPREE_ID'; // ← Replace with your Formspree form ID

    const form      = document.getElementById('contact-form');
    const msgEl     = document.getElementById('form-message');
    const submitBtn = document.getElementById('form-submit');

    function setMessage(text, color) {
        msgEl.textContent = text;
        msgEl.style.color = color;
    }

    function clearMessage() {
        msgEl.textContent = '';
        msgEl.style.color = '';
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearMessage();

        const name    = document.getElementById('name').value.trim();
        const email   = document.getElementById('email').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();

        // Simple client-side pre-check
        if (!name || !email || !message) {
            setMessage('⚠️ Please fill in all required fields.', '#f59e0b');
            return;
        }

        // Update button state
        submitBtn.disabled = true;
        const btnSpan = submitBtn.querySelector('span');
        btnSpan.textContent = 'Sending…';

        try {
            // Build FormData for Formspree (works on any static host)
            const formData = new FormData();
            formData.append('name',    name);
            formData.append('email',   email);
            formData.append('subject', subject);
            formData.append('message', message);

            const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
                method:  'POST',
                headers: { 'Accept': 'application/json' },
                body:    formData,
            });

            const data = await res.json();

            if (res.ok) {
                setMessage("✅ Message sent! I'll get back to you soon.", '#4ade80');
                form.reset();
            } else if (res.status === 429) {
                setMessage('⏳ Too many messages. Please wait a while before trying again.', '#f59e0b');
            } else if (data.errors) {
                setMessage('⚠️ ' + data.errors.map(e => e.message).join(' '), '#f59e0b');
            } else {
                setMessage('❌ Something went wrong. Please try again.', '#f87171');
            }


        } catch (err) {
            console.error('[Contact Form] Network error:', err);
            setMessage('❌ Network error. Please check your connection and try again.', '#f87171');
        } finally {
            submitBtn.disabled = false;
            btnSpan.textContent = 'Send Message';
            setTimeout(clearMessage, 6000);
        }
    });
})();

// ---- SKILL TAGS HOVER RIPPLE ----
document.querySelectorAll('.tag').forEach(tag => {
    tag.addEventListener('click', function (e) {
        this.style.background = 'rgba(0,229,255,0.15)';
        setTimeout(() => {
            this.style.background = '';
        }, 300);
    });
});

// ---- SMOOTH SECTION TRANSITIONS ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
