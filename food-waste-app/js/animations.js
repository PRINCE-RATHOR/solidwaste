// js/animations.js

// GSAP Animations with ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

window.addEventListener('load', () => {

    /* --- 1. Initial Hero Reveal & Preloader --- */
    const heroTl = gsap.timeline();
    const loader = document.getElementById('intro-loader');
    
    if(loader) {
        // SVG drawing animation
        heroTl.to('.loader-path', { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' })
          .to('.loader-text', { opacity: 1, duration: 0.5, yoyo: true, repeat: 1 }, "-=1.5")
          .to(loader, { opacity: 0, duration: 1, ease: 'power2.out', onComplete: () => loader.remove() });
    }

    // Hero content slide up
    heroTl.fromTo('.hero-title .gradient-text', 
        { clipPath: 'inset(0 100% 0 0)' }, 
        { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: "power4.inOut" }, loader ? "-=0.2" : 0.2
    )
    .fromTo('.hero-title', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" }, "-=1")
    .fromTo('.hero-subtitle', { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" }, "-=0.8")
    .fromTo('.dynamic-counter', { scale: 0.95, opacity: 0, y: 20 }, { scale: 1, opacity: 1, y: 0, duration: 1.2, ease: "power3.out" }, "-=1")
    .fromTo('.scroll-indicator', { opacity: 0 }, { opacity: 0.7, duration: 1, ease: 'power2.inOut'}, "+=0.2");


    /* --- 2. Scroll Animations: Narrative Reveal Up --- */
    gsap.utils.toArray('.reveal-up').forEach(elem => {
        gsap.fromTo(elem, 
            { y: 60, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%",
                }
            }
        );
    });

    /* --- 3. Scroll Animations: Reveal Side (Left vs Right) --- */
    gsap.utils.toArray('.reveal-side-left').forEach(elem => {
        gsap.fromTo(elem, 
            { x: -50, opacity: 0 },
            {
                x: 0,
                opacity: 1,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%",
                }
            }
        );
    });

    gsap.utils.toArray('.reveal-side-right').forEach(elem => {
        gsap.fromTo(elem, 
            { x: 50, opacity: 0 },
            {
                x: 0,
                opacity: 1,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%",
                }
            }
        );
    });


    // Animate the dynamically incrementing counter when visible
    const counters = document.querySelectorAll('.counter-value');
    counters.forEach(counter => {
        ScrollTrigger.create({
            trigger: counter,
            start: "top 90%",
            once: true,
            onEnter: () => {
                const target = +counter.getAttribute('data-target');
                gsap.to(counter, {
                    innerHTML: target,
                    duration: 3,
                    snap: { innerHTML: 1 },
                    ease: "power3.inOut",
                    onUpdate: function() {
                        const formatted = Number(Math.round(this.targets()[0].innerHTML)).toLocaleString('en-IN');
                        if (target >= 1000000) {
                             this.targets()[0].innerHTML = (this.targets()[0].innerHTML / 1000000).toFixed(1) + "M";
                        } else {
                            this.targets()[0].innerHTML = formatted;
                        }
                    }
                });
            }
        });
    });

    // Re-initialize Vanilla-tilt
    if(typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
            max: 10,
            speed: 400,
            glare: true,
            "max-glare": 0.15,
            scale: 1.02
        });
    }
});
