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

    const transformStates = new WeakMap();

    const setTransformState = (element, key, value) => {
        if (!element) {
            return;
        }
        const state = transformStates.get(element) || {};
        if (value === null || value === undefined) {
            delete state[key];
        } else {
            state[key] = value;
        }
        transformStates.set(element, state);
        const transformValue = Object.values(state).join(' ').trim();
        element.style.transform = transformValue || '';
    };

    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    const formStatus = document.getElementById('form-status');
    if (formStatus) {
        const form = formStatus.closest('form');
        if (form) {
            form.addEventListener('submit', (event) => {
                event.preventDefault();
                formStatus.textContent = 'Gracias. Hemos recibido tu preinscripción (ejemplo).';
                window.setTimeout(() => {
                    formStatus.textContent = '';
                }, 4000);
            });
        }
    }

    const heroImageInput = document.getElementById('hero-image-input');
    if (heroImageInput && hero) {
        heroImageInput.addEventListener('change', () => {
            const file = heroImageInput.files && heroImageInput.files[0];
            if (!file) {
                hero.style.backgroundImage = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = (event) => {
                hero.style.backgroundImage = `url(${event.target?.result || ''})`;
            };
            reader.readAsDataURL(file);
        });
    }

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
                    setTransformState(entry.target, 'reveal', 'translateY(0)');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealTargets.forEach((target, index) => {
            target.style.opacity = '0';
            setTransformState(target, 'reveal', 'translateY(28px)');
            target.style.transition = `opacity .8s ease, transform .8s ease`;
            target.style.transitionDelay = `${(index % 3) * 0.06}s`;
            revealObserver.observe(target);
        });
    }

    const enhanceContainers = () => {
        if (prefersReducedMotion) {
            return;
        }
        const containers = Array.from(document.querySelectorAll('.container'));
        if (containers.length === 0) {
            return;
        }

        const containerObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const target = entry.target;
                if (entry.isIntersecting) {
                    setTransformState(target, 'containerReveal', 'translateY(0) scale(1)');
                    target.style.opacity = '1';
                    target.style.boxShadow = '0 18px 44px rgba(15,23,42,.45)';
                } else {
                    setTransformState(target, 'containerReveal', 'translateY(24px) scale(0.98)');
                    target.style.opacity = '0.55';
                    target.style.boxShadow = '0 6px 20px rgba(15,23,42,.25)';
                }
            });
        }, { threshold: 0.35, rootMargin: '0px 0px -10%' });

        containers.forEach((container) => {
            if (container.closest('header')) {
                return;
            }
            container.style.willChange = `${container.style.willChange ? `${container.style.willChange}, ` : ''}transform, opacity`;
            container.style.transition = `${container.style.transition ? `${container.style.transition}, ` : ''}transform .85s cubic-bezier(.22,1,.36,1), opacity .85s ease, box-shadow .85s ease`;
            setTransformState(container, 'containerReveal', 'translateY(24px) scale(0.98)');
            container.style.opacity = '0.45';
            container.style.boxShadow = '0 6px 20px rgba(15,23,42,.25)';
            containerObserver.observe(container);
        });
    };

    let headerState = { scrolled: false };
    let updateSectionProgress = () => {};
    let updatePanelScrollDynamics = () => {};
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
        updateSectionProgress();
        updatePanelScrollDynamics();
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
        updateSectionProgress();
        updatePanelScrollDynamics();
    };

    window.addEventListener('resize', () => {
        window.requestAnimationFrame(handleResize);
    });

    handleResize();
    updateTimelineMarker();

    if (hero) {
        hero.style.position = hero.style.position || 'relative';
    }

    const createAmbientAurora = () => {
        if (prefersReducedMotion) {
            return;
        }

        const auroraLayer = document.createElement('div');
        auroraLayer.setAttribute('aria-hidden', 'true');
        Object.assign(auroraLayer.style, {
            position: 'fixed',
            inset: '-40%',
            background: `
                radial-gradient(120% 120% at 10% 20%, rgba(37,99,235,.16), transparent 55%),
                radial-gradient(120% 140% at 70% 0%, rgba(147,197,253,.14), transparent 60%),
                radial-gradient(110% 150% at 40% 80%, rgba(59,130,246,.18), transparent 65%)
            `,
            opacity: '0.24',
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: '0',
            transform: 'translate3d(0,0,0) scale(1.1)',
            transition: 'opacity 1.4s ease'
        });
        document.body.appendChild(auroraLayer);

        let time = 0;
        const animateAurora = () => {
            time += 0.0045;
            const x = Math.sin(time * 0.8) * 14;
            const y = Math.cos(time * 1.1) * 10;
            const scale = 1.08 + Math.sin(time * 0.6) * 0.04;
            const rotate = Math.sin(time * 0.5) * 3;
            auroraLayer.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg) scale(${scale})`;
            auroraLayer.style.opacity = prefersReducedMotion ? '0.16' : '0.24';
            requestAnimationFrame(animateAurora);
        };
        requestAnimationFrame(animateAurora);
    };

    const setupHeroMotto = () => {
        if (!hero) {
            return;
        }
        const innerContainer = hero.querySelector('.container');
        if (!innerContainer) {
            return;
        }
        const motto = document.createElement('p');
        motto.textContent = 'Compromiso, disciplina y liderazgo estudiantil.';
        Object.assign(motto.style, {
            marginTop: '18px',
            fontSize: '18px',
            color: 'rgba(255,255,255,.85)',
            letterSpacing: '.4px',
            textTransform: 'uppercase',
            fontWeight: '600',
            opacity: prefersReducedMotion ? '1' : '0',
            transform: prefersReducedMotion ? 'none' : 'translateY(12px)',
            transition: prefersReducedMotion ? 'none' : 'opacity .6s ease, transform .6s ease'
        });
        innerContainer.appendChild(motto);

        if (prefersReducedMotion) {
            return;
        }

        requestAnimationFrame(() => {
            motto.style.opacity = '1';
            motto.style.transform = 'translateY(0)';
        });

        const mottoPhrases = [
            'Compromiso, disciplina y liderazgo estudiantil.',
            'Formamos ciudadanos con valores y visión global.',
            'Talento joven que transforma a Panamá.'
        ];
        let mottoIndex = 0;
        setInterval(() => {
            motto.style.opacity = '0';
            motto.style.transform = 'translateY(12px)';
            setTimeout(() => {
                mottoIndex = (mottoIndex + 1) % mottoPhrases.length;
                motto.textContent = mottoPhrases[mottoIndex];
                motto.style.opacity = '1';
                motto.style.transform = 'translateY(0)';
            }, 420);
        }, 4700);
    };

    const sections = Array.from(document.querySelectorAll('main .section'));
    const sectionDescriptors = sections.map((section, index) => {
        section.style.position = section.style.position || 'relative';
        section.style.overflow = section.style.overflow || 'hidden';
        if (!prefersReducedMotion) {
            section.style.transition = `${section.style.transition ? `${section.style.transition}, ` : ''}transform .7s ease, box-shadow .7s ease`;
        }

        const badge = document.createElement('div');
        const headingText = section.querySelector('h2')?.textContent?.trim() || `Sección ${index + 1}`;
        badge.textContent = headingText;
        Object.assign(badge.style, {
            position: 'absolute',
            left: '-20px',
            top: '20px',
            writingMode: 'vertical-rl',
            transform: 'rotate(180deg)',
            fontSize: '12px',
            letterSpacing: '.12em',
            textTransform: 'uppercase',
            fontWeight: '700',
            color: 'rgba(255,255,255,.75)',
            opacity: prefersReducedMotion ? '0.65' : '0',
            transition: prefersReducedMotion ? 'none' : 'opacity .6s ease, transform .6s ease',
            transformOrigin: 'center',
            padding: '6px 4px',
            borderRadius: '999px',
            border: '1px solid rgba(147,197,253,.35)',
            background: 'linear-gradient(180deg, rgba(37,99,235,.28), rgba(37,99,235,.08))',
            boxShadow: '0 12px 30px rgba(15,23,42,.45)',
            backdropFilter: 'blur(6px)',
            pointerEvents: 'none',
            zIndex: '3'
        });
        section.appendChild(badge);

        const glintOverlay = document.createElement('div');
        Object.assign(glintOverlay.style, {
            position: 'absolute',
            top: '-20%',
            left: '-35%',
            width: '70%',
            height: '140%',
            background: `linear-gradient(115deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.55) 45%, rgba(147,197,253,.0) 75%)`,
            opacity: '0',
            transform: 'translateX(-120%) skewX(-12deg)',
            pointerEvents: 'none',
            zIndex: '1',
            filter: 'blur(8px)'
        });
        section.appendChild(glintOverlay);

        const progressRail = document.createElement('div');
        Object.assign(progressRail.style, {
            position: 'absolute',
            left: '-6px',
            top: '16px',
            width: '3px',
            height: section.offsetHeight > 0 ? `${section.offsetHeight - 32}px` : '220px',
            borderRadius: '999px',
            background: 'rgba(148,163,184,.18)',
            overflow: 'hidden',
            zIndex: '2'
        });
        section.appendChild(progressRail);

        const progressFill = document.createElement('div');
        Object.assign(progressFill.style, {
            width: '100%',
            height: '0%',
            background: `linear-gradient(180deg, ${brandColor}, transparent)`,
            transition: prefersReducedMotion ? 'none' : 'height .35s ease'
        });
        progressRail.appendChild(progressFill);

        return { section, badge, progressRail, progressFill, glintOverlay };
    });

    const triggerSectionGlint = (descriptor) => {
        if (prefersReducedMotion) {
            return;
        }
        const { glintOverlay } = descriptor;
        if (!glintOverlay) {
            return;
        }
        glintOverlay.style.animation = 'none';
        glintOverlay.style.opacity = '1';
        // Force reflow to restart animation
        // eslint-disable-next-line no-void
        void glintOverlay.offsetWidth;
        glintOverlay.style.animation = 'section-glint-sweep 1.6s cubic-bezier(.22,.61,.36,1)';
        window.setTimeout(() => {
            glintOverlay.style.opacity = '0';
        }, 1700);
    };

    const updateSectionBadgeVisibility = (entry) => {
        const descriptor = sectionDescriptors.find((item) => item.section === entry.target);
        if (!descriptor) {
            return;
        }
        if (prefersReducedMotion) {
            descriptor.badge.style.opacity = '0.65';
            descriptor.badge.style.transform = 'rotate(180deg)';
            return;
        }
        if (entry.isIntersecting) {
            descriptor.badge.style.opacity = '1';
            descriptor.badge.style.transform = 'rotate(180deg) translateY(-6px)';
            triggerSectionGlint(descriptor);
        } else {
            descriptor.badge.style.opacity = '0';
            descriptor.badge.style.transform = 'rotate(180deg) translateY(6px)';
        }
    };

    if (!prefersReducedMotion && sectionDescriptors.length > 0) {
        const badgeObserver = new IntersectionObserver((entries) => {
            entries.forEach(updateSectionBadgeVisibility);
        }, { threshold: 0.25 });
        sectionDescriptors.forEach(({ section }) => badgeObserver.observe(section));
        requestAnimationFrame(() => {
            sectionDescriptors.forEach((descriptor) => {
                const rect = descriptor.section.getBoundingClientRect();
                const inViewport = rect.top < (window.innerHeight || document.documentElement.clientHeight) && rect.bottom > 0;
                if (inViewport) {
                    triggerSectionGlint(descriptor);
                }
            });
        });
    }

    updateSectionProgress = () => {
        sectionDescriptors.forEach(({ section, progressFill, progressRail, glintOverlay }) => {
            const rect = section.getBoundingClientRect();
            const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
            const total = rect.height + viewportHeight;
            const progress = total > 0 ? 1 - Math.min(Math.max((rect.bottom - viewportHeight) / total, 0), 1) : 0;
            const clampedProgress = Math.min(Math.max(progress, 0), 1);

            progressFill.style.height = `${clampedProgress * 100}%`;

            if (rect.height > 0) {
                progressRail.style.height = `${Math.max(rect.height - 32, 180)}px`;
            }

            if (!prefersReducedMotion) {
                const depth = 0.45 + clampedProgress * 0.35;
                const accentGlow = 0.18 + clampedProgress * 0.25;
                section.style.boxShadow = `0 18px 44px rgba(2,6,23,${depth.toFixed(2)}), inset 0 0 0 1px rgba(148,163,184,.12)`;
                section.style.background = `linear-gradient(180deg, rgba(15,23,42,${0.78 + clampedProgress * 0.12}), rgba(15,23,42,0.62))`;
                if (glintOverlay && clampedProgress > 0.92) {
                    glintOverlay.style.opacity = '0';
                }
            } else {
                section.style.boxShadow = '';
                section.style.background = '';
            }
        });
    };

    const panels = Array.from(document.querySelectorAll('.panel'));

    updatePanelScrollDynamics = () => {
        if (prefersReducedMotion) {
            return;
        }
        const viewportCenter = window.innerHeight / 2;
        panels.forEach((panel) => {
            const rect = panel.getBoundingClientRect();
            const panelCenter = rect.top + rect.height / 2;
            const distance = (panelCenter - viewportCenter) / viewportCenter;
            const clampedDistance = Math.max(-1, Math.min(1, distance));
            const translateY = clampedDistance * -12;
            setTransformState(panel, 'scroll', `translateY(${translateY}px)`);

            const glowIntensity = 0.35 + (1 - Math.min(Math.abs(clampedDistance), 1)) * 0.35;
            panel.style.boxShadow = `0 14px 40px rgba(2,6,23,${glowIntensity.toFixed(2)})`;
        });
    };

    const setupPanelInteractions = () => {
        if (prefersReducedMotion) {
            return;
        }
        panels.forEach((panel) => {
            panel.style.transition = `${panel.style.transition ? `${panel.style.transition}, ` : ''}transform .35s ease, box-shadow .35s ease`;
            panel.addEventListener('pointermove', (event) => {
                const rect = panel.getBoundingClientRect();
                const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
                const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
                const rotateX = (relativeY * -6).toFixed(2);
                const rotateY = (relativeX * 8).toFixed(2);
                setTransformState(panel, 'hover', `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`);
                panel.style.boxShadow = `0 18px 44px rgba(37,99,235,.28)`;
            });
            panel.addEventListener('pointerleave', () => {
                setTransformState(panel, 'hover', null);
                updatePanelScrollDynamics();
            });
        });
    };

    setupPanelInteractions();
    updateSectionProgress();
    updatePanelScrollDynamics();
    setupHeroMotto();
    // createAmbientAurora(); // Desactivado - filtro azul removido
    enhanceContainers();
});


// Carrusel
let currentSlideIndex = 0;
let carouselInterval;

function showSlide(index) {
    const slides = document.querySelectorAll('.carousel-slide');
    const indicators = document.querySelectorAll('.indicator');
    
    if (!slides.length) return;
    
    if (index >= slides.length) {
        currentSlideIndex = 0;
    } else if (index < 0) {
        currentSlideIndex = slides.length - 1;
    } else {
        currentSlideIndex = index;
    }
    
    slides.forEach((slide, i) => {
        slide.classList.remove('active');
        if (i === currentSlideIndex) {
            slide.classList.add('active');
        }
    });
    
    indicators.forEach((indicator, i) => {
        indicator.classList.remove('active');
        if (i === currentSlideIndex) {
            indicator.classList.add('active');
        }
    });
}

function moveCarousel(direction) {
    showSlide(currentSlideIndex + direction);
    resetCarouselInterval();
}

function goToSlide(index) {
    showSlide(index);
    resetCarouselInterval();
}

function resetCarouselInterval() {
    clearInterval(carouselInterval);
    carouselInterval = setInterval(() => {
        showSlide(currentSlideIndex + 1);
    }, 6000);
}

// Inicializar carrusel
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        showSlide(0);
        carouselInterval = setInterval(() => {
            showSlide(currentSlideIndex + 1);
        }, 6000);
    });
} else {
    showSlide(0);
    carouselInterval = setInterval(() => {
        showSlide(currentSlideIndex + 1);
    }, 6000);
}

// Pausar carrusel cuando el usuario interactúa
document.addEventListener('DOMContentLoaded', () => {
    const carousel = document.querySelector('.carousel');
    if (carousel) {
        carousel.addEventListener('mouseenter', () => {
            clearInterval(carouselInterval);
        });
        
        carousel.addEventListener('mouseleave', () => {
            resetCarouselInterval();
        });
    }
});
