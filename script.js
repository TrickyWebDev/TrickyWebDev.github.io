document.addEventListener('DOMContentLoaded', () => {
    // 1. Lightweight Cursor-Responsive 3D Scene (Three.js - Peach Fuzz & Slate Grav on Dark BG)
    const canvas = document.getElementById('bg-3d-canvas');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen = window.innerWidth < 768;

    if (canvas && window.THREE && !prefersReducedMotion) {
        try {
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
            camera.position.z = 6;

            const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isSmallScreen });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2));

            // Subtle Wireframe Octahedron
            const geo = new THREE.OctahedronGeometry(1.75, 1);
            const mat = new THREE.MeshBasicMaterial({
                color: 0xFEDAB8,
                wireframe: true,
                transparent: true,
                opacity: 0.13
            });
            const polyMesh = new THREE.Mesh(geo, mat);
            polyMesh.position.set(2.2, 0.3, -1);
            scene.add(polyMesh);

            // Subtle Background Particles
            const particleCount = isSmallScreen ? 120 : 260;
            const positions = new Float32Array(particleCount * 3);
            for (let i = 0; i < particleCount * 3; i += 3) {
                positions[i] = (Math.random() - 0.5) * 14;
                positions[i + 1] = (Math.random() - 0.5) * 10;
                positions[i + 2] = (Math.random() - 0.5) * 8;
            }
            const pGeo = new THREE.BufferGeometry();
            pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            const pMat = new THREE.PointsMaterial({
                color: 0xFEDAB8,
                size: 0.028,
                transparent: true,
                opacity: 0.28
            });
            const particles = new THREE.Points(pGeo, pMat);
            scene.add(particles);

            const applyThreeTheme = (theme) => {
                const isLight = theme === 'light';
                const colorHex = isLight ? 0x203C3D : 0xFEDAB8;
                mat.color.setHex(colorHex);
                mat.opacity = isLight ? 0.14 : 0.13;
                pMat.color.setHex(colorHex);
                pMat.opacity = 0.28;
            };

            applyThreeTheme(document.documentElement.getAttribute('data-theme'));
            window.addEventListener('twd-theme-change', (e) => applyThreeTheme(e.detail.theme));

            let mouseX = 0, mouseY = 0;
            window.addEventListener('mousemove', (e) => {
                mouseX = (e.clientX / window.innerWidth) * 2 - 1;
                mouseY = (e.clientY / window.innerHeight) * 2 - 1;
            }, { passive: true });

            window.addEventListener('resize', () => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            });

            function animate3D() {
                requestAnimationFrame(animate3D);

                const targetPosX = 2.2 + mouseX * 0.75;
                const targetPosY = 0.3 - mouseY * 0.65;
                polyMesh.position.x += (targetPosX - polyMesh.position.x) * 0.05;
                polyMesh.position.y += (targetPosY - polyMesh.position.y) * 0.05;

                polyMesh.rotation.x += 0.002 + mouseY * 0.004;
                polyMesh.rotation.y += 0.0035 + mouseX * 0.004;

                particles.rotation.y += 0.0006 + mouseX * 0.0015;
                particles.rotation.x += mouseY * 0.001;

                renderer.render(scene, camera);
            }
            animate3D();
        } catch (err) {
            console.warn('3D fallback active:', err);
        }
    }

    // 2. GSAP Animations & Hero Card Only Tilt
    if (window.gsap && !prefersReducedMotion) {
        gsap.from('.gsap-hero', {
            y: 22,
            opacity: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform'
        });

        if (window.ScrollTrigger) {
            gsap.registerPlugin(ScrollTrigger);
            gsap.utils.toArray('.gsap-reveal').forEach((el) => {
                gsap.from(el, {
                    y: 24,
                    opacity: 0,
                    duration: 0.65,
                    ease: 'power2.out',
                    clearProps: 'transform',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 88%',
                        once: true
                    }
                });
            });
        }
    }

    const heroTiltCard = document.querySelector('.hero-card .tilt-card');
    if (heroTiltCard && !isSmallScreen && !prefersReducedMotion) {
        heroTiltCard.addEventListener('mousemove', (e) => {
            const rect = heroTiltCard.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            heroTiltCard.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
        });
        heroTiltCard.addEventListener('mouseleave', () => {
            heroTiltCard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
        });
    }

    // 3. Active Nav Link Highlight
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach((section) => {
            if (window.scrollY >= section.offsetTop - 160) {
                current = section.getAttribute('id');
            }
        });
        navLinks.forEach((a) => {
            a.classList.remove('active');
            if (a.getAttribute('href') === `#${current}`) {
                a.classList.add('active');
            }
        });
    }, { passive: true });

    // 4. Contact Modal
    const modal = document.getElementById('contact-modal');
    const letsTalkBtn = document.getElementById('lets-talk-btn');
    const closeContact = document.getElementById('close-contact');

    if (letsTalkBtn && modal) {
        letsTalkBtn.addEventListener('click', () => { modal.style.display = 'flex'; });
    }
    if (closeContact && modal) {
        closeContact.addEventListener('click', () => { modal.style.display = 'none'; });
    }
    if (modal) {
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
    }

    // 5. Sidebar & Policy Modals
    const sidebar = document.getElementById('sidebar');
    const menuBtn = document.getElementById('menu-btn');
    const closeSidebar = document.getElementById('close-sidebar');

    if (menuBtn && sidebar) {
        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.add('active');
        });
    }
    if (closeSidebar && sidebar) {
        closeSidebar.addEventListener('click', () => sidebar.classList.remove('active'));
    }
    if (sidebar) {
        document.addEventListener('click', (e) => {
            if (sidebar.classList.contains('active') && !sidebar.contains(e.target) && e.target !== menuBtn) {
                sidebar.classList.remove('active');
            }
        });
    }

    const privacyModal = document.getElementById('privacy-modal');
    const openPrivacy = document.getElementById('open-privacy');
    const closePrivacy = document.getElementById('close-privacy');
    const formOpenPrivacy = document.getElementById('form-open-privacy');

    if (openPrivacy && privacyModal) {
        openPrivacy.addEventListener('click', (e) => {
            e.preventDefault();
            if (sidebar) sidebar.classList.remove('active');
            privacyModal.style.display = 'flex';
        });
    }
    if (formOpenPrivacy && privacyModal) {
        formOpenPrivacy.addEventListener('click', (e) => {
            e.preventDefault();
            privacyModal.style.display = 'flex';
        });
    }
    if (closePrivacy && privacyModal) {
        closePrivacy.addEventListener('click', () => { privacyModal.style.display = 'none'; });
    }
    if (privacyModal) {
        privacyModal.addEventListener('click', (e) => { if (e.target === privacyModal) privacyModal.style.display = 'none'; });
    }

    const termsModal = document.getElementById('terms-modal');
    const openTerms = document.getElementById('open-terms');
    const closeTerms = document.getElementById('close-terms');

    if (openTerms && termsModal) {
        openTerms.addEventListener('click', (e) => {
            e.preventDefault();
            if (sidebar) sidebar.classList.remove('active');
            termsModal.style.display = 'flex';
        });
    }
    if (closeTerms && termsModal) {
        closeTerms.addEventListener('click', () => { termsModal.style.display = 'none'; });
    }
    if (termsModal) {
        termsModal.addEventListener('click', (e) => { if (e.target === termsModal) termsModal.style.display = 'none'; });
    }

    // 6. Phone Number Digits Only & Source Protection
    const phoneInput = document.getElementById('user-phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function () {
            this.value = this.value.replace(/[^0-9]/g, '');
        });
    }

    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
        if (
            e.key === 'F12' ||
            (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) ||
            (e.ctrlKey && e.key.toUpperCase() === 'U')
        ) {
            e.preventDefault();
        }
    });

    console.log('Portfolio Loaded Successfully!');
});
