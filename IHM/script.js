
const temaknapp = document.querySelector("#tema");
temaknapp.hidden = false;

function bytTema() {
    document.body.classList.toggle("morkt");
    if (document.body.classList.contains("morkt")) {
        temaknapp.textContent = "Byt till ljust läge";
    } else {
        temaknapp.textContent = "Byt till mörkt läge";
    }
}

temaknapp.addEventListener("click", bytTema);

const tillToppen = document.querySelector(".till-toppen");

if (tillToppen) {
    tillToppen.addEventListener("click", function (event) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
}

// Summary hanterar mus och tangentbord. Även den öppna kortytan kan stängas.
document.querySelectorAll('#utbildning .kurs').forEach((course) => {
    course.addEventListener('click', (event) => {
        if (event.target.closest('summary, a, button, input, textarea, select')) return;
        if (window.getSelection().toString().trim()) return;
        course.open = !course.open;
        course.querySelector('summary').focus({ preventScroll: true });
    });
});

// Progressiv mobilmeny: länkarna är synliga även om JavaScript saknas.
(() => {
    const header = document.querySelector('.sidhuvud');
    const nav = header?.querySelector('nav');
    if (!nav) return;
    const mobile = window.matchMedia('(max-width: 600px)');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'menyknapp';
    toggle.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
    nav.id = nav.id || 'huvudnavigation';
    toggle.setAttribute('aria-controls', nav.id);
    header.insertBefore(toggle, nav);
    let open = false;

    function setOpen(value, returnFocus = false) {
        open = mobile.matches && value;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Stäng menyn' : 'Öppna menyn');
        nav.hidden = mobile.matches && !open;
        header.classList.toggle('meny-oppen', open);
        if (returnFocus) toggle.focus();
    }
    function syncLayout() {
        const focused = document.activeElement;
        const focusWillHide = mobile.matches ? nav.contains(focused) : focused === toggle;
        header.classList.toggle('mobilmeny-aktiv', mobile.matches);
        toggle.hidden = !mobile.matches;
        setOpen(false);
        if (focusWillHide) (mobile.matches ? toggle : nav.querySelector('a')).focus();
    }
    toggle.addEventListener('click', () => setOpen(!open));
    header.addEventListener('keydown', (event) => {
        if (open && event.key === 'Escape') {
            event.preventDefault();
            setOpen(false, true);
        }
    });
    nav.addEventListener('click', (event) => {
        const link = event.target.closest('a');
        if (!link || !mobile.matches) return;
        setOpen(false);
        const href = link.getAttribute('href');
        const target = href?.startsWith('#') ? document.getElementById(href.slice(1)) : null;
        if (target) {
            const hadTabindex = target.hasAttribute('tabindex');
            if (!hadTabindex) target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
            if (!hadTabindex) target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
        }
    });
    document.addEventListener('pointerdown', (event) => {
        if (open && !header.contains(event.target)) setOpen(false, nav.contains(document.activeElement));
    });
    header.addEventListener('focusout', () => {
        setTimeout(() => {
            if (open && !header.contains(document.activeElement)) setOpen(false);
        }, 0);
    });
    mobile.addEventListener('change', syncLayout);
    syncLayout();
})();

// Projektfoton med svep, pilar, tangentbord och musdragning.
document.querySelectorAll('.foto-galleri').forEach(gallery => {
    const track = gallery.querySelector('.foto-spar');
    const photos = [...track.querySelectorAll('.foto-par')];
    const photoCount = track.querySelectorAll('img').length;
    const controls = gallery.querySelector('.foto-kontroller');
    const counter = gallery.querySelector('.foto-raknare');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    controls.hidden = false;
    const current = () => Math.round(track.scrollLeft / track.clientWidth);
    function go(index) {
        const target = ((index % photos.length) + photos.length) % photos.length;
        track.scrollTo({ left: target * track.clientWidth, behavior: reduced.matches ? 'instant' : 'smooth' });
    }
    function update() {
        const index = current();
        counter.textContent = `${index * 2 + 1}–${Math.min(index * 2 + 2, photoCount)} / ${photoCount}`;
        controls.querySelector('[data-foto="previous"]').disabled = photos.length < 2;
        controls.querySelector('[data-foto="next"]').disabled = photos.length < 2;
    }
    controls.addEventListener('click', event => {
        const direction = event.target.closest('button')?.dataset.foto;
        if (direction) go(current() + (direction === 'next' ? 1 : -1));
    });
    track.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        go(event.key === 'Home' ? 0 : event.key === 'End' ? photos.length - 1 : current() + (event.key === 'ArrowRight' ? 1 : -1));
    });
    let drag;
    track.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        drag = { x: event.clientX, left: track.scrollLeft };
        track.setPointerCapture(event.pointerId);
        track.classList.add('drar');
        event.preventDefault();
    });
    track.addEventListener('pointermove', event => {
        if (drag) track.scrollLeft = drag.left + drag.x - event.clientX;
    });
    function finish() {
        if (!drag) return;
        drag = null;
        track.classList.remove('drar');
        go(current());
    }
    track.addEventListener('pointerup', finish);
    track.addEventListener('pointercancel', finish);
    track.addEventListener('lostpointercapture', finish);
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
});

// Anpassa hero-höjden efter headerns och textbandets faktiska höjd.
(() => {
    const header = document.querySelector('.sidhuvud');
    const band = document.querySelector('.info-band');
    if (!header || !band) return;
    function updateHeroHeight() {
        const height = header.getBoundingClientRect().height + band.getBoundingClientRect().height;
        document.documentElement.style.setProperty('--hero-overkant', `${height}px`);
    }
    updateHeroHeight();
    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(updateHeroHeight);
        observer.observe(header);
        observer.observe(band);
    } else {
        window.addEventListener('resize', updateHeroHeight);
    }
})();
