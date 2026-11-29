// Visual Notes 공통 재생기. 카드는 HTML에 쓰고, 장수와 재생 시간만 여기서 읽는다.
(() => {
    const slides = Array.from(document.querySelectorAll('.slide'));
    const card = document.querySelector('#card');
    const dots = document.querySelector('.dots');
    const previous = document.querySelector('#previous');
    const next = document.querySelector('#next');
    const playToggle = document.querySelector('#play-toggle');
    const progress = document.querySelector('#progress');
    const timeLabel = document.querySelector('#time-label');
    const instructions = document.querySelector('.instructions');
    if (!slides.length || !card || !dots || !previous || !next || !playToggle || !progress || !timeLabel) {
        return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const revealNodes = slides.map((slide) => Array.from(slide.querySelectorAll('[data-reveal-at]')));
    document.body.classList.toggle('motion-ready', !prefersReducedMotion.matches);
    let current = 0;
    let isPlaying = !prefersReducedMotion.matches;
    let elapsed = 0;
    let lastTick = 0;
    let touchStartX = 0;

    const duration = () => Number(slides[current].dataset.duration) || 8000;
    const label = () => `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

    const revealCurrent = () => {
        revealNodes[current].forEach((node) => {
            if (elapsed >= Number(node.dataset.revealAt)) {
                node.classList.add('revealed');
            }
        });
    };

    const updatePlayback = () => {
        playToggle.textContent = isPlaying ? 'Ⅱ' : '▶';
        playToggle.setAttribute('aria-label', isPlaying ? '일시정지' : '재생');
        if (instructions) {
            instructions.textContent = isPlaying
                ? '자동 재생 중입니다. 멈추거나 직접 넘길 수 있어요.'
                : '일시정지했습니다. 재생하거나 직접 넘길 수 있어요.';
        }
    };

    const show = (index) => {
        current = Math.max(0, Math.min(slides.length - 1, index));
        elapsed = 0;
        slides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === current;
            slide.classList.toggle('active', isActive);
            slide.setAttribute('aria-hidden', String(!isActive));
            slide.inert = !isActive;
            slide.querySelector('.page-number').textContent = label();
            revealNodes[slideIndex].forEach((node) => {
                node.classList.toggle('revealed', isActive && (!isPlaying || prefersReducedMotion.matches));
            });
        });
        dots.querySelectorAll('.dot').forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === current);
            if (dotIndex === current) {
                dot.setAttribute('aria-current', 'step');
            } else {
                dot.removeAttribute('aria-current');
            }
        });
        previous.disabled = current === 0;
        next.disabled = current === slides.length - 1;
        progress.style.width = '0%';
        timeLabel.textContent = label();
    };

    slides.forEach((slide, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'dot';
        dot.setAttribute('aria-label', `${index + 1}번째 카드: ${slide.getAttribute('aria-label') || ''}`);
        dot.addEventListener('click', () => show(index));
        dots.append(dot);
    });

    previous.addEventListener('click', () => show(current - 1));
    next.addEventListener('click', () => show(current + 1));
    playToggle.addEventListener('click', () => {
        if (current === slides.length - 1 && elapsed >= duration()) {
            show(0);
        }
        isPlaying = !isPlaying;
        lastTick = performance.now();
        updatePlayback();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') {
            show(current + 1);
        }
        if (event.key === 'ArrowLeft') {
            show(current - 1);
        }
        if (event.key === ' ') {
            const target = event.target;
            if (target === document.body || target === card) {
                event.preventDefault();
                playToggle.click();
            }
        }
    });
    card.addEventListener('touchstart', (event) => {
        touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });
    card.addEventListener('touchend', (event) => {
        const distance = event.changedTouches[0].screenX - touchStartX;
        if (Math.abs(distance) > 50) {
            show(current + (distance < 0 ? 1 : -1));
        }
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
        lastTick = performance.now();
    });
    prefersReducedMotion.addEventListener('change', (event) => {
        document.body.classList.toggle('motion-ready', !event.matches);
        if (event.matches) {
            isPlaying = false;
            updatePlayback();
        } else {
            revealNodes[current].forEach((node) => node.classList.add('revealed'));
        }
    });

    const tick = (now) => {
        if (isPlaying && !document.hidden) {
            elapsed += Math.max(0, now - lastTick);
            revealCurrent();
            if (elapsed >= duration()) {
                if (current === slides.length - 1) {
                    elapsed = duration();
                    isPlaying = false;
                    updatePlayback();
                } else {
                    show(current + 1);
                }
            }
            progress.style.width = `${Math.min(100, (elapsed / duration()) * 100)}%`;
        }
        lastTick = now;
        window.requestAnimationFrame(tick);
    };

    show(0);
    updatePlayback();
    window.requestAnimationFrame(tick);
})();
