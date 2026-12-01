/**
 * BMW France Homepage Clone - Vanilla JavaScript
 * Modules:
 *  1. Header scroll detection (transparent to solid white)
 *  2. Desktop Mega Menus & AI Assistant flyout (hover, keyboard, focus trap, Esc, outside click)
 *  3. Mobile Navigation Drawer with Accordion groups
 *  4. Hero Video Play / Pause Toggle
 *  5. IntersectionObserver Fade-in Reveals
 *  6. Mobile Footer Accordions (< 768px)
 *  7. Floating Sticky Chat Widget & Popover
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // =========================================================================
  // 0. Configuration & Asset Registry
  // =========================================================================
  const CONFIG = {
    scrollThreshold: 80,
    mobileBreakpoint: 768,
    assets: {
      heroVideo: './assets/hero.mp4',
      heroPoster: './assets/hero.jpg',
      ix5: './assets/ix5.jpg',
      x1: './assets/x1.jpg',
      ix4: './assets/ix4.jpg',
      accessories: './assets/accessories.jpg',
      logo: './assets/bmw-logo.png',
      aiBadge: './assets/ai-badge.png'
    }
  };

  // =========================================================================
  // 1. Header Scroll State
  // =========================================================================
  const header = document.querySelector('.header');

  const updateHeaderScroll = () => {
    if (!header) return;
    if (window.scrollY > CONFIG.scrollThreshold) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  };

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  // =========================================================================
  // 2. Desktop Mega Menus & Flyouts
  // =========================================================================
  const navItemsWithMenu = document.querySelectorAll('.nav__item--has-menu');

  const closeAllMenus = () => {
    navItemsWithMenu.forEach(item => {
      item.classList.remove('nav__item--active');
      const btn = item.querySelector('.nav__btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      const menu = item.querySelector('.mega-menu, .ai-flyout');
      if (menu) {
        menu.classList.remove('mega-menu--open', 'ai-flyout--open');
      }
    });
  };

  navItemsWithMenu.forEach(item => {
    const btn = item.querySelector('.nav__btn');
    const menu = item.querySelector('.mega-menu, .ai-flyout');

    if (btn && menu) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = item.classList.contains('nav__item--active');
        closeAllMenus();
        if (!isOpen) {
          item.classList.add('nav__item--active');
          btn.setAttribute('aria-expanded', 'true');
          if (menu.classList.contains('mega-menu')) menu.classList.add('mega-menu--open');
          if (menu.classList.contains('ai-flyout')) menu.classList.add('ai-flyout--open');
        }
      });
    }
  });

  // Close menus on outside click or Esc
  document.addEventListener('click', (e) => {
    if (!header?.contains(e.target)) {
      closeAllMenus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMenus();
      closeMobileNav();
      closeChatPopover();
    }
  });

  // =========================================================================
  // 3. Mobile Navigation Drawer & Accordions
  // =========================================================================
  const hamburgerBtn = document.querySelector('.header__hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  const mobileCloseBtn = document.querySelector('.mobile-nav__close');
  const mobileBackdrop = document.querySelector('.mobile-nav-backdrop');

  const openMobileNav = () => {
    if (!mobileNav) return;
    mobileNav.classList.add('mobile-nav--open');
    if (mobileBackdrop) mobileBackdrop.classList.add('mobile-nav-backdrop--visible');
    hamburgerBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeMobileNav = () => {
    if (!mobileNav) return;
    mobileNav.classList.remove('mobile-nav--open');
    if (mobileBackdrop) mobileBackdrop.classList.remove('mobile-nav-backdrop--visible');
    hamburgerBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburgerBtn?.addEventListener('click', openMobileNav);
  mobileCloseBtn?.addEventListener('click', closeMobileNav);
  mobileBackdrop?.addEventListener('click', closeMobileNav);

  // Mobile drawer accordion toggles
  const mobileAccordions = document.querySelectorAll('.mobile-nav__accordion');
  mobileAccordions.forEach(acc => {
    const btn = acc.querySelector('.mobile-nav__accordion-btn');
    if (btn) {
      btn.addEventListener('click', () => {
        const isOpen = acc.classList.toggle('mobile-nav__accordion--open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }
  });

  // =========================================================================
  // 4. Hero Video Play / Pause Toggle & Autoplay Resilience
  // =========================================================================
  const heroVideo = document.querySelector('.hero__video');
  const heroPlayBtn = document.querySelector('.hero__play-btn');
  const allBackgroundVideos = document.querySelectorAll('.hero__video, .model-banner__video');

  allBackgroundVideos.forEach(v => {
    v.muted = true;
    const playPromise = v.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Fallback: wait for first interaction
        document.addEventListener('click', () => {
          v.play().catch(() => {});
        }, { once: true });
      });
    }
  });

  if (heroPlayBtn && heroVideo) {
    const playIconSVG = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <polygon points="5 3 19 12 5 21 5 3"></polygon>
      </svg>
    `;
    const pauseIconSVG = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="6" y="4" width="4" height="16"></rect>
        <rect x="14" y="4" width="4" height="16"></rect>
      </svg>
    `;

    heroPlayBtn.addEventListener('click', () => {
      if (heroVideo.paused) {
        heroVideo.play().then(() => {
          heroPlayBtn.innerHTML = pauseIconSVG;
          heroPlayBtn.setAttribute('aria-label', 'Pause video');
        }).catch(() => {
          // Autoplay policy fallback
        });
      } else {
        heroVideo.pause();
        heroPlayBtn.innerHTML = playIconSVG;
        heroPlayBtn.setAttribute('aria-label', 'Play video');
      }
    });
  }

  // =========================================================================
  // 5. GSAP + ScrollTrigger Choreography (with Reduced-Motion & Fallback)
  // =========================================================================
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  if (hasGSAP && !motionQuery.matches) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // 5a. Precision Scroll Progress Hairline
    const scrollProgress = document.querySelector('.scroll-progress');
    if (scrollProgress) {
      gsap.to(scrollProgress, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.15
        }
      });
    }

    // 5b. Hero Load Choreography & Scroll Parallax
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      const heroMedia = heroSection.querySelector('.hero__video');
      const heroTargets = heroSection.querySelectorAll('.hero__title, .hero__subtitle, .hero__text-block .btn-group, .hero__right-controls');

      if (heroMedia) {
        heroTl.fromTo(heroMedia, { scale: 1.06 }, { scale: 1, duration: 1.4, ease: 'power2.out', clearProps: 'transform' }, 0);
      }
      if (heroTargets.length) {
        heroTl.from(heroTargets, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          clearProps: 'transform,opacity'
        }, 0.12);
      }

      if (heroMedia) {
        gsap.to(heroMedia, {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      }

      const heroContent = heroSection.querySelector('.hero__content');
      if (heroContent) {
        gsap.to(heroContent, {
          y: -32,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      }
    }

    // 5c. "Find your BMW" Gateway Hub
    const findBmwSection = document.querySelector('.find-bmw');
    if (findBmwSection) {
      const findHeader = findBmwSection.querySelectorAll('.section-eyebrow, .find-bmw__heading, .section-subheading');
      const findCards = findBmwSection.querySelectorAll('.find-bmw__item');

      if (findHeader.length) {
        gsap.from(findHeader, {
          y: 22,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: findBmwSection, start: 'top 84%', once: true }
        });
      }
      if (findCards.length) {
        gsap.from(findCards, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.find-bmw__grid', start: 'top 84%', once: true }
        });
      }
    }

    // 5d. Featured Models Showcase
    const modelsShowcase = document.querySelector('.models-showcase');
    if (modelsShowcase) {
      const showcaseHeader = modelsShowcase.querySelectorAll('.section-eyebrow, .models-showcase__heading, .section-subheading, .category-tabs');
      const showcaseCards = modelsShowcase.querySelectorAll('.model-card');

      if (showcaseHeader.length) {
        gsap.from(showcaseHeader, {
          y: 22,
          opacity: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: modelsShowcase, start: 'top 84%', once: true }
        });
      }
      if (showcaseCards.length) {
        gsap.from(showcaseCards, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.models-grid', start: 'top 84%', once: true }
        });
      }
    }

    // 5e. Dark Spotlight Bands (BMW iX5 & BMW iX4)
    document.querySelectorAll('.model-banner').forEach(banner => {
      const media = banner.querySelector('.model-banner__video, .model-banner__bg');
      const textItems = banner.querySelectorAll('.section-eyebrow, .model-banner__title, .model-banner__lease-info, .model-banner__subtitle, .spec-cell, .btn-group, .model-banner__ai-badge, .energy-label');

      const tl = gsap.timeline({
        scrollTrigger: { trigger: banner, start: 'top 82%', once: true }
      });

      if (media) {
        tl.fromTo(media, { scale: 1.06 }, { scale: 1, duration: 1.1, ease: 'power2.out', clearProps: 'transform' }, 0);
      }
      if (textItems.length) {
        tl.from(textItems, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }, 0.1);
      }
    });

    // 5f. Light Editorial Split (BMW X1 M Sport)
    const spotlightLight = document.querySelector('.model-spotlight-light');
    if (spotlightLight) {
      const media = spotlightLight.querySelector('.model-spotlight-light__media');
      const contentItems = spotlightLight.querySelectorAll('.section-eyebrow, .model-spotlight-light__title, .model-spotlight-light__price, .model-spotlight-light__desc, .btn-group');

      const tl = gsap.timeline({
        scrollTrigger: { trigger: spotlightLight, start: 'top 82%', once: true }
      });

      if (media) {
        tl.from(media, { x: -30, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' }, 0);
      }
      if (contentItems.length) {
        tl.from(contentItems, {
          x: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }, 0.12);
      }
    }

    // 5g. Genuine BMW Accessories
    const accessoriesSection = document.querySelector('.accessories');
    if (accessoriesSection) {
      const accMedia = accessoriesSection.querySelector('.accessories__media');
      const accContent = accessoriesSection.querySelectorAll('.section-eyebrow, .accessories__heading, .accessories__text, .accessories__link');

      const tl = gsap.timeline({
        scrollTrigger: { trigger: accessoriesSection, start: 'top 82%', once: true }
      });

      if (accMedia) {
        tl.from(accMedia, { x: -24, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' }, 0);
      }
      if (accContent.length) {
        tl.from(accContent, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }, 0.12);
      }
    }

    // 5h. Legal Notice, AI Bar & Footer
    const legalAndAi = document.querySelectorAll('.legal-notice, .ai-bar');
    legalAndAi.forEach(el => {
      gsap.from(el, {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    const footer = document.querySelector('.footer');
    if (footer) {
      const footerCols = footer.querySelectorAll('.footer__col, .footer__social, .footer__bottom');
      if (footerCols.length) {
        gsap.from(footerCols, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: footer, start: 'top 88%', once: true }
        });
      }
    }
  } else {
    document.querySelectorAll('.model-banner, .accessories').forEach(el => {
      el.classList.add('model-banner--visible', 'accessories--visible');
    });
  }

  // =========================================================================
  // 6. Mobile Footer Accordions (< 768px)
  // =========================================================================
  const footerGroups = document.querySelectorAll('.footer__group');

  footerGroups.forEach(group => {
    const heading = group.querySelector('.footer__heading');
    if (heading) {
      heading.setAttribute('role', 'button');
      heading.setAttribute('tabindex', '0');
      heading.setAttribute('aria-expanded', 'false');

      const toggleAccordion = () => {
        if (window.innerWidth <= CONFIG.mobileBreakpoint) {
          const isOpen = group.classList.toggle('footer__group--open');
          heading.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        }
      };

      heading.addEventListener('click', toggleAccordion);
      heading.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleAccordion();
        }
      });
    }
  });

  // =========================================================================
  // 7. Floating Chat Button & Popover
  // =========================================================================
  const chatBtn = document.querySelector('.chat-widget__btn');
  const chatPopover = document.querySelector('.chat-popover');
  const chatCloseBtn = document.querySelector('.chat-popover__close');

  const openChatPopover = () => {
    if (!chatPopover) return;
    chatPopover.classList.remove('chat-popover--closing');
    chatPopover.classList.add('chat-popover--open');
    chatBtn?.setAttribute('aria-expanded', 'true');
    if (hasGSAP && !motionQuery.matches) {
      const options = chatPopover.querySelectorAll('.chat-popover__option');
      window.gsap.fromTo(options,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.32, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
    const firstOption = chatPopover.querySelector('.chat-popover__option');
    firstOption?.focus();
  };

  const closeChatPopover = () => {
    if (!chatPopover || !chatPopover.classList.contains('chat-popover--open')) return;
    chatPopover.classList.add('chat-popover--closing');
    chatPopover.classList.remove('chat-popover--open');
    chatBtn?.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      chatPopover.classList.remove('chat-popover--closing');
    }, 300);
  };

  chatBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (chatPopover?.classList.contains('chat-popover--open')) {
      closeChatPopover();
    } else {
      openChatPopover();
    }
  });

  chatCloseBtn?.addEventListener('click', closeChatPopover);

  // =========================================================================
  // 8. Category Filter Tabs (Models Showcase)
  // =========================================================================
  const categoryTabs = document.querySelectorAll('.category-tab');
  const modelCards = document.querySelectorAll('.model-card');

  categoryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      categoryTabs.forEach(t => {
        t.classList.remove('category-tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('category-tab--active');
      tab.setAttribute('aria-selected', 'true');

      const selectedCategory = tab.getAttribute('data-category');
      const visibleCards = [];

      modelCards.forEach(card => {
        const cardCategories = (card.getAttribute('data-category') || '').split(' ');
        if (!selectedCategory || selectedCategory === 'all' || cardCategories.includes(selectedCategory)) {
          card.style.display = 'flex';
          visibleCards.push(card);
        } else {
          card.style.display = 'none';
        }
      });

      if (hasGSAP && !motionQuery.matches && visibleCards.length) {
        window.gsap.fromTo(visibleCards,
          { opacity: 0, y: 18, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        );
        window.ScrollTrigger.refresh();
      } else {
        visibleCards.forEach(card => {
          card.style.animation = 'fade-in 0.3s ease-out forwards';
        });
      }
    });
  });

  // =========================================================================
  // 9. Video Modal Player
  // =========================================================================
  const videoModal = document.getElementById('video-modal');
  const videoModalPlayer = videoModal ? videoModal.querySelector('.video-modal__player') : null;
  const videoModalClose = videoModal ? videoModal.querySelector('.video-modal__close') : null;
  const videoModalBackdrop = videoModal ? videoModal.querySelector('.video-modal__backdrop') : null;
  const videoTriggers = document.querySelectorAll('[data-video-src]');

  let previousActiveElement = null;

  const openVideoModal = (src, title) => {
    if (!videoModal || !videoModalPlayer) return;
    previousActiveElement = document.activeElement;
    videoModalPlayer.src = src;
    videoModal.classList.add('video-modal--open');
    document.body.style.overflow = 'hidden';

    if (hasGSAP && !motionQuery.matches) {
      const modalBox = videoModal.querySelector('.video-modal__content');
      if (modalBox) {
        window.gsap.fromTo(modalBox,
          { scale: 0.94, y: 16, opacity: 0 },
          { scale: 1, y: 0, opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
    }

    // Pause hero background video to save resources
    if (heroVideo && !heroVideo.paused) {
      heroVideo.pause();
    }

    videoModalPlayer.play().catch(() => {});
    videoModalClose?.focus();
  };

  const closeVideoModal = () => {
    if (!videoModal || !videoModalPlayer || !videoModal.classList.contains('video-modal--open')) return;
    videoModalPlayer.pause();
    videoModalPlayer.src = '';
    videoModal.classList.remove('video-modal--open');
    document.body.style.overflow = '';

    // Resume hero background video if play button was active
    if (heroVideo && heroVideo.paused && heroPlayBtn?.getAttribute('aria-label') === 'Pause video') {
      heroVideo.play().catch(() => {});
    }

    if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
      previousActiveElement.focus();
    }
  };

  videoTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      const src = trigger.getAttribute('data-video-src');
      if (src) {
        e.preventDefault();
        const title = trigger.getAttribute('data-video-title') || 'BMW Video';
        openVideoModal(src, title);
      }
    });
  });

  videoModalClose?.addEventListener('click', closeVideoModal);
  videoModalBackdrop?.addEventListener('click', closeVideoModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVideoModal();
    }
  });

});
