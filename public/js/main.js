document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  
    // Mobile nav toggle
    const menuBtn = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener('click', () => {
        mobileNav.classList.toggle('hidden');
      });
    }
  
    // Contact form AJAX handler
    const form = document.getElementById('contact-form');
    const statusEl = document.getElementById('contact-status');
    if (form && statusEl) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        statusEl.textContent = 'Sending...';
        statusEl.className = 'text-sm text-slate-400 mt-3';
  
        const payload = Object.fromEntries(new FormData(form).entries());
        try {
          const res = await fetch('/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          statusEl.textContent = data.msg || (res.ok ? 'Message sent!' : 'Failed to send.');
          statusEl.className = res.ok
            ? 'text-sm text-emerald-400 mt-3'
            : 'text-sm text-rose-400 mt-3';
          if (res.ok) form.reset();
        } catch {
          statusEl.textContent = 'Network error. Please try again.';
          statusEl.className = 'text-sm text-rose-400 mt-3';
        }
      });
    }
  });