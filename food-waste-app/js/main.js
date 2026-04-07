// js/main.js

// 1. Initialize Lenis (Smooth Scroll)
const lenis = new Lenis({
    duration: 1.5,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false
});

// Link GSAP ScrollTrigger to Lenis update
if (typeof ScrollTrigger !== 'undefined') {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0, 0);
} else {
    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
}

// 2. Custom GSAP Cursor
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');

if (cursorDot && cursorRing) {
    // Hide default crosshair cursor gracefully ONLY if GSAP succeeds
    document.body.style.cursor = 'none';
    const hideCursors = document.querySelectorAll('a, button, .premium-btn, .theme-switch');
    hideCursors.forEach(el => el.style.cursor = 'none');

    gsap.set(cursorDot, { xPercent: -50, yPercent: -50 });
    gsap.set(cursorRing, { xPercent: -50, yPercent: -50 });

    const setDotX = gsap.quickSetter(cursorDot, "x", "px");
    const setDotY = gsap.quickSetter(cursorDot, "y", "px");
    const setRingX = gsap.quickSetter(cursorRing, "x", "px");
    const setRingY = gsap.quickSetter(cursorRing, "y", "px");

    let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let ringMouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    
    // Add Click Ripple Physics
    window.addEventListener("mousedown", (e) => {
        const ripple = document.createElement("div");
        ripple.className = "cursor-ripple";
        document.body.appendChild(ripple);
        
        gsap.set(ripple, { x: e.clientX, y: e.clientY });
        gsap.to(ripple, {
            width: 100,
            height: 100,
            opacity: 0,
            borderWidth: 0,
            duration: 0.6,
            ease: "power2.out",
            onComplete: () => ripple.remove()
        });
        
        // Dot pulse
        gsap.fromTo(cursorDot, { scale: 1.8 }, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.3)" });
    });

    gsap.ticker.add(() => {
        // Interia for Ring Trail
        const dt = 1.0 - Math.pow(0.8, gsap.ticker.deltaRatio()); 
        ringMouse.x += (mouse.x - ringMouse.x) * dt * 0.15; // smoother trailing 
        ringMouse.y += (mouse.y - ringMouse.y) * dt * 0.15;
        
        setDotX(mouse.x);
        setDotY(mouse.y);
        setRingX(ringMouse.x);
        setRingY(ringMouse.y);
    });
}

// Cursor Hover effects
const interactiveElements = document.querySelectorAll('a, button, .premium-btn, .detail-card, .impact-card, .toggle-btn, .theme-switch, .driver-toggle, input[type="range"]');
interactiveElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
        if(cursorRing) gsap.to(cursorRing, { width: 65, height: 65, backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0)', duration: 0.3, ease: 'power2.out' });
        if(cursorDot) gsap.to(cursorDot, { scale: 1.5, duration: 0.3 });
        if(window.playHoverSound) window.playHoverSound();
    });
    el.addEventListener('mouseleave', () => {
        if(cursorRing) gsap.to(cursorRing, { width: 40, height: 40, backgroundColor: 'transparent', borderColor: 'rgba(255,255,255,0.4)', duration: 0.3, ease: 'power2.out' });
        if(cursorDot) gsap.to(cursorDot, { scale: 1, duration: 0.3 });
    });
    el.addEventListener('click', () => {
        if(window.playClickSound) window.playClickSound();
        // Pulse ripple on click
        gsap.fromTo(cursorRing, { scale: 0.8, opacity: 1 }, { scale: 1.5, opacity: 0, duration: 0.4 });
    });
});

// 3. Magnetic Buttons for premium feel
const magButtons = document.querySelectorAll('.premium-btn');
magButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const h = rect.width / 2;
        const v = rect.height / 2;
        const x = e.clientX - rect.left - h;
        const y = e.clientY - rect.top - v;
        
        gsap.to(btn, {
            x: x * 0.2,
            y: y * 0.2,
            duration: 0.4,
            ease: "power2.out"
        });
    });
    
    btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: "elastic.out(1, 0.3)"
        });
    });
});

