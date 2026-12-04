/* ==========================================================================
   ELA FESTIVAL & COUNCIL — NEO-BRUTALIST TAB ENGINE & INTERACTION SYSTEM
   ========================================================================== */

// 1. Procedural Arcade Sound Engine (Native Web Audio API)
class ArcadeAudio {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) this.ctx = new AudioContextClass();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Punchy arcade button snap (*POP*)
  playArcadeClick() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.04);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  // Heavy tactile paper stamp (for Ticket Pass)
  playTicketStamp() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.08);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }
}

const audio = new ArcadeAudio();

// 2. Main Controller
document.addEventListener('DOMContentLoaded', () => {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabViews = document.querySelectorAll('.tab-view');
  const jumpBtns = document.querySelectorAll('[data-jump]');
  const brandLink = document.getElementById('brandLink');

  // Master Tab Swapping Function (Zero Downward Scrolling)
  function switchTab(targetTabId) {
    audio.init();
    audio.playArcadeClick();

    // 1. Update Tab Buttons
    tabBtns.forEach(btn => {
      const isActive = btn.getAttribute('data-tab') === targetTabId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    // 2. Swap Views (Only active view is visible)
    tabViews.forEach(view => {
      const isActive = view.getAttribute('data-view') === targetTabId;
      view.classList.toggle('active', isActive);
    });

    // 3. Keep page locked at top (Prevent any scroll jumping)
    window.scrollTo({ top: 0, behavior: 'instant' });

    // 4. Clean URL Hash Sync without page reload
    if (history.pushState) {
      history.pushState(null, null, `#${targetTabId}`);
    } else {
      window.location.hash = targetTabId;
    }
  }

  // Click on Top Navigation Tabs
  tabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = btn.getAttribute('data-tab');
      if (targetTab) switchTab(targetTab);
    });
  });

  // Click on In-Tile "Jump" Buttons (e.g., "MEET TEAM →", "VIEW TIMELINE →")
  jumpBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = btn.getAttribute('data-jump');
      if (targetTab) switchTab(targetTab);
    });
  });

  // Click Brand Badge to return to Overview
  if (brandLink) {
    brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab('overview');
    });
  }

  // Check URL Hash on initial page load (e.g. yoursite.com/#council)
  const initialHash = window.location.hash.replace('#', '').toLowerCase();
  const validTabs = ['overview', 'council', 'festival', 'arenas', 'dispatch'];
  if (initialHash && validTabs.includes(initialHash)) {
    switchTab(initialHash);
  }

  // Handle browser Forward / Back buttons
  window.addEventListener('popstate', () => {
    const currentHash = window.location.hash.replace('#', '').toLowerCase();
    if (currentHash && validTabs.includes(currentHash)) {
      switchTab(currentHash);
    } else {
      switchTab('overview');
    }
  });

  // 3. VIP Admit Ticket Modal Controller
  const ticketModal = document.getElementById('ticketModal');
  const btnHeroClaim = document.getElementById('btnHeroClaim');
  const btnFestClaim = document.getElementById('btnFestClaim');
  const btnCloseTicket = document.getElementById('btnCloseTicket');

  function openTicketModal() {
    audio.init();
    audio.playTicketStamp();
    if (ticketModal) {
      ticketModal.classList.add('active');
      ticketModal.setAttribute('aria-hidden', 'false');
    }
  }

  function closeTicketModal() {
    audio.init();
    audio.playArcadeClick();
    if (ticketModal) {
      ticketModal.classList.remove('active');
      ticketModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (btnHeroClaim) btnHeroClaim.addEventListener('click', openTicketModal);
  if (btnFestClaim) btnFestClaim.addEventListener('click', openTicketModal);
  if (btnCloseTicket) btnCloseTicket.addEventListener('click', closeTicketModal);

  // Close modal when clicking dark overlay background
  if (ticketModal) {
    ticketModal.addEventListener('click', (e) => {
      if (e.target === ticketModal) {
        closeTicketModal();
      }
    });
  }

  // Close modal on Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ticketModal && ticketModal.classList.contains('active')) {
      closeTicketModal();
    }
  });

  // 4. Crew Application Action Button
  const btnJoinCrew = document.getElementById('btnJoinCrew');
  if (btnJoinCrew) {
    btnJoinCrew.addEventListener('click', () => {
      audio.init();
      audio.playArcadeClick();
      alert('ELA Executive Crew Applications: Portal opens Friday at 10:00 AM. Prepare your student portfolio!');
    });
  }

  // 5. Live Festival Countdown Ticker
  const cntDays = document.getElementById('cntDays');
  const cntHours = document.getElementById('cntHours');
  const cntMins = document.getElementById('cntMins');

  let days = 24;
  let hours = 14;
  let mins = 32;

  function tickCountdown() {
    mins--;
    if (mins < 0) {
      mins = 59;
      hours--;
      if (hours < 0) {
        hours = 23;
        days--;
      }
    }
    if (cntDays) cntDays.textContent = String(days).padStart(2, '0');
    if (cntHours) cntHours.textContent = String(hours).padStart(2, '0');
    if (cntMins) cntMins.textContent = String(mins).padStart(2, '0');
  }

  // Tick every 60 seconds (pauses when browser tab is hidden to save battery)
  let tickerInterval = setInterval(tickCountdown, 60000);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInterval(tickerInterval);
    } else {
      tickerInterval = setInterval(tickCountdown, 60000);
    }
  });
});
