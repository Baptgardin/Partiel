const header = document?.querySelector("header")
const cardsContainer = document?.querySelector(".container-cards")
const cards = cardsContainer?.querySelectorAll(".card")
const textContainer = cardsContainer?.querySelector(".text-container")

window.addEventListener('scroll', () => {
  if (window.scrollY > 100) {
    header.classList.remove('est-invisible');
  } else {
    header.classList.add('est-invisible');
  }
});


cards.forEach(card=>{
    card.addEventListener('click' , function(e){
        cardClic(card.dataset.id)
    } )
})

function cardClic(cardId){
    cardsContainer?.querySelector('.right').classList.remove('right')
    cardsContainer?.querySelector('.center').classList.remove('center')
    cardsContainer?.querySelector('.left').classList.remove('left')
    if(cardId == 1){
        cards[0].classList.add('center')
        cards[1].classList.add('right')
        cards[2].classList.add('left')
        textContainer.style.setProperty('--shift' , '0%')
    }
    else if(cardId == 2){
        cards[1].classList.add('center')
        cards[2].classList.add('right')
        cards[0].classList.add('left')
        textContainer.style.setProperty('--shift' , '-100%')
    }
    else if(cardId == 3){
        cards[2].classList.add('center')
        cards[0].classList.add('right')
        cards[1].classList.add('left')
        textContainer.style.setProperty('--shift' , '-200%')
    }
}

