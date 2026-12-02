/**
 * Extra movement for the sign-in pages (admin sign-in, employee sign-in, register, forgot and reset password):
 *   - small electronics icons float up behind the content and drift a little with the mouse
 *   - the headline on the blue panel appears word by word
 *   - the admin card has a pulsing logo and tilts slightly towards the mouse
 *   - buttons ripple where you click
 *   - celebrate(card): a success burst before the page changes
 * People whose device asks for reduced motion get none of the movement.
 */
(function () {
    "use strict";

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const smallScreen = window.innerWidth < 700;

    const ICONS = [
        "bi-box-seam", "bi-cart3", "bi-receipt", "bi-upc-scan", "bi-phone", "bi-laptop",
        "bi-headphones", "bi-graph-up-arrow", "bi-tag", "bi-lightning-charge", "bi-battery-charging", "bi-plug"
    ];
    const COLOURS = ["#4f46e5", "#7c3aed", "#06b6d4", "#22c55e", "#f59e0b", "#ef4444"];


    /* ---------- Success: a short burst of confetti from the button, then the page moves on ---------- */

    function burst(card) {
        const button = card.querySelector(".al-submit, .auth-submit");
        const cardBox = card.getBoundingClientRect();
        const box = button ? button.getBoundingClientRect() : cardBox;
        const x = box.left - cardBox.left + box.width / 2;
        const y = box.top - cardBox.top + box.height / 2;

        for (let i = 0; i < 30; i += 1) {
            const piece = document.createElement("span");
            const angle = Math.random() * Math.PI * 2;
            const distance = 70 + Math.random() * 130;

            piece.className = "fx-confetti";
            piece.style.setProperty("--x", `${x}px`);
            piece.style.setProperty("--y", `${y}px`);
            piece.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
            piece.style.setProperty("--dy", `${Math.sin(angle) * distance - 50}px`);
            piece.style.setProperty("--rot", `${(Math.random() - 0.5) * 900}deg`);
            piece.style.setProperty("--c", COLOURS[i % COLOURS.length]);
            piece.style.setProperty("--d", `${Math.random() * 0.08}s`);
            piece.addEventListener("animationend", () => piece.remove());
            card.appendChild(piece);
        }
    }

    /** Call this after a successful sign-in. Returns a promise that resolves when it is time to leave the page. */
    window.celebrate = function (card) {
        if (!card) return Promise.resolve();

        const label = document.getElementById("loginLabel");
        const spinner = document.getElementById("loginSpinner");

        card.classList.add("is-done");
        if (label) label.textContent = "Success!";
        if (spinner) spinner.hidden = true;

        if (reduce) return Promise.resolve();

        burst(card);
        return new Promise(resolve => setTimeout(resolve, 700));
    };

    if (reduce) return;


    /* ---------- Floating icons behind the content ---------- */

    function addFloatingIcons(host, count) {
        const layer = document.createElement("div");
        const inner = document.createElement("div");

        layer.className = "fx-layer";
        layer.setAttribute("aria-hidden", "true");
        inner.className = "fx-inner";
        layer.appendChild(inner);

        for (let i = 0; i < count; i += 1) {
            const icon = document.createElement("i");
            const duration = 16 + Math.random() * 16;

            icon.className = `bi ${ICONS[i % ICONS.length]} fx-icon`;
            icon.style.setProperty("--left", `${4 + Math.random() * 92}%`);
            icon.style.setProperty("--size", `${20 + Math.random() * 26}px`);
            icon.style.setProperty("--dur", `${duration}s`);
            icon.style.setProperty("--delay", `${-Math.random() * duration}s`);   // already mid-flight when the page opens
            icon.style.setProperty("--drift", `${(Math.random() - 0.5) * 160}px`);
            icon.style.setProperty("--spin", `${(Math.random() - 0.5) * 90}deg`);
            inner.appendChild(icon);
        }

        host.prepend(layer);
        return inner;
    }

    const layers = [];
    const adminHost = document.querySelector(".al-wrap");
    const heroHost = document.querySelector(".auth-hero");
    const adminCard = document.querySelector(".al-card");

    if (adminHost) layers.push(addFloatingIcons(adminHost, smallScreen ? 7 : 12));
    if (heroHost) layers.push(addFloatingIcons(heroHost, 12));


    /* ---------- A pulsing logo above the admin card's title ---------- */

    const brand = document.querySelector(".al-brand");

    if (brand && !document.querySelector(".al-logo")) {
        const logo = document.createElement("div");

        logo.className = "al-logo";
        logo.setAttribute("aria-hidden", "true");
        logo.innerHTML = '<i class="bi bi-box-seam"></i>';
        brand.before(logo);
    }


    /* ---------- The blue panel's headline appears one word at a time ---------- */

    const headline = document.querySelector(".auth-hero-copy h1");

    if (headline) {
        const words = headline.textContent.trim().split(/\s+/);

        headline.textContent = "";

        words.forEach((word, index) => {
            const span = document.createElement("span");

            span.className = "fx-word";
            span.style.setProperty("--i", index);
            span.textContent = word;
            headline.appendChild(span);

            if (index < words.length - 1) headline.appendChild(document.createTextNode(" "));
        });

        headline.classList.add("fx-split");
    }


    /* ---------- Mouse: the icons drift and the admin card tilts a little ---------- */

    if (finePointer) {
        let frame = null;
        let nx = 0;
        let ny = 0;

        const update = () => {
            frame = null;
            layers.forEach(layer => { layer.style.transform = `translate(${-nx * 16}px, ${-ny * 16}px)`; });

            if (adminCard) {
                adminCard.classList.add("is-tilting");
                adminCard.style.setProperty("--tx", `${-ny * 3}deg`);
                adminCard.style.setProperty("--ty", `${nx * 3.5}deg`);
            }
        };

        window.addEventListener("pointermove", event => {
            nx = (event.clientX / window.innerWidth - 0.5) * 2;
            ny = (event.clientY / window.innerHeight - 0.5) * 2;

            if (!frame) frame = requestAnimationFrame(update);
        });

        document.documentElement.addEventListener("mouseleave", () => {
            nx = 0;
            ny = 0;
            update();
        });
    }


    /* ---------- A ripple where you click a button ---------- */

    document.addEventListener("pointerdown", event => {
        const button = event.target.closest(".al-submit, .auth-submit");

        if (!button || button.disabled) return;

        const box = button.getBoundingClientRect();
        const size = Math.max(box.width, box.height) * 2;
        const ripple = document.createElement("span");

        ripple.className = "fx-ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - box.left - size / 2}px`;
        ripple.style.top = `${event.clientY - box.top - size / 2}px`;
        ripple.addEventListener("animationend", () => ripple.remove());
        button.appendChild(ripple);
    });
})();
