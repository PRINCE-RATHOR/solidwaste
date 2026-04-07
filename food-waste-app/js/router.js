// js/router.js

function delay(n) {
    n = n || 2000;
    return new Promise((done) => {
        setTimeout(() => {
            done();
        }, n);
    });
}

function pageTransition() {
    var tl = gsap.timeline();
    // Fade out old container cinematically
    tl.to(".wrapper, .glass-footer", { 
        duration: 0.6, 
        y: -50, 
        opacity: 0, 
        ease: "power3.inOut", 
        stagger: 0.05 
    });
}

function contentAnimation() {
    var tl = gsap.timeline();
    
    // Animate new container in
    tl.fromTo(".wrapper", 
        { y: 50, opacity: 0}, 
        { duration: 0.8, y: 0, opacity: 1, ease: "power3.out", stagger: 0.1, delay: 0.2 }
    );
}

if (typeof barba !== 'undefined') {
    barba.init({
        sync: true,
        transitions: [{
            name: 'opacity-transition',
            async leave(data) {
                const done = this.async();
                pageTransition();
                await delay(700);
                done();
            },
            async enter(data) {
                // Return scroll to top seamlessly
                window.scrollTo(0, 0);
                if (typeof lenis !== 'undefined') lenis.scrollTo(0, { immediate: true });
                
                contentAnimation();
            },
            async once(data) {
                // Initial load: Initialize charts and monitors
                if (typeof initCharts !== 'undefined') {
                    initCharts();
                }
            }
        }]
    });

    // Reattach mouse hover listeners after barba transition loads new DOM
    barba.hooks.after((data) => {
        // Force default cursor none fallback dynamically
        document.querySelectorAll('a, button, .premium-btn').forEach(el => el.style.cursor = 'none');

        const interactiveElements = document.querySelectorAll('a, button, .premium-btn, .detail-card, .impact-card, .toggle-btn, .theme-switch, .driver-toggle, input[type="range"]');
        interactiveElements.forEach((el) => {
            el.addEventListener('mouseenter', () => {
                const cursorRing = document.querySelector('.cursor-ring');
                const cursorDot = document.querySelector('.cursor-dot');
                if(cursorRing) gsap.to(cursorRing, { width: 65, height: 65, backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0)', duration: 0.3 });
                if(cursorDot) gsap.to(cursorDot, { scale: 1.5, duration: 0.3 });
                if(window.playHoverSound) window.playHoverSound();
            });
            el.addEventListener('mouseleave', () => {
                const cursorRing = document.querySelector('.cursor-ring');
                const cursorDot = document.querySelector('.cursor-dot');
                if(cursorRing) gsap.to(cursorRing, { width: 40, height: 40, backgroundColor: 'transparent', borderColor: 'rgba(255,255,255,0.4)', duration: 0.3 });
                if(cursorDot) gsap.to(cursorDot, { scale: 1, duration: 0.3 });
            });
            el.addEventListener('click', () => {
                if(window.playClickSound) window.playClickSound();
            });
        });

        // Re-init vanilla tilt
        if (typeof VanillaTilt !== 'undefined') {
            VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
                max: 5,
                speed: 800,
                glare: true,
                "max-glare": 0.1,
                scale: 1.01
            });
        }
        
        // Re-init scroll triggers
        if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
        }
        
        if (typeof initCharts !== 'undefined') {
            initCharts();
        }

        if (typeof initHomeMonitor !== 'undefined') {
            initHomeMonitor();
        }

        if (typeof initHomeLab !== 'undefined') {
            initHomeLab();
        }
    });
}
