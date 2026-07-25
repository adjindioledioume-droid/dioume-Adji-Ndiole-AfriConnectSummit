/* ============================================================
   AFRICONNECT SUMMIT 2026 — main.js
   JavaScript "vanilla" (sans librairie externe)
   ============================================================ */

/* On attend que toute la page soit chargée avant de lancer nos fonctions */
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMenu();
    initCountdown();
    initStatCounters();
    initFiltres();
    initOngletsProgramme();
    initFormulaire();
    initBoutonHaut();
    initNavbarScroll();
});

function initTheme() {
    const bouton = document.querySelector('.nav-btn button:first-child');
    if (!bouton) return; // sécurité : si le bouton n'existe pas sur cette page, on arrête

    // au chargement, on vérifie si l'utilisateur avait choisi le mode sombre avant
    const themeEnregistre = localStorage.getItem('theme');
    if (themeEnregistre === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        bouton.textContent = '☀️';
    }

    bouton.addEventListener('click', () => {
        const estSombre = document.documentElement.getAttribute('data-theme') === 'dark';

        if (estSombre) {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            bouton.textContent = '🌙';
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            bouton.textContent = '☀️';
        }
    });
}

function initMenu() {
    const burger = document.querySelector('.nav-btn button:last-child');
    const menu = document.querySelector('.nav-menu');
    if (!burger || !menu) return;

    burger.addEventListener('click', () => {
        menu.classList.toggle('open');
        burger.classList.toggle('open');
    });

    // si on clique sur un lien du menu, on referme automatiquement (pratique en mobile)
    menu.querySelectorAll('a').forEach((lien) => {
        lien.addEventListener('click', () => {
            menu.classList.remove('open');
            burger.classList.remove('open');
        });
    });
}

function initCountdown() {
    const compteur = document.getElementById('cpt');
    if (!compteur) return;

    const dateCible = new Date(compteur.dataset.target).getTime();

    const jours = document.getElementById('cpt-days');
    const heures = document.getElementById('cpt-hours');
    const minutes = document.getElementById('cpt-minutes');
    const secondes = document.getElementById('cpt-seconds');

    function miseAJour() {
        const maintenant = Date.now();
        const diff = dateCible - maintenant;

        // si la date cible est dépassée, on affiche 00 partout et on arrête
        if (diff <= 0) {
            [jours, heures, minutes, secondes].forEach((el) => (el.textContent = '00'));
            clearInterval(intervalle);
            return;
        }

        const j = Math.floor(diff / 86400000);           // 1 jour = 86 400 000 ms
        const h = Math.floor((diff % 86400000) / 3600000); // reste converti en heures
        const m = Math.floor((diff % 3600000) / 60000);    // reste converti en minutes
        const s = Math.floor((diff % 60000) / 1000);       // reste converti en secondes

        // padStart(2, '0') ajoute un zéro devant si le nombre a 1 seul chiffre (ex: 5 → "05")
        jours.textContent = String(j).padStart(2, '0');
        heures.textContent = String(h).padStart(2, '0');
        minutes.textContent = String(m).padStart(2, '0');
        secondes.textContent = String(s).padStart(2, '0');
    }

    miseAJour(); // premier affichage immédiat (sans attendre 1 seconde)
    const intervalle = setInterval(miseAJour, 1000); // puis mise à jour chaque seconde
}

function initStatCounters() {
    const chiffres = document.querySelectorAll('.stat-number');
    if (!chiffres.length) return;

    function animer(element) {
        const cible = parseInt(element.dataset.target, 10);
        const duree = 1500; // durée de l'animation en millisecondes
        const debut = performance.now();

        function etape(maintenant) {
            const progression = Math.min((maintenant - debut) / duree, 1);
            element.textContent = Math.floor(progression * cible);

            if (progression < 1) {
                requestAnimationFrame(etape); // on continue l'animation
            } else {
                element.textContent = cible; // on s'assure d'afficher le chiffre exact à la fin
            }
        }
        requestAnimationFrame(etape);
    }

    // IntersectionObserver détecte quand un élément entre dans la zone visible de l'écran
    const observateur = new IntersectionObserver((entrees) => {
        entrees.forEach((entree) => {
            if (entree.isIntersecting) {
                animer(entree.target);
                observateur.unobserve(entree.target); // on n'anime qu'une seule fois
            }
        });
    }, { threshold: 0.5 }); // se déclenche quand 50% de l'élément est visible

    chiffres.forEach((chiffre) => observateur.observe(chiffre));
}

