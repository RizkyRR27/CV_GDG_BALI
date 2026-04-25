document.addEventListener('DOMContentLoaded', () => {

    // 1. Intersection Observer for Scroll Reveals
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Trigger number counter animation if it has stats
                if (entry.target.id === 'about') {
                    animateNumbers();
                }

                // observer.unobserve(entry.target); // Uncomment to animate only once
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-on-scroll').forEach(section => {
        observer.observe(section);
    });

    // 2. Animated Number Counter
    let numbersAnimated = false;
    function animateNumbers() {
        if (numbersAnimated) return;
        numbersAnimated = true;

        const statValues = document.querySelectorAll('.stat-value');
        
        statValues.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'));
            const duration = 2000; // ms
            const frameRate = 30;
            const totalFrames = Math.round((duration / 1000) * frameRate);
            let frame = 0;

            const counter = setInterval(() => {
                frame++;
                const progress = frame / totalFrames;
                // Ease out quad
                const currentCount = Math.round(target * (1 - (1 - progress) * (1 - progress)));
                
                stat.innerText = currentCount;

                if (frame === totalFrames) {
                    clearInterval(counter);
                    stat.innerText = target; // Ensure exact final value
                }
            }, 1000 / frameRate);
        });
    }

    // 3. Mouse Parallax Effect for HUD elements
    document.addEventListener('mousemove', (e) => {
        const mouseX = e.clientX / window.innerWidth - 0.5;
        const mouseY = e.clientY / window.innerHeight - 0.5;

        // Animate Hero HUD
        const heroHud = document.querySelector('.hero-hud');
        if (heroHud) {
            heroHud.style.transform = `translateY(-50%) translate(${mouseX * 30}px, ${mouseY * 30}px)`;
        }

        // Animate Panel HUDs slightly
        document.querySelectorAll('.panel-hud').forEach(panel => {
            const rect = panel.getBoundingClientRect();
            // Only parallax if in viewport
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                 panel.style.transform = `translate(${mouseX * 10}px, ${mouseY * 10}px)`;
            }
        });
    });

    // 4. Text Scramble Effect for specific elements
    class TextScramble {
        constructor(el) {
            this.el = el;
            this.chars = '!<>-_\\\\/[]{}—=+*^?#________';
            this.update = this.update.bind(this);
        }
        
        setText(newText) {
            const oldText = this.el.innerText;
            const length = Math.max(oldText.length, newText.length);
            const promise = new Promise((resolve) => this.resolve = resolve);
            this.queue = [];
            for (let i = 0; i < length; i++) {
                const from = oldText[i] || '';
                const to = newText[i] || '';
                const start = Math.floor(Math.random() * 40);
                const end = start + Math.floor(Math.random() * 40);
                this.queue.push({ from, to, start, end });
            }
            cancelAnimationFrame(this.frameRequest);
            this.frame = 0;
            this.update();
            return promise;
        }
        
        update() {
            let output = '';
            let complete = 0;
            for (let i = 0, n = this.queue.length; i < n; i++) {
                let { from, to, start, end, char } = this.queue[i];
                if (this.frame >= end) {
                    complete++;
                    output += to;
                } else if (this.frame >= start) {
                    if (!char || Math.random() < 0.28) {
                        char = this.randomChar();
                        this.queue[i].char = char;
                    }
                    output += `<span class="fui-bracket">${char}</span>`;
                } else {
                    output += from;
                }
            }
            this.el.innerHTML = output;
            if (complete === this.queue.length) {
                this.resolve();
            } else {
                this.frameRequest = requestAnimationFrame(this.update);
                this.frame++;
            }
        }
        
        randomChar() {
            return this.chars[Math.floor(Math.random() * this.chars.length)];
        }
    }

    const scrambleTexts = document.querySelectorAll('.scramble-text');
    scrambleTexts.forEach(el => {
        const fx = new TextScramble(el);
        const originalText = el.innerText;
        el.innerText = '';
        setTimeout(() => {
            fx.setText(originalText);
        }, 500);
    });

});
