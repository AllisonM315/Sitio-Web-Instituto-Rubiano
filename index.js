/* eslint-disable no-unused-expressions */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    const header = document.querySelector('header');
    const hero = document.getElementById('top-hero');
    const navLinks = Array.from(document.querySelectorAll('header nav a[href^="#"]'));
    const accentColor = getComputedStyle(root).getPropertyValue('--accent')?.trim() || '#93c5fd';
    const brandColor = getComputedStyle(root).getPropertyValue('--brand')?.trim() || '#2563eb';

    const backToTop = document.createElement('button');
    backToTop.type = 'button';
    backToTop.setAttribute('aria-label', 'Volver al inicio');
    backToTop.textContent = '▲';
    Object.assign(backToTop.style, {
        position: 'fixed',
        right: '24px',
        bottom: '24px',
        width: '44px',
        height: '44px',
        borderRadius: '999px',
        border: '1px solid rgba(148,163,184,.25)',
        background: 'linear-gradient(180deg, rgba(15,23,42,.95), rgba(15,23,42,.75))',
        color: '#ffffff',
        fontSize: '18px',
        fontWeight: '700',
        boxShadow: '0 18px 36px rgba(2,6,23,.55)',
        cursor: 'pointer',
        opacity: '0',
        transform: 'translateY(12px)',
        transition: prefersReducedMotion ? 'none' : 'opacity .35s ease, transform .35s ease',
        pointerEvents: 'none',
        zIndex: '999'
    });
    backToTop.addEventListener('mouseenter', () => {
        backToTop.style.boxShadow = '0 20px 40px rgba(37,99,235,.45)';
        backToTop.style.borderColor = 'rgba(147,197,253,.4)';
    });
    backToTop.addEventListener('mouseleave', () => {
        backToTop.style.boxShadow = '0 18px 36px rgba(2,6,23,.55)';
        backToTop.style.borderColor = 'rgba(148,163,184,.25)';
    });
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
    document.body.appendChild(backToTop);

    const toggleBackToTop = () => {
        const shouldShow = window.scrollY > (window.innerHeight * 0.6);
        if (shouldShow) {
            backToTop.style.opacity = '1';
            backToTop.style.transform = 'translateY(0)';
            backToTop.style.pointerEvents = 'auto';
        } else {
            backToTop.style.opacity = '0';
            backToTop.style.transform = 'translateY(12px)';
            backToTop.style.pointerEvents = 'none';
        }
    };

    const scrollWithOffset = (target) => {
        if (!target) { return; }
        const headerHeight = header?.offsetHeight ?? 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight + 12;
        window.scrollTo({
            top: targetPosition,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
    };

    navLinks.forEach((link) => {
        const hash = link.getAttribute('href');
        if (!hash || hash === '#') { return; }
        const section = document.querySelector(hash);
        if (!section) { return; }

        link.addEventListener('click', (event) => {
            event.preventDefault();
            scrollWithOffset(section);
            history.replaceState(null, '', hash);
        });
    });

    const setActiveNav = (hash) => {
        navLinks.forEach((link) => {
            if (link.hash === hash) {
                link.style.opacity = '1';
                link.style.color = accentColor;
                link.style.textShadow = `0 0 14px ${accentColor}`;
            } else {
                link.style.opacity = '';
                link.style.color = '';
                link.style.textShadow = '';
            }
        });
    };

    const observedSections = navLinks
        .map((link) => document.querySelector(link.hash))
        .filter((section) => section instanceof HTMLElement);

    if (observedSections.length > 0) {
        const sectionObserver = new IntersectionObserver((entries) => {
            const inView = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
            if (inView.length > 0) {
                setActiveNav(`#${inView[0].target.id}`);
            }
        }, {
            threshold: [0.25, 0.55, 0.75]
        });
        observedSections.forEach((section) => sectionObserver.observe(section));
    }

    if (!prefersReducedMotion) {
        const revealTargets = [
            ...document.querySelectorAll('.panel'),
            ...document.querySelectorAll('.grid-2 > div'),
            ...document.querySelectorAll('.grid-3 > div'),
            ...document.querySelectorAll('.hero .title')
        ];

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealTargets.forEach((target, index) => {
            target.style.opacity = '0';
            target.style.transform = 'translateY(28px)';
            target.style.transition = `opacity .8s ease, transform .8s ease`;
            target.style.transitionDelay = `${(index % 3) * 0.06}s`;
            revealObserver.observe(target);
        });
    }

    let headerState = { scrolled: false };
    const updateHeaderOnScroll = () => {
        const scrolled = window.scrollY > 30;
        if (header && scrolled !== headerState.scrolled) {
            if (scrolled) {
                header.style.boxShadow = '0 20px 36px rgba(2,6,23,.55)';
                header.style.background = 'linear-gradient(180deg, rgba(2,6,23,.96), rgba(2,6,23,.85))';
                header.style.backdropFilter = 'saturate(170%) blur(10px)';
            } else {
                header.style.boxShadow = '';
                header.style.background = '';
                header.style.backdropFilter = '';
            }
            headerState = { scrolled };
        }
    };

    let ticking = false;
    const handleScroll = () => {
        updateHeaderOnScroll();
        toggleBackToTop();
        if (hero && !prefersReducedMotion) {
            const offset = Math.min(120, window.scrollY * 0.35);
            hero.style.backgroundPosition = `center ${offset * -1}px`;
        }
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(handleScroll);
            ticking = true;
        }
    }, { passive: true });

    handleScroll();

    if (hero) {
        hero.addEventListener('mousemove', (event) => {
            if (prefersReducedMotion) { return; }
            const rect = hero.getBoundingClientRect();
            const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
            const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
            hero.style.transform = `translateX(-50%) scale(1.01) translate(${relativeX * 6}px, ${relativeY * 6}px)`;
            hero.style.transition = 'transform .25s ease-out';
        });
        hero.addEventListener('mouseleave', () => {
            if (prefersReducedMotion) { return; }
            hero.style.transform = 'translateX(-50%)';
            hero.style.transition = 'transform .45s ease-out';
        });
    }

    const timelineMarker = document.createElement('div');
    timelineMarker.setAttribute('aria-hidden', 'true');
    Object.assign(timelineMarker.style, {
        position: 'fixed',
        left: '18px',
        top: '50%',
        transform: 'translateY(-50%)',
        width: '2px',
        height: '0',
        background: `linear-gradient(180deg, ${brandColor}, transparent)`,
        transition: prefersReducedMotion ? 'none' : 'height .4s ease',
        zIndex: '998',
        opacity: '0.8',
        borderRadius: '999px'
    });
    document.body.appendChild(timelineMarker);

    const updateTimelineMarker = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
        const maxHeight = Math.min(window.innerHeight * 0.6, 420);
        timelineMarker.style.height = `${Math.max(0, progress * maxHeight)}px`;
        timelineMarker.style.opacity = progress > 0.05 ? '0.9' : '0';
    };

    const handleResize = () => {
        updateTimelineMarker();
    };

    window.addEventListener('resize', () => {
        window.requestAnimationFrame(handleResize);
    });

    handleResize();
    updateTimelineMarker();
});