/* ===== INTRO CHAMPAGNE : à coller à la fin de script.js ===== */
(() => {
	const UNE_FOIS_PAR_SESSION = false; // true = l'intro ne se joue qu'une fois par visite

	const intro = document.getElementById('intro');
	if (!intro) return;

	const hero = document.querySelector('.hero video');
	let dejaVue = false;
	try { dejaVue = UNE_FOIS_PAR_SESSION && sessionStorage.getItem('introVue') === '1'; } catch (e) {}
	if (matchMedia('(prefers-reduced-motion: reduce)').matches || dejaVue) {
		intro.remove();
		return;
	}

	const bouteilles = intro.querySelectorAll('.intro-bouteille');
	const bouteilleBouchon = intro.querySelector('.intro-bouteille--bouchon');
	const bouchon = intro.querySelector('.intro-bouchon');
	const eclat = intro.querySelector('.intro-eclat');
	const conteneurBulles = intro.querySelector('.intro-bulles');
	const boutonPasser = intro.querySelector('.intro-passer');

	// Durées en ms : entrée de la bouteille, moment du "pop", vol du bouchon, apparition du site
	const ENTREE = 800, POP = 1700, VOL = 1500, REVEAL = 1700;
	// Bulles : un jet qui gicle du goulot + des bulles qui montent partout sur l'écran
	// (moins de bulles sur les petits écrans pour rester fluide)
	const DENSITE = Math.max(.5, Math.min(1, innerWidth * innerHeight / 1300000));
	const NB_JET = Math.round(240 * DENSITE);
	const NB_PARTOUT = Math.round(200 * DENSITE);

	// Inclinaison de la bouteille (degrés) : le bouchon part dans l'axe du goulot
	const theta = innerWidth > innerHeight ? 42 : 30;
	const sin = Math.sin(theta * Math.PI / 180);
	const cos = Math.cos(theta * Math.PI / 180);
	const FLOU = Math.round(Math.min(innerWidth, innerHeight) * .25); // douceur du bord du cercle
	intro.style.setProperty('--f', FLOU + 'px');
	intro.style.setProperty('--r', -(FLOU + 10) + 'px');

	const sortie = k => 1 - Math.pow(1 - k, 3);
	const entreeSortie = k => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
	const alea = (min, max) => min + Math.random() * (max - min);

	// La vidéo du site démarre quand le site apparaît
	if (hero) { hero.pause(); hero.currentTime = 0; }

	let vol = null;        // trajectoire du bouchon (calculée au moment du pop)
	let particules = [];
	let finBulles = 0;     // instant où la dernière bulle disparaît
	let ouvert = false, fini = false, debut = null, debutReveal = null, raf = 0;

	function preparerVol() {
		const W = innerWidth, H = innerHeight;
		const h = bouteilleBouchon.offsetHeight;
		// Position du bouchon (centre de la tête dorée) à l'écran
		const x0 = bouteilleBouchon.offsetLeft + bouteilleBouchon.offsetWidth * .5;
		const y0 = bouteilleBouchon.offsetTop + h * .0667;
		// Vitesse de départ le long de l'axe du goulot : le bouchon sort par la droite de l'écran
		const v = (W * 1.05 - x0) / ((W > H ? .7 : .6) * sin);
		// Gravité : le sommet de la parabole est près du haut de l'écran
		const a = Math.pow(v * cos, 2) / (4 * Math.max(y0 - H * .03, H * .1));
		vol = {
			W, H, x0, y0, a,
			vx: v * sin,
			vy: -v * cos,
			cote: h * .17,                                      // taille approximative du bouchon
			bx: x0 - sin * h * .006, by: y0 + cos * h * .006,   // bouche du goulot
			rMax: Math.hypot(W / 2, H / 2)
		};
	}

	function ajouterParticule(p) {
		const el = document.createElement('i');
		el.className = 'intro-bulle' + (p.or ? ' intro-bulle--or' : '');
		el.style.width = el.style.height = p.taille + 'px';
		conteneurBulles.appendChild(el);
		p.el = el;
		particules.push(p);
		finBulles = Math.max(finBulles, POP + p.retard + p.vie);
	}

	function creerParticules() {
		const axe = Math.atan2(-cos, sin);          // direction du goulot
		const portee = Math.hypot(vol.W, vol.H);    // le jet doit pouvoir traverser tout l'écran

		// 1) Le jet : ça gicle du goulot dans un large éventail, certaines bulles vont très loin
		for (let i = 0; i < NB_JET; i++) {
			const or = Math.random() < .15;
			const large = Math.random() < .25;       // 1 bulle sur 4 part presque dans tous les sens
			const angle = axe + alea(large ? -110 : -60, large ? 110 : 60) * Math.PI / 180;
			const k = 2.5;                           // frottement de l'air
			const distance = Math.pow(Math.random(), .8) * portee * .95;
			const vitesse = distance * k;
			ajouterParticule({
				or, k,
				taille: or ? alea(3, 8) : (Math.random() < .08 ? alea(22, 36) : alea(4, 22)),
				x0: vol.bx, y0: vol.by,
				vx: Math.cos(angle) * vitesse,
				vy: Math.sin(angle) * vitesse,
				g: or ? 700 : alea(-220, 300),       // les bulles flottent, les gouttes retombent
				oscille: 0, w: 0, phase: 0,
				vie: alea(1100, 2300),
				retard: alea(0, 220)
			});
		}

		// 2) Des bulles partout sur l'écran, qui montent en se balançant
		for (let i = 0; i < NB_PARTOUT; i++) {
			ajouterParticule({
				or: false, k: .001,
				taille: Math.random() < .08 ? alea(22, 38) : alea(5, 22),
				x0: alea(0, vol.W), y0: alea(vol.H * .1, vol.H * 1.05),
				vx: alea(-30, 30),
				vy: -alea(60, 260),
				g: 0,
				oscille: alea(5, 18), w: alea(3, 6), phase: alea(0, 6.28),
				vie: alea(1100, 2000),
				retard: alea(60, 1100)
			});
		}
	}

	function image(t) {
		// 1) Bouteille : glisse depuis le coin, secousse de plus en plus forte, recul au moment du pop
		let tx = 0, ty = 0, rot = 0, sc = 1, op = 1;
		if (t < ENTREE) {
			const k = sortie(t / ENTREE);
			op = k; tx = -(1 - k) * 90; ty = (1 - k) * 90;
		} else if (t < POP) {
			const s = (t - ENTREE) / (POP - ENTREE);
			rot = Math.sin(t / 38) * s * s * 2.2;
			tx = Math.sin(t / 27) * s * 2;
			ty = Math.sin(t / 23) * s * 2;
		} else {
			const k = ((t - POP) / 1000) * 12;
			const recul = 18 * Math.E * k * Math.exp(-k);
			tx = -sin * recul; ty = cos * recul;
		}
		const transformation = `translate(${tx}px, ${ty}px) rotate(${theta + rot}deg) scale(${sc})`;
		bouteilles.forEach(b => { b.style.transform = transformation; b.style.opacity = op; });

		if (t < POP) return;

		// 2) Le pop : le bouchon saute, bulles et éclat doré
		if (!ouvert) {
			ouvert = true;
			preparerVol();
			creerParticules();
			intro.classList.add('intro--ouvert');
		}

		// 3) Le bouchon suit une parabole vers le haut à droite, en tournant
		const u = Math.min((t - POP) / VOL, 1);
		const x = vol.x0 + vol.vx * u;
		const y = vol.y0 + vol.vy * u + vol.a * u * u;
		const dx = x - vol.x0, dy = y - vol.y0;
		// (la bouteille est inclinée : on convertit le déplacement dans son repère)
		const lx = dx * cos + dy * sin;
		const ly = -dx * sin + dy * cos;
		const grossit = 1 + 1.6 * Math.pow(u, 1.5);
		bouchon.style.transform = `translate(${lx}px, ${ly}px) rotate(${u * 720}deg) scale(${grossit})`;

		// 4) Dès que le bouchon a quitté l'écran, le site apparaît depuis le centre
		if (debutReveal === null) {
			const demi = vol.cote * grossit * .75;
			const dehors = x - demi > vol.W || x + demi < 0 || y + demi < 0 || y - demi > vol.H;
			if ((u > .2 && dehors) || u >= 1) {
				debutReveal = t;
				if (hero) hero.play().catch(() => {});
			}
		} else {
			const k = Math.min((t - debutReveal) / REVEAL, 1);
			const r = -(FLOU + 10) + (vol.rMax + FLOU + 10) * entreeSortie(k);
			intro.style.setProperty('--r', r + 'px');
		}

		// 5) Éclat doré à la bouche du goulot
		const e = Math.min((t - POP) / 450, 1);
		eclat.style.opacity = e < 1 ? .9 * (1 - e) : 0;
		eclat.style.transform = `translate(${vol.bx}px, ${vol.by}px) scale(${.2 + 2.2 * sortie(e)})`;

		// 6) Bulles et paillettes
		particules.forEach(p => {
			const tau = Math.max((t - POP - p.retard) / 1000, 0);
			const vie = p.vie / 1000;
			if (tau <= 0 || tau >= vie) { p.el.style.opacity = 0; return; }
			const d = (1 - Math.exp(-p.k * tau)) / p.k;
			const px = p.x0 + p.vx * d + p.oscille * Math.sin(tau * p.w + p.phase);
			const py = p.y0 + p.vy * d + .5 * p.g * tau * tau;
			p.el.style.transform = `translate(${px}px, ${py}px)`;
			// apparition rapide, puis disparition douce sur la fin de vie
			p.el.style.opacity = Math.min(1, tau / .12) * (tau / vie > .6 ? 1 - (tau / vie - .6) / .4 : 1);
		});
	}

	function boucle(maintenant) {
		if (fini) return;
		if (debut === null) debut = maintenant;
		const t = maintenant - debut;
		image(t);
		// on termine quand le site est entièrement apparu ET que les dernières bulles ont disparu
		if (debutReveal !== null && t >= Math.max(debutReveal + REVEAL + 100, finBulles)) return terminer();
		raf = requestAnimationFrame(boucle);
	}

	function terminer() {
		if (fini) return;
		fini = true;
		cancelAnimationFrame(raf);
		clearTimeout(garde);
		try { sessionStorage.setItem('introVue', '1'); } catch (e) {}
		intro.remove();
		if (hero && hero.paused) hero.play().catch(() => {});
	}

	boutonPasser.addEventListener('click', () => {
		intro.style.pointerEvents = 'none';
		intro.style.transition = 'opacity .35s ease';
		intro.style.opacity = 0;
		if (hero) hero.play().catch(() => {});
		setTimeout(terminer, 360);
	});

	// Sécurité : quoi qu'il arrive, l'intro disparaît au bout de 12 s
	const garde = setTimeout(terminer, 12000);

	// C'est parti (la bouteille est en SVG : rien à charger)
	raf = requestAnimationFrame(boucle);
})();