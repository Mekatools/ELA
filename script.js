/* ==========================================================================
   ELA STUDENT COUNCIL — LIVING SCRAPBOOK MOTION & PHYSICS ENGINE
   ========================================================================== */

// 1. Procedural Paper & Stamp Audio Synthesizer (Zero External MP3s)
class ScrapbookAudio {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Soft paper rustle / pin tap
  playPaperRustle() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.05);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Heavy rubber stamp impact (*THUD*)
  playStampThud() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.09);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }
}

const sfx = new ScrapbookAudio();

// 2. Main Controller
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------------------------------
  // A. 3D Perspective Tilt on Member ID Cards
  // --------------------------------------------------------------------------
  const idCards = document.querySelectorAll('.id-card');

  if (!prefersReducedMotion) {
    idCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Calculate tilt angles (max +/- 10 degrees)
        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;

        card.style.transform = `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });

      card.addEventListener('pointerdown', () => {
        sfx.init();
        sfx.playPaperRustle();
      });
    });
  }

  // --------------------------------------------------------------------------
  // B. Tactile Draggable Pinned Event Notes (Spring Physics)
  // --------------------------------------------------------------------------
  const pinnedNotes = document.querySelectorAll('.pinned-note');

  pinnedNotes.forEach((note) => {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;

    const onPointerDown = (e) => {
      // Don't drag if clicking a link or button inside note
      if (e.target.closest('a, button, input')) return;

      sfx.init();
      sfx.playPaperRustle();

      isDragging = true;
      startX = e.clientX - currentX;
      startY = e.clientY - currentY;

      note.style.cursor = 'grabbing';
      note.style.zIndex = '50';
      note.style.transition = 'none';
      note.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      currentX = e.clientX - startX;
      currentY = e.clientY - startY;

      // Subtle drag tilt
      const dragRotation = Math.max(-8, Math.min(8, currentX * 0.08));
      note.style.transform = `translate(${currentX}px, ${currentY}px) rotate(${dragRotation}deg) scale(1.04)`;
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;

      note.style.cursor = '';
      note.style.zIndex = '';
      // Smooth spring return to original pin spot
      note.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      note.style.transform = '';

      currentX = 0;
      currentY = 0;

      if (note.hasPointerCapture(e.pointerId)) {
        note.releasePointerCapture(e.pointerId);
      }
    };

    note.addEventListener('pointerdown', onPointerDown);
    note.addEventListener('pointermove', onPointerMove);
    note.addEventListener('pointerup', onPointerUp);
    note.addEventListener('pointercancel', onPointerUp);
  });

  // --------------------------------------------------------------------------
  // C. Interactive "Drop an Idea" Box (Bouncing Paper Drop)
  // --------------------------------------------------------------------------
  const ideaForm = document.getElementById('ideaForm');
  const ideaReceipt = document.getElementById('ideaReceipt');
  const studentIdeaText = document.getElementById('studentIdeaText');

  if (ideaForm && ideaReceipt) {
    ideaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sfx.init();
      sfx.playStampThud();

      // Show drop receipt with animation
      ideaReceipt.classList.remove('show');
      void ideaReceipt.offsetWidth; // Force CSS reflow to restart animation
      ideaReceipt.classList.add('show');

      // Clear input
      if (studentIdeaText) studentIdeaText.value = '';

      // Scroll receipt into view smoothly if on small screen
      ideaReceipt.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  // --------------------------------------------------------------------------
  // D. Stamped Official Seal Rotation Animation
  // --------------------------------------------------------------------------
  const rubberStamp = document.querySelector('.rubber-stamp');
  if (rubberStamp) {
    rubberStamp.addEventListener('pointerdown', () => {
      sfx.init();
      sfx.playStampThud();
      rubberStamp.style.transform = 'scale(0.92) rotate(-8deg)';
      setTimeout(() => {
        rubberStamp.style.transform = '';
      }, 200);
    });
  }

  // --------------------------------------------------------------------------
  // E. Tab Visibility & Battery Preservation
  // --------------------------------------------------------------------------
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Pause any intensive loops if page is in background
      document.body.classList.add('tab-paused');
    } else {
      document.body.classList.remove('tab-paused');
    }
  });
});
