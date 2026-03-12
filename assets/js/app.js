// 1. Initialize Lenis Smooth Scroll Setup (Optimized for Fluidity)
const lenis = new Lenis({
    lerp: 0.08, // Replaced duration with linear interpolation for cross-browser physics parity
    wheelMultiplier: 1,
    smoothWheel: true,
    smoothTouch: false,
    touchMultiplier: 2,
});

// Link Lenis to RAF and GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// 2. Prepare Typography Reveals using SplitType
const headline = new SplitType('.hero-headline', { types: 'lines, words, chars' });

// 3. Main DOM Loaded Logic
document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);

    const video = document.getElementById("hero-video");
    const loader = document.querySelector(".video-loader");
    const progressBar = document.getElementById("scroll-progress");

    // Make elements visible for GSAP
    gsap.set(".hero-headline, .hero-desc, .hero-ctas, .hero-eyebrow-text, .hero-editorial, .hero-scroll-indicator, .feature-title", { visibility: "visible" });

    // Set initial states for entrance animations (With Blur based on Aura System only on characters)
    gsap.set(headline.chars, { y: 115, opacity: 0, filter: "blur(8px)" });
    gsap.set(".hero-eyebrow-text", { y: 20, opacity: 0 }); // Safari fix: removed initial blur
    gsap.set(".hero-desc", { y: 30, opacity: 0 }); // Safari fix: removed initial blur
    
    // Critical Safari fix: Do not use filter blur or complex transforms during set()
    // to prevent the Webkit compositor from dropping the layer entirely.
    gsap.set(".hero-ctas", { y: 40, opacity: 0 });
    gsap.set(".hero-editorial, .hero-scroll-indicator", { opacity: 0 });
    
    // Initial states for Features Section (Using CSS transforms for better performance)
    gsap.set(".feature-visual-col", { y: 60, opacity: 0 });
    gsap.set(".feature-item", { x: 30, opacity: 0 });
    
    // Initial states for Craftsmanship Section (Dobra 3) are already handled
    // via inline utility classes: opacity-0, translate-y-*, scale-*
    // We don't set scale on img here, it's done in CSS `scale-[1.15]`
    gsap.set(".feature-item", { x: 30, opacity: 0 });

    // ENTRANCE TIMELINE
    const entranceTl = gsap.timeline({ delay: 0.1 });

    entranceTl.to(".hero-eyebrow-text", {
        y: 0,
        opacity: 1,
        duration: 1.2,
        ease: "expo.out"
    })
        .to(headline.chars, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.2,
            stagger: 0.02,
            ease: "expo.out"
        }, "-=1.0")
        .to(".hero-desc", {
            y: 0,
            opacity: 1,
            duration: 1.4,
            ease: "expo.out"
        }, "-=0.9")
        .to(".hero-ctas", {
            y: 0,
            opacity: 1,
            // No filter property here for Safari compatibility
            duration: 1.4,
            ease: "expo.out"
        }, "-=1.2")
        .to(".hero-scroll-indicator, .hero-editorial", {
            opacity: 1,
            duration: 1.5,
            ease: "power2.out"
        }, "-=1.0");

    // HIGH PERFORMANCE VIDEO SCROLL-SCRUBBING LOGIC (RequestAnimationFrame Pattern)
    const setupVideoScrub = () => {
        // Ensure setup only runs once by marking the video
        if (video.dataset.setupDone === "true") return;
        video.dataset.setupDone = "true";

        video.style.opacity = "1";
        if (loader) {
            gsap.to(loader, { opacity: 0, duration: 0.5, onComplete: () => loader.style.display = "none" });
        }

        let videoObj = { currentTime: 0 };

        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                video.pause();
            }).catch(() => { });
        }

        ScrollTrigger.create({
            trigger: "#hero-track",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5, 
            onUpdate: (self) => {
                if (progressBar) {
                    progressBar.style.height = `${self.progress * 100}%`;
                }
            },
            animation: gsap.to(videoObj, {
                currentTime: video.duration || 5,
                ease: "none",
                onUpdate: () => {
                    if (video.readyState >= 2) {
                        video.currentTime = videoObj.currentTime;
                    }
                }
            })
        });

        // Parallax/Fade out Text while scrolling
        // Excluded .hero-ctas from this stagger to prevent Safari disappearance bug
        gsap.fromTo(".hero-eyebrow-text, .hero-headline, .hero-desc",
        {
            y: 0,
            opacity: 1
        },
        {
            y: -150,
            opacity: 0,
            // Remove blur filter here as well to avoid mid-scroll glitches
            ease: "none",
            stagger: 0.08, 
            scrollTrigger: {
                trigger: "#hero-track",
                start: "top top",
                end: "25% top",
                scrub: true
            }
        });
        
        // Fade out CTAs separately without filter/blur
        gsap.fromTo(".hero-ctas",
        {
            y: 0,
            opacity: 1
        },
        {
            y: -100,
            opacity: 0,
            ease: "none",
            scrollTrigger: {
                trigger: "#hero-track",
                start: "top top",
                end: "20% top",
                scrub: true
            }
        });

        gsap.fromTo(".hero-scroll-indicator, .hero-editorial",
        {
            opacity: 1,
            filter: "blur(0px)"
        },
        {
            opacity: 0,
            filter: "blur(4px)",
            ease: "none",
            scrollTrigger: {
                trigger: "#hero-track",
                start: "top top",
                end: "5% top",
                scrub: true
            }
        });
    };

    // Force load to get metadata needed for scroll-duration mapping
    video.load();

    // Setup video scrubbing safely across browsers
    video.addEventListener("loadedmetadata", setupVideoScrub, { once: true });
    if (video.readyState >= 1) setupVideoScrub();

    // Failsafe for Safari aggressive blocking
    setTimeout(setupVideoScrub, 1500);

    // ==========================================
    // GLOBAL SECTION ANIMATIONS (NOT DEPENDENT ON VIDEO)
    // ==========================================

    // Section Header Reveal (Features)
    const featuresHeaderTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#features",
            start: "top 80%", 
            end: "top 40%", 
            toggleActions: "play none none reverse"
        }
    });

    featuresHeaderTl
        .to(".feature-label", {
            y: 0,
            duration: 0.8,
            ease: "power3.out"
        })
        .to(".feature-title span > span", {
            y: 0,
            duration: 1.2,
            stagger: 0.1,
            ease: "expo.out"
        }, "-=0.6")
        .to(".feature-subtitle", {
            y: 0,
            duration: 1,
            ease: "power3.out"
        }, "-=0.9");

    // Content Left Reveal (Card)
    gsap.to(".feature-visual-col", {
        scrollTrigger: {
            trigger: ".feature-visual-col",
            start: "top 85%",
            toggleActions: "play none none reverse"
        },
        y: 0,
        opacity: 1,
        duration: 1.4,
        ease: "expo.out"
    });
    
    // Rich Parallax Effect on the Image inside the frame
    gsap.to(".feature-img", {
        scrollTrigger: {
            trigger: ".feature-visual-col",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        },
        yPercent: 15,
        ease: "none"
    });

    // Content Right List Items Stagger
    gsap.to(".feature-item", {
        scrollTrigger: {
            trigger: ".feature-visual-col", 
            start: "top 60%",
            toggleActions: "play none none reverse"
        },
        x: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out"
    });

    // --- CRAFTSMANSHIP SECTION ANIMATIONS (DOBRA 3) ---
    
    // Title and Desc Reveal
    const craftHeaderTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#craftsmanship",
            start: "top 75%",
            toggleActions: "play none none reverse"
        }
    });

    craftHeaderTl
        .to(".craft-title", {
            y: 0,
            duration: 1.2,
            ease: "expo.out"
        })
        .to(".craft-desc", {
            y: 0,
            duration: 1,
            ease: "expo.out"
        }, "-=1.0");

    // Main Image Container Expand Entry
    gsap.to(".craft-img-wrapper", {
        scrollTrigger: {
            trigger: ".craft-title",
            start: "top 60%",
            toggleActions: "play none none reverse"
        },
        scale: 1,
        opacity: 1,
        duration: 1.5,
        ease: "power3.out"
    });

    // Inner Image Deep Parallax Scrubbing
    gsap.to(".craft-img", {
        scrollTrigger: {
            trigger: ".craft-img-wrapper",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        },
        yPercent: 15,
        scale: 1.05, 
        ease: "none"
    });

    // Floating Glass Card Reveal
    gsap.to(".craft-floating-card", {
        scrollTrigger: {
            trigger: ".craft-img-wrapper",
            start: "top 40%",
            toggleActions: "play none none reverse"
        },
        y: 0,
        opacity: 1,
        duration: 1.2,
        ease: "back.out(1.2)"
    });

    // Bottom Stats Stagger Reveal
    gsap.to(".craft-stat", {
        scrollTrigger: {
            trigger: ".craft-img-wrapper",
            start: "center 60%", 
            toggleActions: "play none none reverse"
        },
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.1,
        ease: "power3.out"
    });

    // --- SMART CORE SECTION ANIMATIONS (DOBRA 4) ---
    gsap.to("#smart-glow-box", {
        scrollTrigger: {
            trigger: "#smart-core",
            start: "top 60%",
            toggleActions: "play none none reverse"
        },
        y: 0,
        opacity: 1,
        duration: 1.5,
        ease: "expo.out"
    });

    // 4. Smooth Anchor Scrolling via Lenis
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = this.getAttribute('href');
            if (target && target !== '#') {
                lenis.scrollTo(target, {
                    offset: 0,
                    duration: 1.5,
                    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
                });
            }
        });
    });

});