// 4. Counter Animation (Hero)
const counterEl = document.querySelector('.counter-value');
let counterStarted = false;

function startCounter() {
    if (counterStarted) return;
    counterStarted = true;
    
    const target = +counterEl.getAttribute('data-target');
    let current = 0;
    const duration = 2500; 
    const interval = 20;
    const steps = duration / interval;
    const increment = target / steps;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        counterEl.innerText = Math.floor(current).toLocaleString();
    }, interval);
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if(entry.isIntersecting) {
            startCounter();
        }
    });
}, { threshold: 0.5 });
if (document.querySelector('.dynamic-counter')) {
    observer.observe(document.querySelector('.dynamic-counter'));
}

// 5. Solutions Toggle Logic
const toggleBtns = document.querySelectorAll('.toggle-btn');
const solutionPanels = document.querySelectorAll('.solution-panel');

toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        toggleBtns.forEach(b => b.classList.remove('active'));
        solutionPanels.forEach(p => p.classList.remove('active'));
        
        btn.classList.add('active');
        const targetId = btn.getAttribute('data-target');
        document.getElementById(targetId).classList.add('active');
    });
});

// 6. Vanilla Tilt Initiation for Glass Cards (Softer)
if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
        max: 5,
        speed: 800,
        glare: true,
        "max-glare": 0.1,
        scale: 1.01
    });
}

    // 7. AI Chatbot Interface -> Backend Uplink
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatMessages = document.getElementById('chat-messages');

if (chatInput) {
    setTimeout(() => {
        chatInput.disabled = false;
        chatInput.placeholder = "Access neural net...";
    }, 2000);

    chatSend.addEventListener('click', handleChat);
    chatInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') handleChat();
    });

    async function handleChat() {
        const text = chatInput.value.trim();
        if(!text) return;
        
        addMessage(text, 'user');
        chatInput.value = '';
        chatInput.disabled = true;
        chatSend.disabled = true;
        chatSend.innerText = 'Uplinking...';
        
        try {
            const response = await fetch('http://localhost:3000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const data = await response.json();
            addMessage(`[J.A.R.V.I.S Node] ${data.reply}`, 'ai');
        } catch (error) {
            addMessage("[Connection Error]: Neural Net backend offline. Did you start server.js?", 'ai');
        }
        
        chatInput.disabled = false;
        chatSend.disabled = false;
        chatSend.innerText = 'Generate';
        chatInput.focus();
    }

    function addMessage(text, type) {
        const el = document.createElement('div');
        el.className = `msg ${type}`;
        el.innerText = text;
        chatMessages.appendChild(el);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// Hover effects for the UI Elements
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const body = document.documentElement;
        if (body.getAttribute('data-theme') === 'light') {
            body.setAttribute('data-theme', 'dark');
            themeToggle.innerText = '☀️';
            gsap.to('.cursor-dot', { backgroundColor: '#ffffff', duration: 0.5 });
        } else {
            body.setAttribute('data-theme', 'light');
            themeToggle.innerText = '🌙';
            gsap.to('.cursor-dot', { backgroundColor: '#000000', duration: 0.5 });
        }
    });
}

// 8. CTA Buttons Logic
const pledgeBtn = document.getElementById('pledge-btn');
const resourceBtn = document.getElementById('resource-btn');

if (pledgeBtn) {
    pledgeBtn.addEventListener('click', () => {
        alert("Thank you for taking the pledge to reduce food delivery waste!");
        pledgeBtn.innerText = "Pledged! ✅";
        pledgeBtn.style.background = "rgba(255, 255, 255, 0.2)";
    });
}

if (resourceBtn) {
    resourceBtn.addEventListener('click', () => {
        window.open('https://www.unep.org/interactive/beat-plastic-pollution/', '_blank');
    });
}
