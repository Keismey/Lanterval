# État du projet

## Version 1.0.2 (en cours, 2026-12-13) : Union plus percutante
- Mise en scène de l'Union dans moteur/union.js (style « Choc » choisi par Keismey parmi trois essais) : voile sombre, flash, titre UNION, secousse, une entaille de la couleur de l'élément du héros à chaque coup (`unionCoup`), total des dégâts en gros chiffres dorés (`unionFin`), chiffres plus gros pendant l'Union (`.scene.u-on`). Bruitage `unionImpact` (son.js). Dégâts et équilibrage inchangés. Styles `.u-*` en fin de css/jeu.css.
- Mise à jour obligatoire (moteur/maj.js, comme Pico-Clinic et Oxyblox) : dans l'appli Android, au démarrage, `@capawesome/capacitor-app-update` (ajouté au workflow android.yml) demande à Play si une version plus récente existe ; si oui, fenêtre bloquante `#maj` (textes `maj.*`), bouton vers la fiche Play, le retour quitte l'appli. Hors connexion, rien ne bloque. Aperçu : `?debug=1&maj=1`. Ne joue qu'à partir de la 1.0.2 installée (les 1.0.0/1.0.1 n'ont pas le code).
- Animations des coups (moteur/anims.js) : heroAct note `B.anim` ({ genre: 'lame' | 'phys' | 'mag', el }), strike appelle `animCoup` avant le chiffre. Attaque = deux entailles colorées par l'élément ; technique physique = impact en étoile semi-transparent + onde de choc + secousse ; sort = colonne de lumière + éclat (pas de cercle, jugé trop fort). Particules par élément (`.ap-L/T/F/E/V`). Soins : `animSoin` sur la carte (vert PV, bleu PP), appelé par heroFx. Sons distincts : `coupLame`, `coup` (physique, plus lourd), `coupMag`/`faiblesseMag`, `lame`, `sort`.
- Fanfare de victoire réécrite (l'ancienne reprenait la fanfare de victoire de Final Fantasy). Autres jingles vérifiés le 13/12 : rien de reconnaissable.
- Effets de ressenti en combat (moteur/effets.js, styles `.ef-*`), choisis par Keismey le 13/12 parmi 15 pistes : garde brisée (écu doré qui se fend, `effetBrise`), mort d'un monstre (dissolution, `effetMort`), assaut du monstre (`effetAssaut`) et coup puissant (bords rouges), boss en rage (aura rouge, `.unit.rage`), monstre qui se soigne (particules vertes via `fx`), coup reçu (griffure, voile rouge si gros coup), K.O. (carte grise fissurée), esquive, entrée en combat (éclat et zoom, bandeau pour les boss), victoire (compteurs, éclat au niveau gagné). Trésor trouvé : retiré le 13/12 (Keismey). Correctif : un monstre tué pendant son bond d'attaque (`.bondit`) restait affiché, l'animation du bond masquait la dissolution ; effetMort retire les autres animations et l'animation de dissolution passe en priorité. Correctif : l'appui long sur les cases bonus/malus des monstres ne passait pas (#ov en pointer-events:none) ; les cases pleines reçoivent le doigt. Correctifs : l'ombre du monstre s'efface avec lui ; les cadres de quête passent l'un après l'autre (file `FIN_Q_LIBRE`) et une quête lancée pendant une étape annexe (`lance`) montre « Nouvelle quête » après « Quête accomplie » ; un titre long passe sur deux lignes. Refusées : particules d'états, liserés de bonus (pas assez clairs), vibrations, respiration des monstres.
- États, bonus et malus (moteur/effets.js, `statuts`, `casesStatut`, `effetStatut`) : deux cases fixes par combattant, bonus (doré) et malus (violet), toujours présentes (pointillés si vides) ; un seul état = son icône, plusieurs = ▲N / ▼N. Doigt maintenu = bulle `.st-bulle` avec nom, effet et tours restants, disparaît au relâché. Héros : cases en onglet sur le bord haut de la carte (`.pcard>.stcs`) ; monstres : dans la ligne des éléments. Animation à la réception seulement (flèches, lueur de carte, jet de particules pour poison/brûlure/torpeur, zzz, charge), son `malus`. Les anciens textes de bonus et pastilles `zz` sont retirés. Textes `st.*`.
- Finitions visuelles (moteur/finitions.js, styles `.fin-*`), validées par Keismey le 13/12 : 1 traînée blanche sur les barres de PV (héros et monstres, `FIN_TR` la remet à chaque redessin) et carte du héros qui pulse sous 25 % ; 2 losanges d'Union qui étincellent, jauge et bouton Union qui luisent quand elle est pleine ; 3 enchaînement qui grossit et se colore par palier ; 4 ambiance par lieu (`AMBIANCES` : neige, lucioles, poussière, brume, embruns, cendres, braises, vent) posée par setDecor ; 5 bandeau « Nouvelle région » (`S.regVues`, rempli sans bandeau pour une ancienne sauvegarde) ; 6 ruban doré de quête annexe finie ; 7 bourse : halo doré au gain, rouge à la dépense (pas de pièces, choix de Keismey) ; 8 carte : un chemin nouvellement ouvert se dessine avec un point lumineux (`S.traces`, sans bloquer : on peut partir pendant le tracé, il sera complet au retour) ; 9 fondu rapide entre carte, village et zone ; 10 portrait qui rebondit quand l'orateur change. Sons `unionPip`, `chaine`, `region`, `trace`.
- Finitions, 2e lot (13/12, validé par Keismey) : quête annexe, cadre bleu « Nouvelle quête » au début (`finQueteDebut`, jouerOffre et `lance`, son `queteDebut`) et cadre doré « Quête accomplie » à la fin (remplace le ruban) ; micro-pause à l'impact sur une faiblesse (`finArret`, 65 ms, 120 ms si la garde casse ; pas pendant l'Union) ; coup final d'un boss (`finCoupFinal` : musique coupée, flash, noir et blanc et zoom, dissolution lente, son `coupFinal`, puis la fanfare ; pas pour un boss à `fin`). Refusé : badge « Nouveau » dans le sac.
- Mort de boss (14/12) : la barre de PV descend à 0 avant le coup final (`finBarreVide`, 650 ms) ; `.unit.mort` sans transition, le monstre ne réapparaît plus une fraction de seconde après la dissolution.
- Union qui achève un boss (14/12) : le coup final attend la fin de l’Union (`e.finDiffere`, cadre et barre à 0 gardés pendant l’Union).
- Bandeau de boss (15/12) : seulement le nom du boss (plus gros PV), sans les renforts ; deux boss identiques = un seul nom.
- Retours du 15-16/12 : Plaines de Cendre (région) et Forgecendre (ville) partout, plus de « forges de Cendre » ; transition Naïa → vision sur la jetée ; une semaine passe avant la réponse d’Orvan. Conseils de boutique : Attaque et Magie ne comptent que si la classe s’en sert (`usageClasse`). Ninja : Ninjutsu et Katon deviennent physiques (même puissance).
- Relecture des dialogues (17/12) : Mira réveillée (Hilde), Sol a entendu Varen au col, Mira s’étonne de l’absence d’ambre au phare, Kael demande l’ambre après les mines, Nev et Sol « reviendront » vivre chez eux à la fin (ils continuent la tournée des cristaux), fer de Forgecendre, charrette jusqu’à Forgecendre.
- Boutique (17/12) : réplique du marchand en entier dans une zone fixe de 3 lignes (défile si plus long), bourse remontée à côté du nom ; plus de texte rogné ni de menu qui bouge.
- 1.0.3 : 6 panoramas de Keismey (Sans-Nom au col, Mère des abysses, Varen au cratère, vol de l'Azur, Nev contre Varen, cristaux) en branches 'si' ; textes : cristal d'ambre sans taille, la grande lanterne s'allume par le cristal (plus de flamme).
- 1.0.3 : 5 images refaites par Keismey (lanterne de la fin au cristal, cage vide de Hilde, soldats derrière Nev, cage noire du Héraut, Forgecendre libérée sans œil de l'Ordre).
- 1.0.3 : transitions entre décors et panoramas (fondu 0,5 s + léger zoom) ; souvenirs (images.js `souvenir: true`, pano.vision) en voile clair, sépia doux et bord lumineux.
- 1.0.3 : relecture de cohérence (socle du cristal d'ambre, Nev sur l'écume, Naïa connaît Sol, berceuse, colonne de Varen, Codex sans contradiction entre fins, page de Brann, « sea-foam » partout en anglais ; titre.paix remplacé par pano.lanterne.fin en fin de jeu).
- 1.0.3 : Ysold n'a pas vieilli en 50 ans (a4.e6.ysold + Orvan au feu de camp : près de l'Œil à demi fermé, on cesse de vieillir) ; ses images restent jeunes.
- 1.0.3 : 4 images de Keismey : pano.fleur-nuit et pano.vallee-claire (nuit de la fête, à la place de pano.fleur et de titre.paix, même index), decor.phare et pano.nev-champs avec l'œil fermé de l'Ordre.
- 1.0.3 : 5 panoramas refaits par Keismey (fête de la lanterne, Ysold et l'azur, Nev à l'escalier du phare, bulle vers l'épave, Tisseuse).
- 17/12 : 5 panoramas retouchés (Hilde vieillie sur cage-hilde, forge, epee-aldric ; flamme de Mira sur mira-loups ; Naïa 16 ans et mouette sur la boîte, berceuse).
- 17/12 : panorama de la Tisseuse retouché (insigne à l'œil fermé dans la soie, comme le dit le dialogue).
- 17/12 : nouveau panorama pano.pell-lettre (Kael lit la lettre d'Orvan ou d'Ysold), placé en branche si true devant a4.e12.pell (index d'étape inchangé), musique émotion.
- 17/12 : fiche store prête pour la production : phrase « Pendant le test, tout est offert » et notes de version 1.0 retirées (FR/EN), notes 1.0.3 ajoutées.
- 17/12 : œil de l'Ordre fermé sur le Sans-Nom (sprite, portrait, panorama masque) et le Gardien de cage ; portrait de Hilde vieilli (cadrage ajusté dans outils/images.py) ; image de présentation du store et affiche refaites (tenues des héros).
- 18/12 : Esprit de braise, Feu follet, Gelée de quartz et décor du Marais salant refaits (style encre et aquarelle) ; Esprit de braise affiché plus grand (taille .21, visuel seulement).
- 18/12 : 1.1.0 : achat unique Google Play de la suite (suite_aventure, @capgo/native-purchases dans le workflow), restauration au lancement et bouton « Restaurer l'achat », code examinateur (5 touches sur le cadenas, REVIEW-LANTERVAL-ACT2), notes de version 1.0.2 et 1.1 en jeu, notes store 1.1, console.md à jour. Web et mode test : bouton gratuit conservé.
- 18/12 : 1.1.1 : audit des contournements du verrou (carte, retour, traversées, charrette, plume, Continuer, Partie+, codes importés : rien ne passe). Clé lanterval-acte2 = source du déblocage ('achat', 'examen', '1' ancien) ; un déblocage 'achat' est revérifié au lancement et se referme si Google Play ne connaît plus l'achat (remboursement), jamais en cas d'erreur réseau. Code examinateur gardé en empreinte SHA-256 (plus en clair dans l'APK).
- AAB : versionCode 10 (le run 9 a été annulé).

## Version 1.0.1 (2026-12-12) : galerie, relire les dialogues, taille du texte
- Galerie dans le Codex (onglet `galerie`, `galerieHtml`, `voirPanorama` dans moteur/menus.js) : panoramas vus (`S.panos`, noté par l'événement `panorama`), dans l'ordre de l'histoire (`panoramasListe` dans etat.js). Une sauvegarde d'avant retrouve ses panoramas par les dialogues déjà lus (`panoramasVusAvant(S.vus)` dans `migrer`) ; gardés en partie+.
- Relire les dialogues : les 40 dernières bulles (`RELU` dans recit.js, en mémoire seulement), bouton `#p-relire` en haut du panneau (dès la 2e bulle), fenêtre `openRelire`.
- Options : taille du texte normale ou grande (`OPT.taille`, classe `texte-grand` sur body). `typeIn` fait défiler le panneau avec l'écriture quand le texte déborde ; un appui pour tout afficher (ou la fin de l'écriture) met le défilement en bas.
- Quatre panoramas (Nano Banana, Keismey) : `pano.embuscade` (a1.e6, milieu de la traversée), `pano.vouivre` (a2.e3), `pano.epee-aldric` (a3.e10, avec `decor` après), `pano.liss` (cerfvolant e4). Chacun remplace le dialogue qu'il illustre par `['si', true, [panorama, dialogue]]` : les numéros de reprise des étapes publiées ne bougent pas. Musiques : embuscade menace, épée et Liss émotion.

## Appli Android et fiche Play Store (2026-11-25, sans changement de version du jeu)
- `node outils/appli.js DOSSIER` : version appli (sans service worker ni Cloudflare, `window.LV_APPLI`, `android-app/ks-back.js`, ks-studio avec `DIR = 'Lanterval'`, synchro coupée, bug ouvert sur le hub dans le navigateur, pas de bouton « Télécharger le fichier »). `APPLI` (moteur/base.js) : pas de Soutien ni de Hub dans les Options, pas de bouton Plein écran, retour sur l'écran titre = « Quitter Lanterval ? » (`retour.quitter`).
- `android-app/` (Capacitor `com.keismey.lanterval`, plein écran Android, icônes), workflows « Appli Android » (APK de test sans clé, AAB + APK signés avec `KEYSTORE_BASE64` et `KEYSTORE_PASSWORD`) et « Créer la clé Android (une seule fois) ».
- `store/` : fiche FR/EN, `console.md` (réponses Play Console : pas de pub, aucune donnée collectée), `guide-console.md` (pas à pas), `graphismes/` (icône, présentation, 7 captures FR et EN). Confidentialité : keismey.github.io/confidentialite-lanterval.html.

## Version 0.10.6 (2026-11-19) : Gardien des souvenirs tank, garde des coups multiples
- Gardien (`souvenirs`) : mod PV ×1,3, Déf ×1,3, PP ×1,1, Vit ×0,9 ; épée en plus, armures lourdes. Techniques : Rappel (pp 0 ; le Gardien refait la dernière technique de l'allié choisi avec l'élément de l'allié, `a.elDe`, ses stats, et en paie les PP), Sceau, Souvenir (el `C` : `elsCodex`, première faiblesse notée au Codex, mixte, pow 1,35, 6 PP). Purification retirée.
- `strike(…, garde)` : une technique à plusieurs coups (Rafale, Double tir) enlève au plus deux points de garde et ne charge l'Union qu'une fois par cible et par action (avec un seul point, le Sans-Nom de l'acte 3 devenait un mur pour le bot pressé).
- Bot : Sceau contre les boss, Rappel évalué comme la technique copiée. `outils/echos.js --equipe=kael:souvenirs,…` impose des classes ; le Codex est rempli (partie+).

## Version 0.10.5 (2026-11-19) : Vent sur trois boss, verrou de l'acte 2 fermé aux codes importés
- Faiblesses : Golem T,E → V,E ; Vouivre T → V ; Héraut E,T → E,V (et leurs Échos). But : tous les boss des actes 1-2 étaient faibles à la Terre de Kael, donc personne ne changeait de classe. Vent disponible tôt : Bourrasque (Mage, a1.e1), Flèche-vent (Rôdeur, quête de Brann). Conseils a2.e3/a2.e7 et fresque grotte.g3 réécrits.
- Verrou (moteur/verrou.js) : `acte2Verrouille` ne dépend plus de la sauvegarde ; `acte2Bloque` (sauvegarde passée l'acte 1 sans la clé de l'appareil) fait ouvrir la fenêtre du verrou au bouton Continuer et à la Partie+ (`acte2Passage`, jeu.js). `acte2Anciens` : au premier lancement de 0.10.5, une partie déjà avancée sur l'appareil est débloquée une fois (clé `lanterval-acte2-anciens`), pour les testeurs.

## Version 0.10.4 (2026-11-17) : plus d'Apprenti
- Classe Apprenti et technique Brise-garde supprimées (choix de Keismey : briser une garde passe par les faiblesses, donc par les changements de classe). Kael commence en Guerrier (`HEROS.kael.classe`, `S.jobs` initial) ; a1.e1 ne débloque plus que Mage et Soigneur. `migrer` convertit Apprenti en Guerrier (la classe et `S.jobs`), un Bâton porté retourne au sac. Bot : plus de cas Apprenti.

## Version 0.10.3 (2026-11-17) : menu des classes
- L'onglet Classe de l'Équipe devient le menu de changement (plus d'écran « Changer de classe ») : bande « L'équipe frappe » (`couvertureEquipe`, ajouts en vert, pertes barrées), classes rangées par `role` (nouveau champ de CLASSES : defense, frappe, magie, soutien), fiche de la classe touchée (stats avec écart, techniques avec leur élément résolu pour le héros, armes, pièce qui retournerait au sac), bouton « Devenir ». Code : `menuClasses` dans moteur/menus.js, styles `.cj-*`.
- Maquette validée : /mnt/project-files/lanterval-classes/maquette-menu-classes-mix.html (sans conseil sur les boss, voulu).

## Version 0.10.2 (2026-11-17) : images manquantes
- Portrait d'Ulric (père de Tobi, `pnj.ulric`), seul personnage qui parlait sans visage. Le vérificateur avertit maintenant pour tout `parle.<id>` sans `heros.<id>` ni `pnj.<id>`.
- Six panoramas (Gemini, Keismey) : `pano.heraut` (a2.e7), `pano.forgeur` (a3.e5), `pano.mira-hilde` (a3.e6, musique émotion), `pano.ulric` (mineurs, 3e étape, musique émotion), `pano.serpent` (a4.e5), `pano.escalier` (a4.e8). Sources dans outils/sources/, entrées en fin de LISTE dans outils/images.py.

## Version 0.10.1 (2026-11-17) : Partie+ « plaisir », les Échos dans leurs actes
- Partie+ : plus de renfort des monstres (forcePlus ne touche plus que l'or et l'XP). La quête des Échos est lancée dès le début (`partiePlus`, message `echos.plus.message`) ; chaque Écho (`parmi` avec `si`) apparaît après son boss d'origine (a1.e5, a2.e3, a3.e5, a2.e7), l'Écho du Sans-Nom après a4.e5. Après la fin d'une première partie, la quête de Garrick reste comme avant.
- Force des Échos (`echo: true` dans monstres.js, `forceEcho` dans etat.js) : PV, Attaque, Défense × (niveau moyen de l'équipe + 5) / 40 ; option « Échos : difficile » (`S.echosDur`) : +10 niveaux et PV ×1,3.
- Pièces uniques : Pierre d'écho (acc), Écaille d'écho (acc), Lame d'écho (épée), Manteau d'écho (armure), Bâton d'écho ; Garrick donne toujours le Talisman de l'écho.
- `node outils/echos.js [niveau] [combats] [--dur]` : le cerveau du bot contre chaque Écho, équipe au niveau donné avec tout l'équipement.

## Version 0.10.0 (2026-11-16) : la nouvelle fin
- Après la Paupière, l'équipe redescend (a4.e10), retrouve Aldric et Varen sur le palier et rentre à Aerie. L'Escalier disparaît de la carte (drapeau escalier retiré).
- a4.e11 (étape en désordre, `parmi` dans la quête principale) : rendre l'azur (ruines.s), la braise (volcan.c), l'écume (phare.s) ; chaque retour joue l'épilogue d'un héros sur place, sans combat. a4.e12 au Col des Pierres puis la fête à Lanterval (Hilde, tombe d'Elna, lettre d'Orvan ou d'Ysold, lanterne allumée par Kael), le générique.
- Plus de retour dans le temps après la fin : le monde reste ouvert (annexes, Échos). `retourAvantFinal` supprimé.
- Souvenirs de famille (aldric, moule, berceuse, cerfvolant, larmes, graine) : fermés quand l'équipe monte l'Escalier (avertissement `souvenirs` au pied), bilan « Souvenirs retrouvés x/6 » à l'écran de fin, cumulés entre parties dans `S.souvenirs` (gardés en partie+). Les six réunis débloquent le Gardien des souvenirs (classe de partie+, kit à repenser). En partie+, leurs donneurs sont repérés au village.
- Orvan prend l'ombre de la Paupière à la place des héros et oublie tout ; la quête des larmes décide de son épilogue (avec : il se souvient et part avec Ysold, lettre d'Orvan ; sans : Ysold part avec lui pour qu'il se souvienne, lettre d'Ysold). Elle donne maintenant l'Éclat de larme (accessoire).
- Varen ne se bat avec l'équipe que sur l'Escalier (Veilleurs, montée, Sans-Nom), puis reste tenir l'Escalier avec Aldric (drapeau varenreste).
- Mère de Kael (Elna) morte de fièvre : évoquée par Brann (a1.e10, réplique après l'insigne), tombe à la fête. Naïa : amnésie due au naufrage, dite à la fin.
- Moteur : `parmi` pour les étapes principales (etapeJouables), événement `souvenirs`, `drapeau !x` retire un drapeau. Vérificateur et bot à jour.

## Version 0.9.3 (2026-11-14)
- Acte 1 plus exigeant après le test de Keismey (acte 1 à 100 % en 21 min, 0 objet, 0 farm) : trésors de la vallée −40 %, or des monstres de l'acte 1 sans le bonus de 25 %, Golem (atk 37, garde 5, charge 1.7), Tisseuse (atk 38, garde 6, poison 45 %). Bot : 0 défaite, PV min médian aux boss 39 % (appliqué) / 9 % (pressé).

## Version 0.9.2 (2026-11-14)
- Faiblesses revues (les classes ont maintenant des techniques de chaque élément) : Vent faible pour chauve, harpie, araignée, ombre, follet, pie, noyé, crapaud ; Vent résisté par bélier, taupe, sanglier ; Eau faible pour rapace, griffon, wyverne. Boss principaux inchangés. Textes de découverte et conseils mis à jour.

## Version 0.9.1 (2026-11-14)
- Chrono dans les Options (`OPT.chrono`) : temps de jeu sous la bourse (`#hb-chrono`, mis à jour à chaque seconde dans moteur/jeu.js). Temps par acte dans `S.st.actes` (acte de la prochaine étape principale, `fin` après la fin), affiché dans le Journal ; compté seulement depuis la 0.9.1.
- Codex : noms des armes hache, lance, marteau ; le vérificateur contrôle `codex.arme.*` pour les armes de chaque classe.

## Version 0.9.0 (2026-11-14) : rééquilibrage (déployé le 2026-11-14 pour test en jeu)

- Retour de Keismey (jeu fini 3 fois) : aucune difficulté même aux boss, aucun besoin de changer de classe, or toujours suffisant, Eau jamais offensive avant le Sage, objets jamais utilisés. Plan validé le 2026-11-14 ; 9 passes de bot (CR : https://claude.ai/artifact/QGjANVNjm5XAv7rWs5JhNw) ; fusion et déploiement validés par Keismey le 2026-11-14 pour test en jeu.
- **Bot à deux profils** (`outils/bot.js`, `--presse`, `--json=`) et **rapport** `node outils/equilibrage.js [graines]` (graines × profils en parallèle, Markdown : niveau, classes, PV min, objets, reprises par boss ; or par acte ; seuils visés). Appliqué : tout le contenu, classes choisies contre le prochain boss, Union, fioles. Pressé : quête principale seule, exploration à moitié, classes de départ, il ne s'adapte qu'après une défaite.
- **Défaite** : contre un boss, « Réessayer » (PV, PP et sac du début du combat) ou « Se replier » (auberge, sans perte d'or) ; hors boss, 25 % de la bourse perdue au lieu de 50 % (`PERTE_DEFAITE`).
- **Expérience** : `need(l) = 20 + 15 l + 0,5 l²`.
- **Économie** : or des trésors, paliers et événements −40 % (textes mis à jour), primes de Roxane 100/200/300/400, autres récompenses d'annexes −30 % (sauf les Échos), pièces d'équipement à 100 po et plus +20 %, revente à 40 %, auberges 10/25/45/70.
- **Classes et éléments** : chaque classe a une 3e technique d'un élément fixe (ou de soutien), le héros garde son élément pour ses techniques X/LX ; **affinité** +20 % quand la technique de classe est de l'élément du héros (`AFFINITE`). Exemples : Guerrier Fracas (Terre), Mage Bourrasque (Vent), Soigneur Onde (Eau), Chevalier Flamberge (Feu), Moine Vague (Eau), Barde Apaisement, Alchimiste Brûlot et objets ×1,5 (`objetsPlus`), Sage et Gardien Purification. Bâton de source (Attaque Eau) chez Hilde après la grotte.
- **États** (`ETATS` dans combat.js) : poison (−6 % PV max par action), brûlure (Attaque et Magie −30 %), torpeur (une chance sur deux de passer son tour, 3 actions). Capacité monstre `etat`. Soins : Antidote, Onguent, Sel d'éveil, Panacée ; techniques Apaisement, Mixture, Purification. Les Soins de Sol ne les retirent pas.
- **Fioles** (45) et **flacons** (170) de chaque élément : un coup qui compte comme une faiblesse (garde, Union).
- **Boss** : furie sous 50 % des PV (Attaque +20 %, Vitesse +10 %, `phase2`, `rage: false`), **carapace** (physique ÷2) ou **voile** (magie ÷2) tant que la garde tient, affichés en combat et dans l'aide. PV et Attaque des boss réglés au bot.
- **Difficulté Histoire** (Options, par partie, `S.histoire`) : monstres PV et Attaque −25 %. Proposée aussi dans le texte du repli après un boss perdu.

## Version 0.8.2 (2026-11-13) : découvertes derrière la toile

- Retour de Keismey : « Tout est trouvé » s'affichait à 6/8 dans la carrière avant le boss. Quand des découvertes sont encore fermées (`si`) et que la zone a un texte `lieu.<zone>.cache`, le bouton Explorer l'affiche à la place (« La suite est derrière la grande toile »).

## Version 0.8.1 (2026-11-13) : bulles de la carrière

- Retour de Keismey : une réplique par bulle. Les textes des quêtes de la carrière mêlaient deux personnages, ou récit et réplique, dans une même ligne (« Mira : « Évidemment. » Sol : « … » ») : chaque prise de parole a maintenant sa bulle et sa vignette.

## Version 0.8.0 (2026-11-13) : la Carrière effondrée (extension de l'acte 1)

- Demande de Keismey : allonger l'acte 1 gratuit entre la fête (a1.e7) et le col, avec une vraie zone nouvelle sur l'éboulis à droite de la carte de la vallée. Zone `carriere` (côtés `e` éboulis et `f` fond), reliée à Lanterval, visible dès « La chèvre de Tilo » acceptée. Tout se joue dans la vallée, donc avant le verrou du Marais salant.
- Trois quêtes annexes qui s'enchaînent avec deux allers-retours seulement (retour de Keismey : pas trois allers-retours, et un changement de décor justifié par l'histoire) :
  - `chevre` (Tilo, après a1.e7) : la chèvre Noisette file dans une faille de l'éboulis ; traversée jusqu'au fond, camp abandonné de l'Ordre (objet important `pioche`), grande toile qui ferme la galerie. En ramenant Noisette, Hilde et Brann lancent les deux autres quêtes (nouvel événement `['lance', id]` : une quête démarre sans l'offre de son donneur).
  - `fer` (Hilde) : trois filons en `parmi`, le troisième derrière la toile (`si` par morceau, nouveau). Hilde offre l'Épée de fer gris (`fergris`) et met en rayon le Bâton de quartz (`quartzb`) et la Cotte de fer gris (`cottegris`).
  - `gronde` (Brann) : boss la Tisseuse de pierre (`tisseuse` : appel d'Araignées des failles, toile sur toute l'équipe, résiste à la Terre, craint Feu et Eau). Mira brûle la toile : drapeau `toile`, état `libre` (décor sans toile), la galerie profonde ouvre les découvertes k7 et k8 (`si` sur une découverte, nouveau : `tresorsDispos`). Récompense : Soie de roche (`soieroche`, accessoire) et 100 po.
- Équilibrage (bot, graine 1, `node outils/bot.js 1 a1.e10` : nouvel argument pour s'arrêter à une étape) : carrière jouée au niveau 7-8, Tisseuse gagnée en 16 tours (PV min 85 %). L'équipe arrive au col au niveau 9 au lieu de 6-7 (le bot explore tout à 100 %) ; XP des nouveaux monstres réduite pour limiter l'écart.
- Monstres : Cloporte des roches, Taupe-griffe, Araignée des failles, Tisseuse de pierre. Accessoires : Quartz fumé (découverte), Géode (palier 100 %).
- Images définitives de Keismey (Gemini) : 2 décors, 4 monstres, 3 panoramas (sources dans outils/sources/, entrées en fin de LISTE dans outils/images.py ; Tisseuse détourée avec `trous: 150` et `garde` (ellipse où les reflets de l'abdomen restent) ; Araignée des failles avec `contour: 2` (liseré sombre) et `taille: .2` pour se détacher du décor gris). Pixel art provisoire gardé en secours.
## Version 0.7.9 (2026-11-13) : sceau du verrou sur la carte

- Retour de Keismey : le cadenas doré au-dessus du Marais salant était très moche (boule dorée posée sur le point du lieu). Il est remplacé par un sceau à la place du point : médaillon sombre cerclé d'or, cadenas doré dessiné en SVG (`SCEAU_VERROU`, moteur/carte.js), halo qui pulse doucement, nom du lieu en doré. Toucher le sceau ouvre toujours la fenêtre du verrou. Les cadenas des boutons de trajet ne changent pas.

## Version 0.7.8 (2026-11-13) : bande-annonce de fin d'acte 1

- `moteur/trailer.js` : « Ce qui t'attend pour la suite », ~51 s, refait de zéro (4e version). Trois temps : l'histoire (musique `menace`, fondus : lanterne, cage, Salvent, Sol et l'épave, Naïa sur le quai, Nev en fuite, Mira et Hilde, le Sans-Nom), l'action (musique `boss`, coupes franches calées sur son tempo de 160 à la minute, `TR_TEMPS` = 375 ms : 3 régions, 5 boss + Varen avec entaille, éclair, secousse et dégâts au 3e temps, Nev « nouvelle alliée », 13 classes qui défilent, 12 quêtes annexes), puis l'équipe au feu, l'Escalier et le titre. Sans les grands retournements (ni Aldric, ni Ysold, ni la fin).
- Cadrage : chaque image a sa caméra `cam = [départ, arrivée]`, chacun `[x, y, zoom]` (point de l'image placé au centre du cadre). Sur téléphone le cadre est un rectangle sur le fond flou de la même image (un panorama 2,36:1 ne tient pas en plein écran vertical) ; sur grand écran, plein écran. Les images sont toutes chargées avant le premier plan (6 s au plus).
- `SON.musique(id, { coupe, fondu })` rend une promesse tenue quand la piste joue (l'horloge de l'action part de là) ; `SON.precharger(id)`.
- Historique : v1 à v3 (panoramas qui glissent, puis combats mal cadrés) refusées par Keismey : trop lent, répétitif, zones plutôt qu'aventure, cadrage.
- Événement `['trailer']` à la fin de a1.e10 : la bande-annonce, puis la fenêtre du verrou si la suite est fermée (`finActe1` dans verrou.js). Bouton « Revoir la bande-annonce » dans la fenêtre du verrou.

## Version 0.7.7 (2026-11-13) : verrou de l'acte 2 (préparation Play Store)

- Monétisation prévue : acte 1 gratuit, la suite payante (achat Google Play en 1.1). Verrou à l'entrée du Marais salant (`moteur/verrou.js`), seul passage vers la côte, ouvert par `fini a1.e10` ; tout le reste de la vallée reste jouable.
- Carte : cadenas doré au-dessus du marais, boutons des trajets par le marais avec un cadenas (« Acte 2 · verrouillé ») ; toucher l'un ou l'autre ouvre la fenêtre « La suite de l'aventure » (fermable). Garde-fou dans `voyager`.
- Version de test (`VERROU_ACTIF = true`, `VERROU_ACHAT = false`) : la fenêtre propose « Déverrouiller la suite » gratuitement ; Options › « Reverrouiller l'acte 2 » pour la revoir. En 1.1 : `VERROU_ACHAT = true` et brancher Google Play Billing dans `acheterActe2`.
- Déblocage gardé sur l'appareil (clé `lanterval-acte2`), jamais dans la sauvegarde ; une partie qui a déjà joué l'acte 2 (étape a2+ finie, fin vue, partie+, équipe hors de la vallée) n'est jamais bloquée.

## Version 0.6.9 (2026-10-26) : écran titre sur ordinateur

- Demande de Keismey : sur PC, l'écran d'accueil était étiré (image 9:16 en `cover` sur tout l'écran, zoomée ~2,5×). Sur grand écran (`orientation:landscape` et `min-height:560px`, comme #app), `.fond` et `.voile` prennent le cadre du jeu (`--cadre` = même largeur que #app, 8 px en haut et en bas, coins de 18 px) ; les bords sont comblés par `.flou` (la même image, floutée et assombrie), posée par `fondAccueil` et dans `generique`. Logo Keismey Studio toujours en plein écran ; téléphone inchangé.

## Version 0.6.8 (2026-10-24) : musiques, lot 4 et jingles

- Lot 4 de Gemini dans son/ : boss, final, emotion, menace, epilogue. Toutes les pistes prévues sont là.
- Musiques de scène : `PANO_MUSIQUE` (donnees/musiques.js) associe un panorama de récit à `emotion`, `menace` ou `epilogue` ; l'événement `panorama` appelle `SON.panorama`, et `decor` (retour au lieu), un combat ou la fin de la séquence remettent la musique du lieu.
- Jingles faits en code (Gemini ne sait pas faire de morceaux de quelques secondes, d'après Keismey) : victoire, défaite, quête annexe finie (`quete`, recit.js), objet important reçu (`objet`, `gagner` dans etat.js), nuit à l'auberge (`auberge`). La musique baisse pendant `DUREE_JINGLE`. Lot 5 de prompts-musique.md abandonné.

## Version 0.6.7 (2026-10-24) : onglet Classe

- Demande de Keismey : Classe et Techniques fusionnés dans `openParty` (onglet `job` : carte de la classe avec ses techniques), bouton « Changer de classe » en bas → vue `job` (liste de toutes les classes, Retour) ; choisir une classe revient à l'onglet avec le message.

## Version 0.6.6 (2026-10-24) : musiques, lot 3

- Lot 3 de Gemini dans son/ : vallee, cote, cendre, vents (zones, par région) et escalier. Reste : boss, final, émotion, menace, épilogue (lot 4) et jingles (lot 5).

## Version 0.6.5 (2026-10-24) : ergonomie des menus

- Maquettes validées par Keismey (Design canvas https://claude.ai/artifact/TKFSxLeSGVdbW7zNnbtXog).
- Village (`renderVillage`) : `.acts.village` en deux colonnes, la quête principale (`main wide`) triée en tête, « Partir » (`.partir`) collé en bas du panneau.
- Boutiques (`boutique`, moteur/village.js) : lignes compactes `ligneArticle` (nom, effet, prix ; visages de l'équipe avec `gainEq` dessous), onglet « Vendre » à la place de l'écran de vente, bourse dans l'en-tête (`show` : options `bourse`, `court` = réplique sur une ligne qui se déplie au toucher, `acts`). Fiches en fenêtre : `ficheEquipement` (comparaison par héros, « Acheter et équiper sur X » sur le meilleur gain, on peut toucher un autre héros) et `ficheObjet` (×1, ×5, ×10).
- Équipe (`openParty`, moteur/menus.js) : en-tête compact (visage, niveau, classe, élément, jauges), onglets Équipement / Classe / Techniques ; « mieux dans le sac » et « Optimiser » (`valeurPour` : Attaque et Magie pondérées par ce que le héros a sans équipement). La bio reste dans le Codex › Personnages ; les objets de soin passent par l'Inventaire.
- Inventaire (`openInv`) : objets en cartes, un bouton par héros avec la jauge utile (PV ou PP) ; équipement en lignes avec filtres et meilleur gain ; bourse dans l'en-tête ; plus de grand vide (`.sheet .acts` sans `margin-top:auto`).

## Version 0.6.4 (2026-10-24) : relecture des textes

- Relecture complète FR (et EN en regard) : Cendre = la région (Plaines de Cendre), Forgecendre = la ville ; Nev « a à peine seize ans » au phare ; prologue « depuis cinquante ans » (la brume naît avec l'Ordre) ; l'Escalier : « ceux qui en sont redescendus n'ont rien raconté » (Orvan en est redescendu) ; Maëlle ne dit plus qu'elle aurait oublié son fils (la brume ne la touche pas) ; plus de « guerre » dans la quête de l'œuf ; conseil « essaie la classe Guerrier » retiré du message de quête (4e mur) ; accords (Vouivre, Mère-des-abysses, sentinelles).
- Combat : `.einfo.seul` (moteur/combat.js, css/jeu.css) : avec un seul ennemi, son nom prend toute la largeur (noms de boss plus coupés).

## Version 0.6.3 (2026-10-24) : musiques, lot 2

- Lot 2 de Gemini dans son/ : brume (Lanterval avant a1.e7), salvent, forgecendre, aerie, voyage (cartes ; aussi les zones tant que leur région n'a pas de piste). Reste : régions, Escalier, boss, final, émotion, menace, épilogue, jingles (lots 3 à 5 de prompts-musique.md).

## Version 0.6.2 (2026-10-24) : générique

- `fin_jeu` joue `generique()` (moteur/recit.js) avant l'écran de fin : plein écran sur `titre.paix`, musique `epilogue`, lignes du repère `generique` (interface.txt ; « ## » titre, « Rôle | Nom ») qui apparaissent une à une ; un appui affiche tout, un appui de plus ferme.

## Version 0.6.1 (2026-10-24) : peaufinage

- Premier chargement léger (sw.js) : à l'installation, seul `BASE` est téléchargé (code, textes, polices, img/studio, img/titre, son/theme.m4a : ~4 Mo) ; le reste se met en cache quand le jeu s'en sert, et la page envoie toutes les 15 s (page visible, sauf mode économie de données) `{ remplir: 3000000 }` : le service worker télécharge ~3 Mo de fichiers manquants dans l'ordre de `FICHIERS` (décors, visages, PNJ, panoramas, monstres, musiques) et répond `{ reste }`.
- Un seul cache `lanterval-fichiers` ; chaque fichier y est rangé sous `<chemin>?h=<empreinte>` (sha1 du contenu, 8 caractères, calculé par outils/construire.js) : une mise à jour ne retélécharge que les fichiers changés, et l'activation retire les entrées périmées. `FICHIERS` = [chemin, empreinte] ; `BASE` = premier chargement.

## Version 0.6.0 (2026-10-24) : musique et bruitages

- Demande de Keismey : musiques générées par lui avec Gemini (prompts : /mnt/project-files/rpg-retro/musique/prompts-musique.md, sources MP3 dans /mnt/project-files/rpg-retro/musique/sources/, nommées NN-<piste>.mp3). `node outils/musiques.js <dossier>` retire les silences, ramène chaque piste à −18 LUFS et écrit son/<piste>.m4a (AAC 96 kb/s).
- donnees/musiques.js : une entrée par piste (`fichier`, `sinon` = piste jouée tant que le fichier manque, `fin` facultatif = point de bouclage). Pistes présentes : voir donnees/musiques.js (`fichier` non nul).
- moteur/son.js (`SON`) : la musique est lue en entier (fetch → blob, donc gardée hors ligne par le service worker), jouée via Web Audio (le volume marche aussi sur iPhone), boucle en fondu enchaîné de 3 s, change de piste en fondu. `SON.ambiance()` (appelé par renderStable et finCombat) choisit la piste du lieu : titre, carte (`voyage`), village (Lanterval embrumé = `brume` tant que l'état n'est pas `fete`), zone (sa piste si elle existe, sinon sa région), fin (`epilogue`). Combat : `combat`, `boss`, `final` (MUSIQUE_FINAL : ysold, paupiere).
- Bruitages fabriqués en Web Audio (aucun fichier) : boutons (doré plus marqué), dialogue suivant, fenêtres, coups, faiblesse, résistance, garde brisée, monstre vaincu, coup reçu, K.O., esquive, soin, bonus, Union, un son par élément (T, F, E, V), or, découverte, palier, niveau ; fanfares de victoire et de défaite en attendant les jingles de Gemini.
- Options › Musique et bruitages : curseurs 0 à 10 (`OPT.musique`, `OPT.bruitages`, 7 par défaut). Le son démarre au premier appui et se coupe quand la page est cachée.

## Version 0.5.5 (2026-10-24) : écran titre

- Aperçu de partage : balises og: et twitter: dans index.html (comme Pas ce soir), image img/affiche.jpg (1200×630, fil des images).
- Demande de Keismey : l'ancien écran titre (scène + panneau) disparaît. Tout est en plein écran par-dessus le jeu (`.accueil`, moteur/jeu.js) : logo Keismey Studio au lancement, puis fond `titre.paix` et « Touche pour commencer », puis fond `titre.brume` (village embrumé sans le cristal ; `titre.paix` une fois `S.finVue`) avec les boutons en liste. Fondu entre les deux fonds.
- Boutons : sans partie, Nouvelle partie (doré) + Options (gris). Avec une partie : Continuer (doré, « Acte N » ou « Fin · Complétion X % »), Nouvelle partie + (bleu brillant, si fin vue, avec confirmation), Nouvelle partie (gris, avec confirmation), Options (gris).
- `completion()` : moitié découvertes de toutes les zones visibles, moitié quêtes annexes finies ; aussi dans le bilan de fin. `S.finPartie` (posé par `fin_jeu`, pas gardé en partie+) dit si la fin a été atteinte dans cette partie ; les anciennes sauvegardes sans partie+ se fient à `finVue`.
- Fonds provisoires dans donnees/images.js (`titre.paix` = fête de la lanterne, `titre.brume` = ouverture, champ `centre` pour le cadrage) : deux images verticales demandées au fil des images.

## Version 0.5.4 (2026-10-24) : peaufinage

- Demande de Keismey : écran d'accueil comme ses autres jeux (même principe qu'Abysses) : au lancement, logo Keismey Studio sur fond noir (2,3 s, un appui le passe), puis l'image du jeu (`pano.ouverture`, fond flouté) avec le titre et « Touche pour commencer » (« Clique » à la souris) ; un appui ouvre l'écran titre habituel (Continuer / Nouvelle partie). `splash()` dans moteur/jeu.js, logo dans img/studio/keismey-studio.webp (copie de celui d'Abysses).
- Bouton retour du téléphone (`retour()` dans moteur/jeu.js) : ferme la fenêtre « Sauvegarde », remonte d'un cran dans une fenêtre (`#m-back`, puis bouton « Retour » de la fenêtre, puis la croix), passe l'écran d'accueil, appuie sur le bouton « Retour » du panneau s'il y en a un (`data-back` posé par `btns` sur les boutons à icône `back` : boutiques, auberge, menus de combat, carte, refus d'une quête) ; sinon rien pendant un dialogue ou un combat ; écran de jeu → fenêtre « Revenir à l'écran titre ? » ; écran titre → « Retourner au hub ? ». `confirmer(cle, oui)` pour ces fenêtres.
- Demande de Keismey : le bouton Options sortait de l'écran à droite sur son téléphone : le temps de jeu quitte la barre du haut (il reste sur l'écran titre, dans le Journal et le bilan de fin), et la bourse peut se réduire.

## Version 0.5.3 (2026-10-23) : le final

- Plan validé par Keismey (« Ok pour tout », 2026-10-23) : https://claude.ai/artifact/NjYEq1ntrxxS94XnKeHMHo
- Quête principale : a4.e8 (pied de l'Escalier de brume : point de non-retour « Monter / Pas encore », Veilleurs de la Paupière), a4.e9 (le Sans-Nom : le combat s'arrête sous 40 % de ses PV, Kael lui tend l'épée et lit le carnet si `annexe aldric 4` ; Aldric retient les Ombres ; soin et point de reprise au sommet), a4.e10 (Ysold et ses quatre cristaux, puis la Paupière du monde contre les quatre héros seuls ; Varen frappé par l'Oubli reste avec Orvan ; l'Œil s'ouvre ; épilogues).
- Épilogues (`['si', condition, alors, sinon]`) : Kael (`annexe aldric 4` : Aldric rentre), Mira (`annexe moule 4`, sinon drapeau `pardon`, sinon « plus tard »), Sol (`annexe berceuse 4`), Nev (`annexe cerfvolant 5` : Varen reste chez Liss), Lanterval fleuri (`annexe graine 5`). Puis `['fin_jeu']`.
- Après la fin : écran de fin (bilan, chronologie) avec « Revenir à Aerie » (juste avant l'Escalier : on garde niveaux, or, objets, équipement ; `retourAvantFinal` dans etat.js retire a4.e8 à a4.e10 des étapes faites), « Partie+ » et l'écran titre. Étoile « fin vue » (`S.finVue`, gardée en partie+, condition `finvue`). Défaite dans le final : relève au palier de l'Escalier, sans perte d'or, l'étape reprend au combat perdu. Réglages dans `FINAL` (acte4.js).
- L'Escalier de brume est une vraie zone (`nonRetour` dans monde.js) : on n'y explore qu'une fois monté, et plus de carte ni de traversée libre jusqu'à la fin. Six découvertes, paliers (Étoile de brume), Veilleur de la Paupière et Nuée d'oubli, décor « sommet » après a4.e9.
- Quête 16 « Les Échos » (`echos`, Garrick, nouveau PNJ d'Aerie) : ouverte par `finvue et annexe chasse 9`. Quatre Échos dans l'ordre qu'on veut (Forêt, Marais des Lanternes, Champs brûlés, Pont des Nuées), puis l'Écho du Sans-Nom au Col des Pierres. Récompense : Talisman de l'écho (le porteur agit le premier, sa première technique est gratuite), 2 000 po, Codex complet (événement `codex`).
- Combat : seuil `fin` (le combat s'arrête sur une scène), capacité `cristaux` (Ysold change de cristal et de faiblesse après chaque action), capacité `oubli` (un héros perd ses techniques pendant 2 actions ; le Sceau de mémoire l'en protège). Conditions : `ou` et `finvue`. Les textes `monstre.<id>.coup` et `.soin` évitent qu'un coup puissant ou un soin reprenne le texte `.special` d'une charge (Héraut, Sans-Nom, Élémentaire de terre).
- Corrections : la fin de l'acte 3 n'affiche plus l'écran « fin de version » ; le « ? » des conseils de boss ne s'affiche plus en double. Les Profondeurs quittent la carte.
- Codex, onglet Personnages : Garrick, et nouvelles infos pour Kael, Mira, Sol, Nev, Orvan, Varen, Aldric (Sans-Nom) et Ysold (conditions `fini a4.e9 ou finvue` pour qu'elles restent après le retour à Aerie).
- Images provisoires : décor de l'Escalier (et du sommet), Veilleur, Nuée d'oubli, Ysold, Paupière du monde (pixel art), visages d'Aldric et de Garrick ; les Échos réutilisent les images des boss d'origine « en brume » (`brume: true`, filtre CSS) ; panoramas en cadre nommé : `pano.aldric`, `pano.ysold`, `pano.oeil`, `pano.epilogue.kael/mira/sol/nev`, `pano.echo`.
- Équilibrage au bot (graines 1 à 9, niveaux 38 à 45) : Sans-Nom entre 0 et 53 % de PV au plus bas, Ysold entre 0 et 60 %, Paupière entre 2 et 65 % (après Ysold, sans repos), Échos entre 0 et 64 %. Le bot ne profite pas du changement de cristal d'Ysold.

## Version 0.5.2 (2026-10-23)

- Quêtes annexes des Hauts-Vents (bible, quêtes 12, 13 et 15 ; plan validé par Keismey) :
  - « L'œuf de wyverne » (`wyverne`, Ilse, dès a4.e2) : l'œuf chaud se trouve en explorant le Volcan endormi ; s'il manque, l'étape du nid brûlant (lézards de lave) le fait trouver et compte la découverte `volcan v6` (événement `trouve`). Boss au pied du Pic hurlant : la Wyverne mère (souffle de brume chargé, double coup tant que sa garde tient). Récompense : classe cachée *Dragonnier* et Lance d'Ilse ; Joran vend ensuite la Lance des falaises. Panorama `pano.wyverne`.
  - « Le cerf-volant » (`cerfvolant`, Liss, nouvelle PNJ d'Aerie, après a4.e7) : grenier, bannière du parvis des Ruines (Nev et Varen seuls contre le Prieur spectral, qui appelle des moines), vol au sommet du Pic, pardon de Liss. Récompense : *Fil-de-vent*, la dague ultime de Nev (réservée à Nev). Le Moine et le Berserker portent désormais aussi la dague. Finie (`annexe cerfvolant 5`), elle servira à l'épilogue (Varen reste avec Liss). Panorama `pano.cerfvolant`.
  - « Les larmes de l'Œil » (`larmes`, Tavor, après a4.e4) : quatre larmes dans l'ordre qu'on veut (Grotte, Épave, Mines, sanctuaire des Ruines), chacune avec son gardien et le souvenir d'un héros ; Orvan, resté à Aerie après le feu de camp, remet la classe ultime *Gardien des souvenirs*. Panorama `pano.larmes`.
- Moteur : étape « en désordre » (`parmi` dans annexes.js, morceaux dans `S.morceaux`, repères `<quête>.e<n>.m<k>`) ; étape `saute` (passée toute seule quand sa condition est vraie) ; condition `objet <id>` ; sous-titre de PNJ par village (`sous` dans monde.js).
- Techniques : Saut (le héros quitte le combat jusqu'à son tour suivant, personne ne le touche, puis il retombe sur sa cible, même en l'air), Souffle (Vent sur tous), Rappel (un allié refait sa dernière action sans payer de PP), Sceau de mémoire (un tiers de dégâts en moins pendant les 4 prochaines actions des monstres).
- Codex, onglet Personnages : Liss, et nouvelles infos pour Orvan, Varen, Nev, Tavor et Ilse.
- Images provisoires : Wyverne mère, quatre gardiens de larme, Prieur spectral (pixel art), portrait de Liss, trois panoramas en cadre nommé.
- Équilibrage au bot (graines 1 à 5 ; le bot joue ces quêtes avant le Pic, à quatre héros, niveaux 31 à 38) : gardiens de larme entre 18 et 63 % de PV au plus bas, Wyverne mère entre 0 et 67 %, Prieur spectral (Nev et Varen) entre 32 et 65 %.

## Version 0.5.1 (2026-10-23)

- Demande de Keismey : les traversées allaient trop vite. `traverse` (moteur/carte.js) avance en 4 étapes de 1,4 s ; le panneau garde la liste de ce qui s'est passé à chaque étape (combat gagné et contre qui, or ramassé, rien à signaler) ; avant chaque combat, les monstres sont annoncés avec un bouton « Combattre » ; à l'arrivée, un bilan affiché d'un coup (option `instant` de `show`, demande de Keismey) et validé d'un appui.
- Demande de Keismey : fin de combat toujours validée d'un appui (avant, le combat automatique sans niveau gagné continuait tout seul). Écran de victoire (`ecranVictoire` dans moteur/combat.js) : XP et or gagnés, barre d'XP de chaque héros qui se remplit, « Niveau N ! » quand un niveau est gagné.
- Correction : un bouton doré (principal) restait gris quand le pointeur était encore dessus après un appui.

## Version 0.5.0 (2026-10-23)

- Acte 4 « L'Œil », première partie (donnees/acte4.js, étapes a4.e1 à a4.e7, plan validé par Keismey) : carte `vents` avec le Pont des Nuées (zone à deux côtés Cendre/Aerie), Aerie, les Ruines du monastère (parvis/sanctuaire) et le Pic hurlant (base/sommet) ; l'Escalier de brume est visible en « bientôt ». L'histoire va jusqu'au feu de camp, la veille de l'assaut.
- a4.e1 pose le drapeau `acte4` ; Kael reçoit l'Épée d'Aldric (`aldric`, réservée à Kael, Attaque +36).
- Boss : Serpent d'azur (a4.e5, charge + double garde), Varen en duel contre Nev seule (a4.e6, `equipe: 'nev'`). Monstres : rapace, sylphe, gargouille, moine spectral, griffon, élémentaire de givre.
- Classes Sage, Ninja et Lame-mage (cristal d'azur, a4.e5). Techniques : prière, jugement, kunaï, ninjutsu, taille-sort (Attaque et Magie), enchantement (l'Attaque prend l'élément du héros pendant 3 actions).
- Varen invité : après a4.e6 (drapeau `varen`), il se bat avec l'équipe dans tous les combats, sauf les duels (`equipe`) et les combats avec une autre invitée. Classe Duelliste (lames croisées, parade).
- Capacité `envol` (Roc ailé) : un tour sur deux il s'envole ; en l'air seul le Vent le touche, briser sa garde le fait tomber, et il pique sur toute l'équipe en redescendant. Demande de Keismey : deux images (`monstre.rocaile` au sol, `monstre.rocaile.vol` en vol) ; en vol, le monstre monte au-dessus de sa place sans sortir de l'écran (`levee` dans moteur/scene.js), son ombre et son cadre d'infos restent au sol.
- Quêtes annexes : fin de la graine (Fleur-lanterne, accessoire qui rend des PV à chaque action), du carnet du chasseur (Roc ailé au Pont, Œil du traqueur : faiblesses connues dès le début du combat, 800 po) et du colporteur (Ilse tisse la Cape des quatre vents). Nouvelle quête 14 « Le courrier des falaises » (`courrier`, Pell) : Plume du facteur (depuis la carte, aller directement dans une zone déjà visitée, sans combat de traversée) ; à la fin, Joran vend la Plume de vent et l'Amulette des nuées.
- Aerie : auberge d'Edda, boutique de Joran (armes et armures des vents, Baume des vents +400 PV). Roxane, Fennel, Pell et Ilse y sont après a4.e2.
- Codex, onglet Personnages : Tavor, Pell, Ilse, et nouvelles infos pour Kael, Mira, Sol, Nev, Orvan, Varen, Naïa, Ysold, Roxane, Fennel.
- Images de l'acte 4 : toutes provisoires (pixel art pour les monstres, les visages et les décors, cadre nommé pour les panoramas).
- Le vérificateur signale désormais les repères de texte en double sans planter.
- Équilibrage au bot (graines 1 à 3, le bot sait maintenant viser un monstre en l'air avec le Vent) : l'équipe arrive au Pont vers le niveau 29 et au sommet du Pic vers 33 ; le Serpent d'azur descend l'équipe entre 7 et 43 % de PV, Varen (Nev seule) entre 16 et 35 %, le Roc ailé entre 36 et 74 % (le bot se soigne beaucoup avec Sol).
## Version 0.4.2 (2026-10-23)

- Demande de Keismey : les armes ultimes sont réservées à leur personnage (`heros` dans donnees/objets.js) : Bâton des marées pour Sol, Cœur de forge pour Mira. Le sac, l'inventaire et le menu Équipe l'indiquent (« Seulement pour Sol », « Réservée à Mira ») ; une arme portée par quelqu'un d'autre retourne au sac au chargement de la partie. L'épée d'Aldric (Kael) et la dague de Nev suivront la même règle à l'acte 4.

## Version 0.4.1 (2026-10-23)

- Quêtes annexes 9 et 10 de la bible, données par Hilde à Forgecendre après l'épée reforgée (`ouvre: 'fini a3.e10'`), choix validés par Keismey :
  - « Le premier moule » (`moule`) : salle scellée des Mines rouges (boss : deux Gardiens de cage), moule jeté dans le cratère du Volcan endormi, forge avec Hilde. Récompense : *Cœur de forge*, bâton ultime de Mira (Magie +29, PP +10). Panorama `pano.forge`.
  - « Le carnet d'Aldric » (`aldric`) : page dans la garde de l'épée, page chez Brann, page au fond de la Grotte de Cristal (Ombres de brume), dernière page au sommet du Col (sentinelles et automate de l'Ordre). Récompense : *Bouclier d'Aldric* (accessoire, Défense +8, PV +25) et le *Carnet d'Aldric*. Toute la quête se joue dès l'acte 3 ; finie (`annexe aldric 4`), elle fait survivre Aldric dans l'épilogue (acte 4). Panorama `pano.carnet`.
- Invitée en combat : option `invitee: 'hilde'` d'un combat de quête. Hilde (`HEROS.hilde`, `invite: true`, classe Forgeronne : Coup de marteau qui ronge la garde, Trempe qui divise les dégâts par deux) se bat au niveau de Kael, se commande comme un héros, ne gagne pas d'expérience et n'apparaît ni dans le menu Équipe ni dans le Codex. Cinq cartes en combat (`.pcards.n5`).
- Un personnage qui a deux quêtes à offrir (Hilde) propose l'autre quand on vient d'en refuser une (`offresRefusees` dans moteur/village.js).
- Codex, onglet Personnages : nouvelles infos pour Kael, Mira, Brann, Hilde et le Sans-Nom.
- Correction : le casque trouvé dans la galerie porte le nom d'Ulric (et non Bram), le père de Tobi.
- Images provisoires : Gardien de cage et Ombre de brume (pixel art) ; panoramas en cadre nommé.
- Équilibrage au bot (graines 1 à 3) : les Gardiens de cage descendent l'équipe (niveau 26, avec Hilde) entre 19 et 39 % de PV.

## Version 0.4.0 (2026-10-23)

- Acte 3 « Les forges de Cendre » (donnees/acte3.js, étapes a3.e1 à a3.e10, plan validé par Keismey) : carte `cendre` avec les Champs brûlés (zone à deux côtés vallée/Cendre), Forgecendre (état `libre` après a3.e5), les Mines rouges, le Volcan endormi ; le Pont des Nuées est visible en « bientôt ».
- Nev rejoint en a3.e1 (élément Vent `V`, classe de départ Moine) : combats à quatre héros (`.pcards.n4`). Duel de a3.e8 avec `equipe: 'kael nev'`.
- Événement `['drapeau', id]` (pose `S.f[id]`) : `acte3` en a3.e1, `pardon` (choix de Mira en a3.e6), `charrette` en a3.e10 (voyage direct vers un village depuis la carte, moteur/carte.js).
- Classes Berserker, Alchimiste, Invocateur (cristal de braise, a3.e8) et Géomancien (secrète, quête « La pierre qui chante ») ; élément `Z` = élément de la région (`ELEMENT_REGION` dans donnees/heros.js). Techniques : furie (recul), rage (Attaque ×1,4 pendant 3 actions, Défense baissée), corrosion (retire un point de garde), mixture, invocation, offrande, terroir, éboulement.
- Quêtes annexes : suite de la graine (bourgeon), du carnet (Salamandre reine, 500 po), du colporteur (Dorn, lingot → plume de roc) avec une dernière étape qui attend `drapeau acte4` ; fin de « La berceuse » (Bâton des marées pour Sol) ; nouvelles quêtes `pierre` (Dorn) et `mineurs` (Tobi, Lampe de mineur : l'exploration trouve plus souvent un trésor ou un lieu ; trois armes de Hilde débloquées).
- Hilde quitte Lanterval pour Forgecendre en a3.e2 ; Roxane et Fennel l'y suivent.
- Équilibrage au bot (graines 1 à 5) : l'équipe entre dans l'acte 3 vers le niveau 18 et le finit vers 25 ; les boss de l'acte 3 sont plus rapides et ont plus de garde, pour ne pas rester brisés en permanence face à quatre héros.
- Mode test : sauter une étape applique aussi les événements d'une traversée (`milieu`), sinon Nev ne rejoignait pas l'équipe.
- Images de l'acte 3 : toutes provisoires (entrées ajoutées dans donnees/images.js avec leur `sujet`).

## Version 0.3.5 (2026-10-23)

- Mise à jour du jeu sur le site public : le service worker télécharge les fichiers sans le cache du navigateur (`cache: 'reload'`, GitHub Pages les garde 10 minutes), et la page se recharge toute seule à l'écran titre quand une nouvelle version s'installe.

## Version 0.3.4 (2026-10-23)

- Demande de Keismey : sur grand écran (paysage d'au moins 560 px de haut), même mise en page que sur téléphone, image en haut au format des décors (16:9, jusqu'à 60 % de la hauteur) et panneau de dialogues et boutons dessous, largeur bornée (720 à 1100 px). Seul le téléphone couché garde la scène à gauche et le panneau à droite (css/jeu.css).

## Version 0.3.3 (2026-10-23)

- Demande de Keismey (ne pas casser le 4e mur) : une bulle « ? texte » est une astuce de jeu, affichée dans un encadré avec une icône « ? » (`encadreTuto` dans moteur/textes.js). Les conseils avant un boss (`conseil`) sont encadrés de la même façon. Appliqué au prologue (les « ! »), aux deux annonces de classes et aux récompenses des quêtes annexes.

## Version 0.3.2 (2026-10-23)

- Quêtes annexes de la vallée (bible, quêtes 2, 3 et 4), jouées aux actes 1 et 2 ; leur dernière étape attend l'acte 3 (`si: 'drapeau acte3'`) :
  - « La graine-lanterne » (Pia, après la fête) : arroser la graine au Marais des Lanternes (feux follets) ; elle devient une pousse.
  - « Le carnet du chasseur » (Roxane, après la fête) : Sanglier-roc au Col des Pierres (garde 7, faible au Feu), Anguille-tonnerre au cœur du Marais des Lanternes (frappe deux fois tant que sa garde tient) ; Roxane paie 150 puis 300 po.
  - « Le colporteur » (Fennel, après l'arrivée de Mira) : miel de Berthe → boussole (Fennel) → perle grise (Loïc) → corne de brume (Fennel).
- Le prompt de l'étape parlait du « carnet d'Aldric » : c'est la quête 10 de la bible (acte 3). La quête 3 est « Le carnet du chasseur ».
- Personnages qui suivent l'équipe : un même PNJ dans plusieurs villages avec des conditions `si` qui se suivent (Roxane, Fennel) ; `villageDuPnj` prend le village où il est en ce moment.
- Sous-titre du donneur : `<quête>.e<n>.sous` (ce que cherche Fennel) quand l'étape se joue ailleurs.
- Capacité `double` avec `garde: true` : seulement tant que la garde du monstre tient.
- Codex, onglet Personnages : Roxane et Fennel.
- Portraits provisoires de Pia, Roxane, Fennel ; Sanglier-roc et Anguille-tonnerre en pixel art.
- `outils/bot.js` : le bot de test qui joue la partie entière (quêtes annexes comprises) et donne les niveaux et les PV les plus bas à chaque combat de quête.

## Version 0.3.1 (2026-10-23)

- Onglet Personnages du Codex (demande de Keismey) : donnees/personnages.js donne, pour chaque personnage, une condition par info ; textes perso.<id>.<n> dans textes/xx/personnages.txt. `S.perso[id]` = infos déjà lues ; une info nouvelle met une pastille sur l'icône du Codex, l'onglet et le personnage, éteinte quand on déplie sa fiche (les infos nouvelles restent surlignées). L'icône du Codex ouvre directement l'onglet Personnages quand il y a du nouveau.
- Portrait provisoire d'Ysold (`pnj.ysold`).

## Version 0.3.0 (2026-10-22)

- Acte 2 « La ville qui oublie » (donnees/acte2.js, étapes a2.e1 à a2.e8) : Marais salant (zone à deux côtés, pont entre la vallée et la côte), Salvent, Marais des Lanternes, Épave engloutie, Phare noyé.
- Cartes par région : `region` dans donnees/monde.js, `carte: { cote: [x, y] }` pour un lieu sur deux cartes ; le menu de la carte propose aussi les villages des autres régions.
- Boss : Vouivre des marais, Mère-des-abysses (appelle des crabes), Héraut de la Paupière ; boss annexes : Pie-brume, Bosco. Nouvelles capacités de monstres : `drain`, `double`, `appel`, et `vol` (objet volable).
- Classes Moine, Voleur, Barde (cristal d'écume) et classe secrète Corsaire (quête « Le navire oublié »). Statuts de combat : sommeil, courage, esquive.
- Quêtes annexes : « Le navire oublié » (Rosal), « Les prix perdus » (Gaspard : prix tirés au hasard à chaque visite, en rouge si gonflés et en vert si réduits, puis vrais prix à −10 %), « La berceuse » (étape 1 ; l'étape 2 attend l'acte 3 via `si: 'drapeau acte3'`).
- Boutiques à onglets (Armes, Armures, Accessoires, Consommables), à l'achat comme à la vente (demande de Keismey).
- Défaite : réveil à l'auberge du dernier village visité (`S.auberge`).
- Équilibrage vérifié au bot (exploration à 100 %, niveaux 15 à 17 en fin d'acte 2) : boss de l'acte 2 entre 15 et 40 % de PV restants au plus bas, sans défaite.
- Images provisoires (pixel art) pour tout ce qui est nouveau.

## Version 0.2.2 (2026-10-22)

- Pas de quête téléguidée (demande de Keismey) : plus de bouton « Aller à / Rentrer à » ; un « ! » marque le bouton Carte (`marqueCarte`), le bouton Traverser (`marqueTraversee`) et le lieu sur la carte.

## Version 0.2.1 (2026-10-22)

- Codex : chaque classe débloquée est repliable (`<details class="cls">`).

## Version 0.2.0 (2026-10-22)

- L'acte 1 est complet (étapes 1 à 10 dans donnees/acte1.js ; les étapes 8 et 9 de la bible deviennent a1.e8 montée du col, a1.e9 sommet, a1.e10 épée du père).
- Col des Pierres : zone à deux côtés (pied, sommet), 6 découvertes, 5 événements, Bélier des roches et Harpie du col ; état « vide » après le vol du cristal.
- Duel contre Varen à deux héros (`equipe: 'kael mira'`), puis combat perdu d'avance contre le Sans-Nom (`perdu: true`, monstre `intouchable`) : pas de retour au village ni de perte d'or, l'étape continue et Kael se réveille à l'auberge.
- Épée du père (objet important), Marais salant sur la carte (prochaine version).
- Hilde, mère de Mira, tient la forge de Lanterval (armes et armures, nouvelles pièces après la fête) ; Berthe vend les herbes et toniques. Accueil des boutiques selon l'avancée (`pnj.<id>.accueil.<étape>`).
- Images provisoires (pixel art) : décor du col, Bélier, Harpie, Varen, Sans-Nom, portraits de Hilde, Varen et du Sans-Nom. Panoramas « cage du cristal » et « épée du père » en cadre nommé.
- Hub : pas de fiche avant la version finale (décision de Keismey) ; le jeu se joue par son lien.

## Version 0.1.2 (2026-10-22)

- 0.1.1 : texte stable, appui n'importe où pour continuer, monstres deux fois plus petits, icônes de combat colorées par élément. Le moteur gère les armes élémentaires (`el` dans donnees/objets.js), mais aucune n'en a pour l'instant.
- 0.1.2 : onglet Classes dans le Codex (classes débloquées, armes, statistiques, techniques) ; le Bâton de braise n'est plus de Feu et l'Attaque n'est plus colorée (seules les techniques le sont) ; jauges PV, PP et XP chiffrées dans le menu Équipe. Explication des stats (appui dans l'Équipe, aide du Codex). Journal à quêtes repliables, sans les classes. Menus à taille fixe (`modal('grand', …)`). Point de reprise `S.reprise` : une étape interrompue reprend après le dernier événement joué.

- Acte 1 jouable de l'Ancien Orvan à la fête de la lanterne (étapes 1 à 7 de la bible), quête annexe du loup alpha.
- Le Col des Pierres apparaît sur la carte, marqué « prochaine version ».
- Sauvegarde automatique, copie de secours, export/import (Options › Sauvegarde), partie+.
- FR et EN complets, hors ligne, mode test.
- Images définitives : place du village, Kael (+ portrait), loup des brumes, panorama de la fête. Le reste est provisoire (pixel art de la maquette ou cadre nommé).

## Prochaine étape

Le jeu est complet. Reste : les images définitives du final (fil des images), puis la fiche du jeu sur le hub, dans une étape à part sur le dépôt du hub, après les images.