function initFiltres() {
    const boutons = document.querySelectorAll('.btn-filtre');
    const cartes = document.querySelectorAll('.grille .carte');
    if (!boutons.length || !cartes.length) return;

    boutons.forEach((bouton) => {
        bouton.addEventListener('click', () => {
            const filtre = bouton.dataset.filter; // ex: "ia-tech", "business", "all"...

            // on met à jour le style actif du bouton cliqué
            boutons.forEach((b) => b.classList.remove('active'));
            bouton.classList.add('active');

            // on affiche/cache chaque carte selon qu'elle correspond ou non au filtre
            cartes.forEach((carte) => {
                const correspond = filtre === 'all' || carte.dataset.category === filtre;
                carte.classList.toggle('hidden', !correspond);
            });
        });
    });
}

function initOngletsProgramme() {
    const boutons = document.querySelectorAll('.btn-jour');
    if (!boutons.length) return;

    boutons.forEach((bouton) => {
        bouton.addEventListener('click', () => {
            const idCible = 'programme-' + bouton.id; // "jour1" → "programme-jour1"
            const cible = document.getElementById(idCible);
            if (!cible) return;

            // on désactive tous les boutons et tous les panneaux
            document.querySelectorAll('.btn-jour').forEach((b) => b.classList.remove('active'));
            document.querySelectorAll('.programme-jour').forEach((p) => p.classList.remove('active'));

            // puis on active seulement ceux concernés par le clic
            bouton.classList.add('active');
            cible.classList.add('active');
        });
    });

    // au chargement de la page, on affiche le jour 1 par défaut
    const premierBouton = boutons[0];
    const premierPanneau = document.getElementById('programme-' + premierBouton.id);
    if (premierPanneau) {
        premierBouton.classList.add('active');
        premierPanneau.classList.add('active');
    }
}
function initFormulaire() {
    const formulaire = document.getElementById('form-contact');
    if (!formulaire) return;

    const messageSucces = document.getElementById('message-succes');

    // une règle de validation par champ, identifié par son attribut "name"
    const regles = {
        fullname: (valeur) => valeur.trim().length > 0,
        email: (valeur) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur),
        phone: (valeur) => valeur.replace(/\D/g, '').length >= 8, // \D = tout sauf un chiffre
        participation: (valeur) => valeur !== '',
        country: (valeur) => valeur !== '',
        message: (valeur) => valeur.trim().length >= 20,
    };

    const messagesErreur = {
        fullname: 'Merci de renseigner votre nom complet.',
        email: 'Adresse email invalide.',
        phone: 'Le téléphone doit contenir au moins 8 chiffres.',
        participation: 'Merci de choisir un type de participation.',
        country: 'Merci de choisir un pays.',
        message: 'Le message doit contenir au moins 20 caractères.',
    };

    function validerChamp(champ) {
        const regle = regles[champ.name];
        if (!regle) return true; // si le champ n'a pas de règle, on considère qu'il est valide

        const estValide = regle(champ.value);

        // on cherche le <span class="erreur"> à l'intérieur du même .champ que l'input
        const conteneur = champ.closest('.champ');
        const spanErreur = conteneur ? conteneur.querySelector('.erreur') : null;

        champ.classList.toggle('valid', estValide);
        champ.classList.toggle('invalid', !estValide);

        if (spanErreur) {
            spanErreur.textContent = estValide ? '' : messagesErreur[champ.name];
        }

        return estValide;
    }

    // validation en direct quand l'utilisateur quitte un champ
    formulaire.querySelectorAll('input, select, textarea').forEach((champ) => {
        champ.addEventListener('blur', () => validerChamp(champ));
    });

    // validation complète à l'envoi du formulaire
    formulaire.addEventListener('submit', (evenement) => {
        evenement.preventDefault(); // empêche le rechargement de la page

        const champs = formulaire.querySelectorAll('input, select, textarea');
        let tousValides = true;

        champs.forEach((champ) => {
            if (!validerChamp(champ)) {
                tousValides = false;
            }
        });

        if (tousValides) {
            if (messageSucces) {
                messageSucces.classList.add('show');
            }
            formulaire.reset();
            // on enlève les couleurs valid/invalid après la réinitialisation du formulaire
            champs.forEach((champ) => champ.classList.remove('valid', 'invalid'));

            // le message de succès disparaît tout seul après 5 secondes
            setTimeout(() => {
                if (messageSucces) messageSucces.classList.remove('show');
            }, 5000);
        } else if (messageSucces) {
            messageSucces.classList.remove('show');
        }
    });
}

function initBoutonHaut() {
    const bouton = document.getElementById('btn-haut');
    if (!bouton) return;

    bouton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

 