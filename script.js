const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Lightbox for project galleries
const lightbox = document.querySelector('#lightbox');
if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    const lbCaption = lightbox.querySelector('figcaption');
    let group = [];
    let index = 0;

    const show = i => {
        index = (i + group.length) % group.length;
        const item = group[index];
        lbImg.src = item.dataset.full || item.querySelector('img').src;
        lbImg.alt = item.querySelector('img').alt;
        lbCaption.textContent = item.dataset.caption || '';
        const multi = group.length > 1;
        lightbox.querySelector('.lb-prev').hidden = !multi;
        lightbox.querySelector('.lb-next').hidden = !multi;
    };

    document.querySelectorAll('[data-lightbox]').forEach(button => {
        button.addEventListener('click', () => {
            group = [...document.querySelectorAll(`[data-lightbox="${button.dataset.lightbox}"]`)];
            show(group.indexOf(button));
            lightbox.showModal();
        });
    });

    lightbox.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
    lightbox.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
    lightbox.querySelector('.lb-close').addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', e => { if (e.target === lightbox || e.target.tagName === 'FIGURE') lightbox.close(); });
    lightbox.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') show(index - 1);
        if (e.key === 'ArrowRight') show(index + 1);
    });
}

// Point cloud / model comparison sliders.
// The first time a slider comes into view it sweeps once to each side, so visitors see that it can be dragged.
document.querySelectorAll('.compare').forEach(compare => {
    const range = compare.querySelector('input');
    const update = () => compare.style.setProperty('--pos', range.value + '%');
    range.addEventListener('input', update);
    update();

    if (reduceMotion || !('IntersectionObserver' in window)) return;
    let touched = false;
    ['pointerdown', 'keydown', 'focus'].forEach(type => range.addEventListener(type, () => { touched = true; }));

    const sweep = () => {
        const stops = [50, 30, 70, 50];
        const duration = 650;
        const ease = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
        let leg = 0;
        let start = null;
        const frame = now => {
            if (touched) return;
            if (start === null) start = now;
            const t = Math.min((now - start) / duration, 1);
            range.value = stops[leg] + (stops[leg + 1] - stops[leg]) * ease(t);
            update();
            if (t === 1) { leg += 1; start = null; }
            if (leg < stops.length - 1) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
    };

    const observer = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        setTimeout(sweep, 350);
    }, { threshold: 0.6 });
    observer.observe(compare);
});

// "Copy address" buttons next to email links.
// Uses the Clipboard API, and falls back to the older copy command if that is unavailable, refused or stalls.
const copyText = async text => {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await Promise.race([
                navigator.clipboard.writeText(text),
                new Promise((resolve, reject) => setTimeout(() => reject(new Error('timeout')), 800)),
            ]);
            return true;
        } catch { /* use the fallback below */ }
    }
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'absolute';
    field.style.left = '-9999px';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    field.remove();
    return copied;
};

document.querySelectorAll('.copy[data-copy]').forEach(button => {
    const label = button.textContent;
    const status = button.parentElement.querySelector('[role="status"]');
    button.addEventListener('click', async () => {
        const copied = await copyText(button.dataset.copy);
        if (copied) {
            button.textContent = 'Copied';
            button.dataset.done = '';
            if (status) status.textContent = 'Email address copied to the clipboard';
            if (window.gtag) gtag('event', 'email_copy', { page_path: location.pathname });
        } else {
            // Select the address so it can be copied by hand
            const link = button.parentElement.querySelector('a');
            if (link) window.getSelection().selectAllChildren(link);
            button.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? 'Press ⌘C to copy' : 'Press Ctrl+C to copy';
        }
        setTimeout(() => {
            button.textContent = label;
            delete button.dataset.done;
            if (status) status.textContent = '';
        }, 2500);
    });
});

document.querySelectorAll('#year').forEach(el => { el.textContent = new Date().getFullYear(); });

// "Updated <month year>" in the footer, from the page's Last-Modified date.
// Browsers report the current time when the server sends no date, so in that case nothing is shown.
const modified = new Date(document.lastModified);
if (!Number.isNaN(modified.getTime()) && Date.now() - modified.getTime() > 60 * 1000) {
    document.querySelectorAll('.updated').forEach(el => {
        el.textContent = 'Updated ' + modified.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
        el.hidden = false;
    });
}
