document.addEventListener('DOMContentLoaded', () => {
    // 1. Subtle Cursor-Responsive Particle Background (Three.js)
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

            const particleCount = isSmallScreen ? 140 : 300;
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
                size: 0.03,
                transparent: true,
                opacity: 0.3
            });
            const particles = new THREE.Points(pGeo, pMat);
            scene.add(particles);

            const applyThreeTheme = (theme) => {
                const isLight = theme === 'light';
                pMat.color.setHex(isLight ? 0x203C3D : 0xFEDAB8);
                pMat.opacity = isLight ? 0.26 : 0.3;
            };

            applyThreeTheme(document.documentElement.getAttribute('data-theme'));
            window.addEventListener('twd-theme-change', (e) => applyThreeTheme(e.detail.theme));

            let mouseX = 0;
            let mouseY = 0;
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
                particles.rotation.y += 0.0007 + mouseX * 0.0025;
                particles.rotation.x += mouseY * 0.0018;
                renderer.render(scene, camera);
            }
            animate3D();
        } catch (err) {
            console.warn('3D fallback active:', err);
        }
    }

    // 2. Smooth Non-Blocking Entrance Animations (GSAP)
    if (window.gsap && !prefersReducedMotion) {
        gsap.from('.services-intro > *', {
            y: 18,
            opacity: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'opacity,transform'
        });

        if (window.ScrollTrigger) {
            gsap.registerPlugin(ScrollTrigger);

            ['#service-plans', '#domain-plans', '#connect-handoff'].forEach((sectionSelector) => {
                const sectionEl = document.querySelector(sectionSelector);
                if (!sectionEl) return;

                const targets = sectionSelector === '#connect-handoff'
                    ? [sectionEl.querySelector('.combo-summary-card')]
                    : gsap.utils.toArray(`${sectionSelector} .plan-card`);

                gsap.from(targets.filter(Boolean), {
                    y: 22,
                    opacity: 0,
                    duration: 0.55,
                    stagger: 0.08,
                    ease: 'power2.out',
                    clearProps: 'opacity,transform',
                    scrollTrigger: {
                        trigger: sectionEl,
                        start: 'top 90%',
                        once: true
                    }
                });
            });
        }
    }

    // 3. Two-Part Plan Selection State & Live Combination Summary
    const WHATSAPP_NUMBER = '919520590645';
    const CONTACT_EMAIL = 'mahadev7448@yopmail.com';
    const INSTAGRAM_HANDLE = '_rajputana_7448_';
    const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

    const selectedPlans = {
        service: null,
        domain: null
    };
    let activeChannel = null;
    let feedbackTimer = null;

    const planCards = Array.from(document.querySelectorAll('.plan-card'));
    const serviceSection = document.getElementById('service-plans');
    const domainSection = document.getElementById('domain-plans');

    const serviceBadge = document.getElementById('service-selection-badge');
    const domainBadge = document.getElementById('domain-selection-badge');
    const stepChipService = document.getElementById('step-chip-service');
    const stepChipDomain = document.getElementById('step-chip-domain');
    const stepChipConnect = document.getElementById('step-chip-connect');

    const comboStatusBadge = document.getElementById('combo-status-badge');
    const clearSelectionBtn = document.getElementById('clear-selection-btn');

    const summaryServiceSlot = document.getElementById('summary-service-slot');
    const summaryServiceName = document.getElementById('summary-service-name');
    const summaryServiceTag = document.getElementById('summary-service-tag');
    const summaryServicePrice = document.getElementById('summary-service-price');
    const jumpServiceBtn = document.getElementById('jump-service-btn');

    const summaryDomainSlot = document.getElementById('summary-domain-slot');
    const summaryDomainName = document.getElementById('summary-domain-name');
    const summaryDomainTag = document.getElementById('summary-domain-tag');
    const summaryDomainPrice = document.getElementById('summary-domain-price');
    const jumpDomainBtn = document.getElementById('jump-domain-btn');

    const channelButtons = Array.from(document.querySelectorAll('.action-channel-btn'));
    const handoffDrawer = document.getElementById('handoff-drawer');
    const closeDrawerBtn = document.getElementById('close-handoff-drawer');
    const channelBadge = document.getElementById('handoff-channel-badge');
    const channelTitle = document.getElementById('handoff-channel-title');
    const flowPanels = Array.from(document.querySelectorAll('.channel-flow-panel'));

    const missingPlanBanner = document.getElementById('missing-plan-banner');
    const missingPlanText = document.getElementById('missing-plan-text');
    const handoffFeedback = document.getElementById('handoff-feedback');

    const clientNameInput = document.getElementById('inquiry-client-name');
    const clientNotesInput = document.getElementById('inquiry-client-notes');

    const waNumberInput = document.getElementById('wa-user-number');
    const waPreviewEl = document.getElementById('wa-message-preview');
    const waLaunchBtn = document.getElementById('wa-launch-btn');

    const emailIdInput = document.getElementById('email-user-id');
    const emailPreviewEl = document.getElementById('email-message-preview');
    const emailLaunchBtn = document.getElementById('email-launch-btn');
    const emailCopyBtn = document.getElementById('email-copy-btn');

    const igIdInput = document.getElementById('ig-user-id');
    const igMessageBox = document.getElementById('ig-message-box');
    const igCopyBtn = document.getElementById('ig-copy-btn');
    const igProfileLink = document.getElementById('ig-profile-link');

    const CHANNEL_META = {
        whatsapp: {
            badge: 'WhatsApp',
            title: 'Send Inquiry via WhatsApp'
        },
        email: {
            badge: 'Email',
            title: 'Send Inquiry via Email'
        },
        instagram: {
            badge: 'Instagram',
            title: 'Send Inquiry via Instagram DM'
        }
    };

    function formatPlanLabel(plan) {
        if (!plan) return 'Not selected yet';
        return `${plan.name} (${plan.tag} · ${plan.price})`;
    }

    function normalizeInstagramHandle(rawValue) {
        const cleaned = rawValue.trim().replace(/^@+/, '');
        return cleaned ? `@${cleaned}` : '';
    }

    function buildInquiryMessage(channel) {
        const serviceText = formatPlanLabel(selectedPlans.service);
        const domainText = formatPlanLabel(selectedPlans.domain);
        const name = clientNameInput ? clientNameInput.value.trim() : '';
        const notes = clientNotesInput ? clientNotesInput.value.trim() : '';

        const waNumber = waNumberInput ? waNumberInput.value.trim() : '';
        const emailId = emailIdInput ? emailIdInput.value.trim() : '';
        const igId = igIdInput ? normalizeInstagramHandle(igIdInput.value) : '';

        const bold = (text) => (channel === 'whatsapp' ? `*${text}*` : text);

        const lines = [
            `Hello ${bold('TrickyWebDev')}!`,
            'I would like to inquire about the following plan combination:',
            '',
            bold('Selected Setup:'),
            `• Service Plan: ${serviceText}`,
            `• Domain Plan: ${domainText}`,
            '',
            bold('Contact Details:')
        ];

        if (channel === 'whatsapp') {
            lines.push(`• WhatsApp Number: ${waNumber || '[Enter your WhatsApp number]'}`);
        } else if (channel === 'email') {
            lines.push(`• Email ID: ${emailId || '[Enter your Email ID]'}`);
        } else if (channel === 'instagram') {
            lines.push(`• Instagram ID: ${igId || '[Enter your Instagram ID]'}`);
        }

        lines.push(`• Name: ${name || '[Enter your name]'}`);
        lines.push(`• Business / Project Name: ${notes || '[Enter business / project name]'}`);

        return lines.join('\n');
    }

    function updateChannelPreviews() {
        if (waPreviewEl) {
            waPreviewEl.textContent = buildInquiryMessage('whatsapp');
        }
        if (emailPreviewEl) {
            const serviceName = selectedPlans.service ? selectedPlans.service.name : 'Service Plan';
            const domainName = selectedPlans.domain ? selectedPlans.domain.name : 'Domain Plan';
            const subject = `Plan Inquiry: ${serviceName} + ${domainName}`;
            emailPreviewEl.textContent = `Subject: ${subject}\n\n${buildInquiryMessage('email')}`;
        }
        if (igMessageBox) {
            igMessageBox.value = buildInquiryMessage('instagram');
        }
    }

    function updateSummarySlot(group, plan) {
        const isService = group === 'service';
        const slotEl = isService ? summaryServiceSlot : summaryDomainSlot;
        const nameEl = isService ? summaryServiceName : summaryDomainName;
        const tagEl = isService ? summaryServiceTag : summaryDomainTag;
        const priceEl = isService ? summaryServicePrice : summaryDomainPrice;
        const jumpEl = isService ? jumpServiceBtn : jumpDomainBtn;
        const badgeEl = isService ? serviceBadge : domainBadge;
        const chipEl = isService ? stepChipService : stepChipDomain;

        if (plan) {
            slotEl?.classList.add('is-filled');
            if (nameEl) {
                nameEl.textContent = plan.name;
                nameEl.classList.remove('combo-placeholder');
            }
            if (tagEl) {
                tagEl.textContent = plan.tag;
                tagEl.hidden = false;
            }
            if (priceEl) {
                priceEl.textContent = plan.price;
                priceEl.hidden = false;
            }
            if (jumpEl) {
                jumpEl.innerHTML = 'Change <i class="fa-solid fa-arrow-up"></i>';
            }
            if (badgeEl) {
                badgeEl.textContent = `Selected: ${plan.name}`;
                badgeEl.classList.add('has-selection');
            }
            chipEl?.classList.add('is-complete');
        } else {
            slotEl?.classList.remove('is-filled');
            if (nameEl) {
                nameEl.textContent = 'Not selected yet';
                nameEl.classList.add('combo-placeholder');
            }
            if (tagEl) tagEl.hidden = true;
            if (priceEl) priceEl.hidden = true;
            if (jumpEl) {
                jumpEl.innerHTML = 'Choose <i class="fa-solid fa-arrow-up"></i>';
            }
            if (badgeEl) {
                badgeEl.textContent = 'Select 1 Plan';
                badgeEl.classList.remove('has-selection');
            }
            chipEl?.classList.remove('is-complete');
        }
    }

    function syncMissingPlanBanner() {
        if (!missingPlanBanner || !missingPlanText) return;

        const missingService = !selectedPlans.service;
        const missingDomain = !selectedPlans.domain;

        if (!missingService && !missingDomain) {
            missingPlanBanner.hidden = true;
            return;
        }

        if (missingService && missingDomain) {
            missingPlanText.textContent = 'Please select both a Service Plan and a Domain Plan above before sending.';
        } else if (missingService) {
            missingPlanText.textContent = 'Please select a Service Plan above before sending.';
        } else {
            missingPlanText.textContent = 'Please select a Domain Plan above before sending.';
        }

        missingPlanBanner.hidden = !(handoffDrawer && handoffDrawer.classList.contains('is-open'));
    }

    function updateSelectionUI() {
        updateSummarySlot('service', selectedPlans.service);
        updateSummarySlot('domain', selectedPlans.domain);

        const count = Number(Boolean(selectedPlans.service)) + Number(Boolean(selectedPlans.domain));
        if (comboStatusBadge) {
            if (count === 2) {
                comboStatusBadge.textContent = '2 / 2 Ready';
                comboStatusBadge.classList.add('is-ready');
            } else {
                comboStatusBadge.textContent = `${count} / 2 Selected`;
                comboStatusBadge.classList.remove('is-ready');
            }
        }

        if (stepChipConnect) {
            stepChipConnect.classList.toggle('is-complete', count === 2);
        }

        if (clearSelectionBtn) {
            clearSelectionBtn.hidden = count === 0;
        }

        syncMissingPlanBanner();
        updateChannelPreviews();
    }

    function selectPlanCard(card) {
        const group = card.dataset.group;
        if (!group || !(group in selectedPlans)) return;

        const siblings = planCards.filter((item) => item.dataset.group === group);
        siblings.forEach((item) => {
            const isTarget = item === card;
            item.classList.toggle('is-selected', isTarget);
            item.setAttribute('aria-checked', String(isTarget));
        });

        selectedPlans[group] = {
            category: card.dataset.category || '',
            name: card.dataset.planName || '',
            tag: card.dataset.planTag || '',
            price: card.dataset.planPrice || ''
        };

        hideFeedback();
        updateSelectionUI();
    }

    planCards.forEach((card) => {
        card.addEventListener('click', () => selectPlanCard(card));

        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectPlanCard(card);
                return;
            }

            if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                const group = card.dataset.group;
                const siblings = planCards.filter((item) => item.dataset.group === group);
                const idx = siblings.indexOf(card);
                if (idx === -1) return;
                e.preventDefault();
                const delta = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
                const next = siblings[(idx + delta + siblings.length) % siblings.length];
                next.focus();
                selectPlanCard(next);
            }
        });
    });

    if (clearSelectionBtn) {
        clearSelectionBtn.addEventListener('click', () => {
            selectedPlans.service = null;
            selectedPlans.domain = null;
            document.querySelectorAll('.plan-card').forEach((card) => {
                card.classList.remove('is-selected');
                card.setAttribute('aria-checked', 'false');
                if (document.activeElement === card) {
                    card.blur();
                }
            });
            hideFeedback();
            updateSelectionUI();
        });
    }

    // 4. Dynamic Channel Switching & Smooth Drawer Reveal
    function showFeedback(message, isError = false) {
        if (!handoffFeedback) return;
        clearTimeout(feedbackTimer);
        handoffFeedback.textContent = message;
        handoffFeedback.classList.toggle('is-error', isError);
        handoffFeedback.hidden = false;

        if (!isError) {
            feedbackTimer = setTimeout(() => {
                handoffFeedback.hidden = true;
            }, 4500);
        }
    }

    function hideFeedback() {
        if (!handoffFeedback) return;
        clearTimeout(feedbackTimer);
        handoffFeedback.hidden = true;
        handoffFeedback.classList.remove('is-error');
    }

    function focusChannelInput(channel) {
        const inputMap = {
            whatsapp: waNumberInput,
            email: emailIdInput,
            instagram: igIdInput
        };
        const targetInput = inputMap[channel];
        if (!targetInput) return;
        setTimeout(() => {
            try {
                targetInput.focus({ preventScroll: true });
            } catch (err) {
                targetInput.focus();
            }
        }, 120);
    }

    function closeHandoffDrawer() {
        activeChannel = null;
        if (handoffDrawer) {
            handoffDrawer.classList.remove('is-open');
            handoffDrawer.setAttribute('aria-hidden', 'true');
        }
        channelButtons.forEach((btn) => {
            btn.classList.remove('is-active');
            btn.setAttribute('aria-expanded', 'false');
        });
        flowPanels.forEach((panel) => {
            panel.hidden = true;
        });
        hideFeedback();
    }

    function openChannelFlow(channel) {
        if (activeChannel === channel && handoffDrawer?.classList.contains('is-open')) {
            closeHandoffDrawer();
            return;
        }

        activeChannel = channel;
        hideFeedback();

        const meta = CHANNEL_META[channel];
        if (meta && channelBadge && channelTitle) {
            channelBadge.textContent = meta.badge;
            channelTitle.textContent = meta.title;
        }

        channelButtons.forEach((btn) => {
            const isMatch = btn.dataset.channel === channel;
            btn.classList.toggle('is-active', isMatch);
            btn.setAttribute('aria-expanded', String(isMatch));
        });

        flowPanels.forEach((panel) => {
            panel.hidden = panel.dataset.panel !== channel;
        });

        if (handoffDrawer) {
            handoffDrawer.classList.add('is-open');
            handoffDrawer.setAttribute('aria-hidden', 'false');
        }

        syncMissingPlanBanner();
        updateChannelPreviews();
        focusChannelInput(channel);
    }

    channelButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const channel = btn.dataset.channel;
            if (channel) openChannelFlow(channel);
        });
    });

    if (closeDrawerBtn) {
        closeDrawerBtn.addEventListener('click', closeHandoffDrawer);
    }

    // Live preview updates as the user types
    [clientNameInput, clientNotesInput, waNumberInput, emailIdInput, igIdInput].forEach((input) => {
        if (!input) return;
        input.addEventListener('input', () => {
            hideFeedback();
            updateChannelPreviews();
        });
    });

    if (waNumberInput) {
        waNumberInput.addEventListener('input', function () {
            this.value = this.value.replace(/[^0-9+\-\s]/g, '');
            updateChannelPreviews();
        });
    }

    // 5. Validation, Clipboard Helper & Channel Launch Handlers
    function pulseSection(sectionEl) {
        if (!sectionEl) return;
        sectionEl.classList.remove('needs-attention');
        void sectionEl.offsetWidth;
        sectionEl.classList.add('needs-attention');
        sectionEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
        setTimeout(() => sectionEl.classList.remove('needs-attention'), 900);
    }

    function ensureBothPlansSelected() {
        if (!selectedPlans.service && !selectedPlans.domain) {
            showFeedback('Please select one Service Plan and one Domain Plan first.', true);
            pulseSection(serviceSection);
            return false;
        }
        if (!selectedPlans.service) {
            showFeedback('Please select a Service Plan in Step 01 first.', true);
            pulseSection(serviceSection);
            return false;
        }
        if (!selectedPlans.domain) {
            showFeedback('Please select a Domain Plan in Step 02 first.', true);
            pulseSection(domainSection);
            return false;
        }
        return true;
    }

    async function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (err) {
                // Fall back to execCommand below.
            }
        }
        try {
            const temp = document.createElement('textarea');
            temp.value = text;
            temp.setAttribute('readonly', '');
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(temp);
            return ok;
        } catch (err) {
            return false;
        }
    }

    function validateRequiredInquiryFields() {
        const nameVal = clientNameInput ? clientNameInput.value.trim() : '';
        if (!nameVal) {
            showFeedback('Please enter your name.', true);
            clientNameInput?.focus();
            return false;
        }

        const projectNameVal = clientNotesInput ? clientNotesInput.value.trim() : '';
        if (!projectNameVal) {
            showFeedback('Please enter your Business / Project Name.', true);
            clientNotesInput?.focus();
            return false;
        }

        return true;
    }

    // WhatsApp Handoff
    if (waLaunchBtn) {
        waLaunchBtn.addEventListener('click', () => {
            if (!ensureBothPlansSelected()) return;
            if (!validateRequiredInquiryFields()) return;

            const rawNumber = waNumberInput ? waNumberInput.value.trim() : '';
            const digitsOnly = rawNumber.replace(/\D/g, '');
            if (digitsOnly.length < 10 || digitsOnly.length > 15) {
                showFeedback('Please enter a valid WhatsApp number (at least 10 digits).', true);
                waNumberInput?.focus();
                return;
            }

            const message = buildInquiryMessage('whatsapp');
            const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
            let popup = null;
            try {
                popup = window.open(waUrl, '_blank');
                if (popup) {
                    popup.opener = null;
                }
            } catch (err) {
                popup = null;
            }
            if (!popup) {
                window.location.href = waUrl;
            }
            showFeedback('Opening pre-filled WhatsApp chat...');
        });
    }

    // Email Handoff + Copy Summary
    function validateEmailInput() {
        const emailVal = emailIdInput ? emailIdInput.value.trim() : '';
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailVal)) {
            showFeedback('Please enter a valid Email ID.', true);
            emailIdInput?.focus();
            return null;
        }
        return emailVal;
    }

    if (emailLaunchBtn) {
        emailLaunchBtn.addEventListener('click', () => {
            if (!ensureBothPlansSelected()) return;
            if (!validateRequiredInquiryFields()) return;
            if (!validateEmailInput()) return;

            const subject = `Plan Inquiry: ${selectedPlans.service.name} + ${selectedPlans.domain.name}`;
            const body = buildInquiryMessage('email');
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

            let gmailWindow = null;
            try {
                gmailWindow = window.open(gmailUrl, '_blank');
                if (gmailWindow) {
                    gmailWindow.opener = null;
                }
            } catch (err) {
                gmailWindow = null;
            }

            if (!gmailWindow) {
                setTimeout(() => {
                    if (document.hasFocus()) {
                        const tempLink = document.createElement('a');
                        tempLink.href = mailtoUrl;
                        tempLink.style.display = 'none';
                        document.body.appendChild(tempLink);
                        tempLink.click();
                        document.body.removeChild(tempLink);
                    }
                }, 180);
            }

            showFeedback('Opening pre-filled email draft...');
        });
    }

    if (emailCopyBtn) {
        emailCopyBtn.addEventListener('click', async () => {
            if (!ensureBothPlansSelected()) return;
            if (!validateRequiredInquiryFields()) return;
            if (!validateEmailInput()) return;

            const subject = `Plan Inquiry: ${selectedPlans.service.name} + ${selectedPlans.domain.name}`;
            const summaryText = `Subject: ${subject}\n\n${buildInquiryMessage('email')}`;
            const copied = await copyToClipboard(summaryText);

            if (copied) {
                const originalHtml = emailCopyBtn.innerHTML;
                emailCopyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                showFeedback('Email summary copied to clipboard!');
                setTimeout(() => {
                    emailCopyBtn.innerHTML = originalHtml;
                }, 2000);
            } else {
                showFeedback('Could not copy automatically. Please copy from the preview above.', true);
            }
        });
    }

    // Instagram DM Handoff
    if (igCopyBtn) {
        igCopyBtn.addEventListener('click', async () => {
            if (!ensureBothPlansSelected()) return;
            if (!validateRequiredInquiryFields()) return;

            const igHandle = igIdInput ? normalizeInstagramHandle(igIdInput.value) : '';
            if (!igHandle) {
                showFeedback('Please enter your Instagram ID first.', true);
                igIdInput?.focus();
                return;
            }

            const message = buildInquiryMessage('instagram');
            const copied = await copyToClipboard(message);
            if (copied) {
                const originalHtml = igCopyBtn.innerHTML;
                igCopyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                showFeedback('Message copied! Now tap "Open Instagram Profile" and paste it in DM.');
                setTimeout(() => {
                    igCopyBtn.innerHTML = originalHtml;
                }, 2200);
            } else {
                showFeedback('Could not copy automatically. Select and copy the message box above.', true);
            }
        });
    }

    if (igProfileLink) {
        igProfileLink.addEventListener('click', (e) => {
            if (!validateRequiredInquiryFields()) {
                e.preventDefault();
            }
        });
    }

    // Initialize state on load
    updateSelectionUI();
});
