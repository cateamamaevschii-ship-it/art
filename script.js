document.addEventListener('DOMContentLoaded', () => {
    // Slow down the background hero video playback speed
    const heroVideo = document.getElementById('heroVideo');
    if (heroVideo) {
        heroVideo.playbackRate = 0.45; // Stays slowed down for a calm atmosphere
    }

    // --- State Variables ---
    let currentCategory = 'all';
    let currentYear = 'all';
    let activeVisibleItems = [];
    let currentLightboxIndex = -1;

    // --- DOM Elements ---
    const body = document.body;
    const langOptions = document.querySelectorAll('.lang-option');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = {
        home: document.getElementById('home'),
        works: document.getElementById('works'),
        about: document.getElementById('about'),
        contact: document.getElementById('contact')
    };
    
    // Header navigation scroll toggle
    const mainHeader = document.getElementById('mainHeader');
    
    // Filters
    const filterBtns = document.querySelectorAll('.filter-btn');
    const filterYearBtns = document.querySelectorAll('.filter-year-btn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const gridItems = document.querySelectorAll('.grid-item');
    const noResultsMsg = document.querySelector('.no-results-msg');
    
    // Lightbox
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = lightbox.querySelector('.lightbox-img');
    const lightboxTitle = lightbox.querySelector('.lightbox-title');
    const lightboxMeta = lightbox.querySelector('.lightbox-meta');
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    const lightboxPrev = lightbox.querySelector('.lightbox-prev');
    const lightboxNext = lightbox.querySelector('.lightbox-next');

    // Contact Form
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.querySelector('.form-status');

    // --- 1. Language Toggle System ---
    const savedLang = localStorage.getItem('preferredLang') || 'en';
    setLanguage(savedLang);

    langOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            const lang = opt.getAttribute('data-lang');
            setLanguage(lang);
        });
    });

    function setLanguage(lang) {
        langOptions.forEach(opt => {
            if (opt.getAttribute('data-lang') === lang) {
                opt.classList.add('active');
            } else {
                opt.classList.remove('active');
            }
        });

        body.className = 'lang-' + lang;
        localStorage.setItem('preferredLang', lang);
        
        // Update lightbox text if it's currently open
        if (lightbox.classList.contains('active') && currentLightboxIndex !== -1) {
            updateLightboxContent(activeVisibleItems[currentLightboxIndex]);
        }
    }

    // --- 2. Dynamic Section Routing ---
    // Handle link clicks
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSectionId = link.getAttribute('href').substring(1);
            showSection(targetSectionId);
        });
    });

    // Handle home clicks (e.g. from footer logo or HOME link)
    document.querySelectorAll('.footer-home-link').forEach(homeBtn => {
        homeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showSection('home');
        });
    });

    // Support footer links navigation
    document.querySelectorAll('.footer-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            showSection(targetId);
        });
    });

    function showSection(sectionId) {
        // Remove active class from all header links
        navLinks.forEach(l => l.classList.remove('active'));

        // Reset section visibilities with transitions
        if (sectionId === 'home' || sectionId === 'works') {
            // Show Home & Works (Main portfolio page)
            document.getElementById('navWorks').classList.add('active');
            
            fadeTransition(() => {
                sections.home.classList.remove('section-hidden');
                sections.works.classList.remove('section-hidden');
                sections.about.classList.add('section-hidden');
                sections.contact.classList.add('section-hidden');
            });

            // If user clicked works directly, smooth scroll down to grid
            if (sectionId === 'works') {
                setTimeout(() => {
                    sections.works.scrollIntoView({ behavior: 'smooth' });
                }, 300);
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            
        } else if (sectionId === 'about') {
            document.getElementById('navAbout').classList.add('active');
            
            fadeTransition(() => {
                sections.home.classList.add('section-hidden');
                sections.works.classList.add('section-hidden');
                sections.about.classList.remove('section-hidden');
                sections.contact.classList.add('section-hidden');
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
        } else if (sectionId === 'contact') {
            const navContact = document.getElementById('navContact');
            if (navContact) navContact.classList.add('active');
            
            fadeTransition(() => {
                sections.home.classList.add('section-hidden');
                sections.works.classList.add('section-hidden');
                sections.about.classList.add('section-hidden');
                sections.contact.classList.remove('section-hidden');
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // Helper for cross-fade animations between views
    function fadeTransition(callback) {
        // Fade out active section elements
        const activeSections = document.querySelectorAll('section:not(.section-hidden)');
        activeSections.forEach(sec => {
            sec.style.opacity = '0';
            sec.style.transform = 'translateY(15px)';
        });

        // Wait for fade out, change display, then fade in
        setTimeout(() => {
            callback();
            
            const newlyActiveSections = document.querySelectorAll('section:not(.section-hidden)');
            newlyActiveSections.forEach(sec => {
                // Trigger reflow
                sec.offsetHeight; 
                sec.style.opacity = '1';
                sec.style.transform = 'translateY(0)';
            });
        }, 300);
    }

    // --- 3. Scroll Behavior for Header (Auto-hide on scroll down, show on scroll up) ---
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        
        // Hide only when scrolling down past a threshold
        if (currentScrollY <= 50) {
            mainHeader.classList.remove('header-hidden');
        } else if (currentScrollY > lastScrollY) {
            mainHeader.classList.add('header-hidden');
        } else if (currentScrollY < lastScrollY) {
            mainHeader.classList.remove('header-hidden');
        }
        
        lastScrollY = currentScrollY;
    });

    // --- 4. Grid Filtering System ---
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filterVal = btn.getAttribute('data-filter');

            // Toggle category off if clicking the already active one
            if (btn.classList.contains('active')) {
                btn.classList.remove('active');
                currentCategory = 'all';
            } else {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentCategory = filterVal;
            }

            updateClearAllBtn();
            filterGrid();
        });
    });

    filterYearBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const yearVal = btn.getAttribute('data-year');

            // Toggle year off if clicking the already active one
            if (btn.classList.contains('active')) {
                btn.classList.remove('active');
                currentYear = 'all';
            } else {
                filterYearBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentYear = yearVal;
            }

            updateClearAllBtn();
            filterGrid();
        });
    });

    // Clear All click handler
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', () => {
            currentCategory = 'all';
            currentYear = 'all';

            // Reset active classes on filter buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            filterYearBtns.forEach(b => b.classList.remove('active'));

            updateClearAllBtn();
            filterGrid();
        });
    }

    function updateClearAllBtn() {
        if (currentCategory !== 'all' || currentYear !== 'all') {
            clearAllBtn.classList.remove('hidden');
        } else {
            clearAllBtn.classList.add('hidden');
        }
    }

    function filterGrid() {
        let visibleCount = 0;

        gridItems.forEach(item => {
            const itemCategory = item.getAttribute('data-category');
            const itemYear = item.getAttribute('data-year');

            const categoryMatch = (currentCategory === 'all' || itemCategory === currentCategory);
            const yearMatch = (currentYear === 'all' || itemYear === currentYear);

            if (categoryMatch && yearMatch) {
                // Show item with a micro-fade-in
                if (item.classList.contains('filtered-out')) {
                    item.classList.remove('filtered-out');
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 20);
                } else {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                }
                visibleCount++;
            } else {
                // Fade out and hide
                item.style.opacity = '0';
                item.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    if (item.style.opacity === '0') {
                        item.classList.add('filtered-out');
                    }
                }, 400);
            }
        });

        // Toggle no-results message
        if (visibleCount === 0) {
            setTimeout(() => {
                noResultsMsg.classList.remove('hidden');
                noResultsMsg.style.opacity = '1';
            }, 300);
        } else {
            noResultsMsg.classList.add('hidden');
            noResultsMsg.style.opacity = '0';
        }

        // Cache the list of currently visible elements for lightbox navigation
        setTimeout(updateVisibleItemsCache, 420);
    }

    function updateVisibleItemsCache() {
        activeVisibleItems = Array.from(gridItems).filter(item => !item.classList.contains('filtered-out'));
    }

    // Initialize cache
    updateVisibleItemsCache();

    // --- 5. Lightbox Gallery System ---
    gridItems.forEach(item => {
        item.addEventListener('click', () => {
            updateVisibleItemsCache();
            currentLightboxIndex = activeVisibleItems.indexOf(item);
            if (currentLightboxIndex !== -1) {
                openLightbox(item);
            }
        });
    });

    function openLightbox(item) {
        updateLightboxContent(item);
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock background scroll
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = ''; // Unlock background scroll
        currentLightboxIndex = -1;
    }

    function updateLightboxContent(item) {
        const imgSrc = item.querySelector('.image-box img').getAttribute('src');
        const metaText = item.querySelector('.item-meta').textContent;
        
        // Find language appropriate title
        let lang = 'en';
        if (body.classList.contains('lang-ru')) {
            lang = 'ru';
        } else if (body.classList.contains('lang-ro')) {
            lang = 'ro';
        }
        const titleText = item.querySelector(`.item-title.${lang}-text`).textContent;

        // Apply with fade transition inside lightbox
        lightboxImg.style.opacity = '0';
        lightboxImg.style.transform = 'scale(0.97)';
        
        setTimeout(() => {
            lightboxImg.setAttribute('src', imgSrc);
            lightboxImg.setAttribute('alt', titleText);
            lightboxTitle.textContent = titleText;
            lightboxMeta.textContent = metaText;
            
            // Fade image back in
            lightboxImg.style.opacity = '1';
            lightboxImg.style.transform = 'scale(1)';
        }, 150);
    }

    function navigateLightbox(direction) {
        if (activeVisibleItems.length <= 1) return;

        if (direction === 'next') {
            currentLightboxIndex = (currentLightboxIndex + 1) % activeVisibleItems.length;
        } else {
            currentLightboxIndex = (currentLightboxIndex - 1 + activeVisibleItems.length) % activeVisibleItems.length;
        }

        const nextItem = activeVisibleItems[currentLightboxIndex];
        updateLightboxContent(nextItem);
    }

    // Event Listeners for Lightbox
    lightboxClose.addEventListener('click', closeLightbox);
    
    // Close on background click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.classList.contains('lightbox-content-box')) {
            closeLightbox();
        }
    });

    lightboxPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox('prev');
    });

    lightboxNext.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox('next');
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowRight') {
            navigateLightbox('next');
        } else if (e.key === 'ArrowLeft') {
            navigateLightbox('prev');
        }
    });

    // --- 6. Contact Form Submission Mock ---
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Visual feedback of sending
            const btn = contactForm.querySelector('.submit-btn');
            const originalText = btn.innerHTML;
            btn.disabled = true;
            btn.style.opacity = '0.7';
            
            setTimeout(() => {
                // Success action
                formStatus.classList.remove('hidden');
                contactForm.reset();
                btn.disabled = false;
                btn.style.opacity = '1';
                
                // Hide status after 5 seconds
                setTimeout(() => {
                    formStatus.classList.add('hidden');
                }, 5000);
            }, 1000);
        });
    }

    // --- 7. Mobile Hamburger Menu Toggle ---
    const menuToggle = document.getElementById('menuToggle');
    const navLinksContainer = document.getElementById('navLinks');
    
    if (menuToggle && navLinksContainer) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navLinksContainer.classList.toggle('active');
            if (navLinksContainer.classList.contains('active')) {
                menuToggle.textContent = '✕';
                document.body.style.overflow = 'hidden'; // Stop background scrolling
            } else {
                menuToggle.textContent = '☰';
                document.body.style.overflow = '';
            }
        });
        
        // Close menu when clicking on any link
        const links = navLinksContainer.querySelectorAll('.nav-link');
        links.forEach(link => {
            link.addEventListener('click', () => {
                navLinksContainer.classList.remove('active');
                menuToggle.textContent = '☰';
                document.body.style.overflow = '';
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (navLinksContainer.classList.contains('active') && !navLinksContainer.contains(e.target) && e.target !== menuToggle) {
                navLinksContainer.classList.remove('active');
                menuToggle.textContent = '☰';
                document.body.style.overflow = '';
            }
        });
    }
});
