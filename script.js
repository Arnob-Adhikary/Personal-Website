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

// Point cloud / model comparison sliders
document.querySelectorAll('.compare').forEach(compare => {
    const range = compare.querySelector('input');
    const update = () => compare.style.setProperty('--pos', range.value + '%');
    range.addEventListener('input', update);
    update();
});

document.querySelectorAll('#year').forEach(el => el.textContent = new Date().getFullYear());
