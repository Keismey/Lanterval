/* Lanterval · Héros, classes et techniques.
   Les noms, âges et descriptions sont dans textes/<langue>/noms.txt (heros.<id>, classe.<id>, tech.<id>).
   Éléments : L Lame, T Terre, F Feu, E Eau, V Vent. L'élément reste attaché au héros quelle que soit sa classe. */

const HEROS = {
  // base : statistiques au niveau 1 ; gain : ce qui s'ajoute à chaque niveau ; armure : armure de départ (tunique sinon)
  kael: { el: 'T', classe: 'guerrier', arme: 'dague',
    base: { hp: 60, pp: 10, atk: 11, mag: 6, def: 7, spd: 10 }, gain: { hp: 8, pp: 2, atk: 2.4, mag: 1, def: 1.4, spd: .7 } },
  mira: { el: 'F', classe: 'mage', arme: 'baton',
    base: { hp: 48, pp: 18, atk: 8, mag: 12, def: 5, spd: 11 }, gain: { hp: 6, pp: 3, atk: 1.2, mag: 2.4, def: 1, spd: .8 } },
  sol: { el: 'E', classe: 'soigneur', arme: 'baton',
    base: { hp: 54, pp: 16, atk: 8, mag: 10, def: 6, spd: 12 }, gain: { hp: 7, pp: 3, atk: 1.2, mag: 2, def: 1.2, spd: .8 } },
  // acte 3 : Nev rejoint dans les Champs brûlés, en Moine
  nev: { el: 'V', classe: 'moine', arme: 'bandes', armure: 'veste',
    base: { hp: 52, pp: 14, atk: 10, mag: 9, def: 6, spd: 14 }, gain: { hp: 7, pp: 2.5, atk: 2, mag: 1.6, def: 1.2, spd: 1 } },
  // invitée : se bat avec l'équipe dans certains combats de quête (['combat', …, { invitee: 'hilde' }]),
  // au niveau de Kael ; elle n'est pas dans le menu Équipe et ne gagne pas d'expérience
  hilde: { el: 'F', classe: 'forgeronne', arme: 'marteau', armure: 'tablier', invite: true,
    base: { hp: 62, pp: 12, atk: 12, mag: 6, def: 8, spd: 9 }, gain: { hp: 8.5, pp: 2, atk: 2.4, mag: 1, def: 1.5, spd: .8 } },
  // acte 4 : Varen, invité après le Pic hurlant (drapeau varen) : il se bat dans tous les combats, sauf les duels
  // et ceux où une autre invitée est là (voir battle dans moteur/combat.js)
  varen: { el: 'V', classe: 'duelliste', arme: 'courbe', armure: 'cuirnoir', invite: true,
    base: { hp: 58, pp: 12, atk: 12, mag: 7, def: 7, spd: 14 }, gain: { hp: 7.5, pp: 2, atk: 2.3, mag: 1.1, def: 1.3, spd: 1 } }
};
// ordre d'affichage dans l'équipe
const ORDRE_HEROS = ['kael', 'mira', 'sol', 'nev'];

/* Éléments (0.9.0) : le héros garde son élément (techniques X et LX), et chaque classe apporte en plus une technique
   d'un élément fixe (sa 3e technique). Changer de classe change donc les faiblesses qu'on peut viser, comme les métiers
   des grands RPG à brise-garde. Affinité : une technique d'élément fixe qui est aussi celui du héros frappe 20 % plus fort.
   Classes alchimiste : objets 50 % plus efficaces (objetsPlus). */
const AFFINITE = 1.2;
const CLASSES = {
  // role : rangement dans le menu Équipe (defense, frappe, magie, soutien) ; mod : multiplicateurs de statistiques ; tech : techniques ; armes : types d'armes portables
  guerrier: { role: 'defense', mod: { hp: 1.2, atk: 1.25, mag: .7, def: 1.1, pp: .6 }, tech: ['frappe', 'provoc', 'fracas'], armes: ['dague', 'epee'] },
  mage: { role: 'magie', mod: { hp: .85, pp: 1.4, atk: .7, mag: 1.35, def: .85 }, tech: ['sort', 'deluge', 'bourrasque'], armes: ['dague', 'baton'] },
  soigneur: { role: 'soutien', mod: { pp: 1.3, atk: .8, mag: 1.15, def: 1.05 }, tech: ['soin', 'soins', 'onde'], armes: ['baton'] },
  chevalier: { role: 'defense', mod: { hp: 1.3, atk: 1.2, def: 1.35, mag: .7, spd: .9, pp: .7 }, tech: ['sacree', 'rempart', 'flamberge'], armes: ['epee'] },
  // acte 2 : débloquées par le cristal d'écume
  // la dague s'ajoute au Moine et au Berserker à l'acte 4, pour la dague ultime de Nev (Fil-de-vent)
  moine: { role: 'frappe', mod: { hp: 1.15, atk: 1.2, spd: 1.1, mag: .6, pp: .7 }, tech: ['rafale', 'meditation', 'vague'], armes: ['poing', 'baton', 'dague'] },
  voleur: { role: 'soutien', mod: { hp: .9, atk: 1.05, def: .9, spd: 1.45, mag: .8, pp: .8 }, tech: ['vol', 'esquive', 'larcin'], armes: ['dague'] },
  barde: { role: 'soutien', mod: { hp: .9, atk: .8, mag: 1.2, pp: 1.3 }, tech: ['courage', 'berceuse', 'apaisement'], armes: ['harpe', 'dague'] },
  // acte 3 : débloquées par le cristal de braise
  berserker: { role: 'frappe', mod: { hp: 1.25, atk: 1.4, def: .8, mag: .5, pp: .6 }, tech: ['furie', 'rage', 'seisme'], armes: ['hache', 'epee', 'dague'] },
  alchimiste: { role: 'soutien', mod: { pp: 1.2, atk: .9, mag: 1.15 }, objetsPlus: 1.5, tech: ['corrosion', 'mixture', 'brulot'], armes: ['dague', 'baton'] },
  invocateur: { role: 'magie', mod: { hp: .85, pp: 1.5, atk: .6, mag: 1.45, def: .85, spd: .9 }, tech: ['invocation', 'offrande', 'ondine'], armes: ['baton', 'harpe'] },
  // acte 4 : débloquées par le cristal d'azur
  sage: { role: 'soutien', mod: { hp: .95, pp: 1.4, atk: .7, mag: 1.35 }, tech: ['priere', 'jugement', 'purification'], armes: ['baton', 'harpe'] },
  ninja: { role: 'frappe', mod: { hp: .95, atk: 1.25, def: .9, spd: 1.4, mag: .9, pp: .8 }, tech: ['kunai', 'ninjutsu', 'katon'], armes: ['dague', 'poing'] },
  lamemage: { role: 'magie', mod: { hp: 1.1, atk: 1.15, mag: 1.15 }, tech: ['tranchesort', 'enchant', 'givrelame'], armes: ['epee', 'dague'] },
  // classes cachées (quêtes annexes)
  rodeur: { role: 'frappe', mod: { hp: .95, atk: 1.15, spd: 1.3, def: .9, pp: .8 }, tech: ['double', 'lynx', 'flechevent'], armes: ['dague', 'arc'], cachee: true },
  // corsaire : vole parfois en frappant, dégâts doublés sur une garde brisée (pirate dans combat.js)
  corsaire: { role: 'frappe', mod: { hp: 1.05, atk: 1.2, spd: 1.15, mag: .7, pp: .8 }, tech: ['abordage', 'vol', 'mitraille'], armes: ['sabre', 'dague'], cachee: true, pirate: true },
  // géomancien : ses sorts prennent l'élément de la région (Terre dans la vallée, Eau sur la côte, Feu à Cendre)
  geomancien: { role: 'magie', mod: { pp: 1.25, atk: .8, mag: 1.3 }, tech: ['terroir', 'eboulement', 'seve'], armes: ['baton'], cachee: true },
  // acte 4 : dragonnier (« L'œuf de wyverne ») ; gardien des souvenirs : la classe des six souvenirs (les quêtes familiales,
  // comptées sur plusieurs parties, noterSouvenirs dans etat.js), pour l'après-fin et la Partie+
  dragonnier: { role: 'frappe', mod: { hp: 1.15, atk: 1.3, def: 1.05, mag: .6, pp: .7 }, tech: ['saut', 'souffle', 'drakfeu'], armes: ['lance', 'epee'], cachee: true },
  souvenirs: { role: 'defense', mod: { hp: 1.3, pp: 1.1, def: 1.3, spd: .9 }, tech: ['rappel', 'sceau', 'souvenir'], armes: ['epee', 'baton', 'harpe', 'dague'], cachee: true },
  // classe d'une invitée (Hilde) : jamais débloquée, absente du Codex et du menu Équipe
  forgeronne: { mod: { hp: 1.2, atk: 1.2, def: 1.2, mag: .7 }, tech: ['marteau', 'trempe'], armes: ['marteau'], invite: true },
  // classe de Varen (invité)
  duelliste: { mod: { hp: 1.15, atk: 1.25, spd: 1.15, mag: .8 }, tech: ['croisee', 'parade'], armes: ['sabre'], invite: true }
};

const TECHNIQUES = {
  // el : X = élément du héros, LX = Lame + élément, Z = élément de la région ; cible : ennemi, tous, allie, allies, soi, hasard2 ; poids : lenteur du tour
  // types : phys, mag, soin, soins, provoc, rempart, scan, meditation (PV et PP du héros), vol (objet ou or),
  //         esquive (évite le prochain coup), courage (Attaque et Magie de l'équipe +25 % pendant 3 actions), sommeil,
  //         rage (Attaque +40 %, Défense −30 % pendant 3 actions), mixture (soigne l'équipe et rend 4 PP),
  //         offrande (le héros donne 15 % de ses PV, l'allié gagne 15 PP),
  //         enchant (l'Attaque du héros prend son élément pendant 3 actions),
  //         saut (le héros disparaît jusqu'à son prochain tour, puis retombe sur sa cible, même en l'air),
  //         rappel (le héros refait la dernière technique d'un allié, avec l'élément de l'allié, et en paie les PP), sceau (l'équipe subit un tiers de dégâts en moins
  //         pendant les « tours » prochaines actions des monstres)
  // recul : part des PV max que le héros perd en frappant ; corrode : enlève un point de garde même sans faiblesse ;
  // mixte : coup physique qui compte aussi la Magie (moyenne de l'Attaque et de la Magie)
  frappe: { el: 'X', type: 'phys', pow: 1.3, pp: 2, cible: 'ennemi', poids: 1 },
  provoc: { type: 'provoc', pp: 0, cible: 'soi', poids: .8 },
  sort: { el: 'X', type: 'mag', pow: 1.3, pp: 3, cible: 'ennemi', poids: 1 },
  deluge: { el: 'X', type: 'mag', pow: .85, pp: 8, cible: 'tous', poids: 1.4 },
  soin: { type: 'soin', pow: 1.6, pp: 4, cible: 'allie', poids: 1 },
  soins: { type: 'soins', pow: .9, pp: 9, cible: 'allies', poids: 1.3 },
  sacree: { el: 'LX', type: 'phys', pow: 1.5, pp: 4, cible: 'ennemi', poids: 1.1 },
  rempart: { type: 'rempart', pp: 5, cible: 'soi', poids: 1 },
  double: { el: 'L', type: 'phys', pow: .8, pp: 3, cible: 'hasard2', poids: 1 },
  lynx: { type: 'scan', pp: 1, cible: 'ennemi', poids: .5 },
  // coups : nombre de frappes sur la même cible
  rafale: { el: 'X', type: 'phys', pow: .55, coups: 3, pp: 5, cible: 'ennemi', poids: 1.1 },
  meditation: { type: 'meditation', pp: 0, cible: 'soi', poids: 1 },
  vol: { type: 'vol', pp: 2, cible: 'ennemi', poids: .7 },
  esquive: { type: 'esquive', pp: 3, cible: 'soi', poids: .6 },
  courage: { type: 'courage', pp: 6, cible: 'allies', poids: 1 },
  berceuse: { type: 'sommeil', pp: 5, cible: 'ennemi', poids: 1 },
  abordage: { el: 'L', type: 'phys', pow: 1.45, pp: 4, cible: 'ennemi', poids: 1.1 },
  // acte 3
  furie: { el: 'L', type: 'phys', pow: 2.1, pp: 6, cible: 'ennemi', poids: 1.2, recul: .1 },
  rage: { type: 'rage', pp: 4, cible: 'soi', poids: .7 },
  corrosion: { el: 'X', type: 'mag', pow: .9, pp: 5, cible: 'ennemi', poids: 1, corrode: true },
  mixture: { type: 'mixture', pow: .7, pp: 10, cible: 'allies', poids: 1.2 },
  invocation: { el: 'X', type: 'mag', pow: 1.35, pp: 16, cible: 'tous', poids: 1.7 },
  offrande: { type: 'offrande', pp: 0, cible: 'allie', poids: .8 },
  terroir: { el: 'Z', type: 'mag', pow: 1.5, pp: 5, cible: 'ennemi', poids: 1 },
  eboulement: { el: 'Z', type: 'mag', pow: .95, pp: 10, cible: 'tous', poids: 1.3 },
  // acte 4
  priere: { type: 'soins', pow: 1.3, pp: 14, cible: 'allies', poids: 1.3 },
  jugement: { el: 'X', type: 'mag', pow: 1.85, pp: 8, cible: 'ennemi', poids: 1.15 },
  kunai: { el: 'L', type: 'phys', pow: .8, pp: 6, cible: 'tous', poids: 1 },
  ninjutsu: { el: 'X', type: 'phys', pow: 1.3, pp: 6, cible: 'ennemi', poids: .9, corrode: true },
  tranchesort: { el: 'LX', type: 'phys', mixte: true, pow: 1.45, pp: 5, cible: 'ennemi', poids: 1.05 },
  enchant: { type: 'enchant', pp: 4, cible: 'soi', poids: .7 },
  // classes cachées de l'acte 4
  saut: { el: 'LX', type: 'saut', pow: 2.2, pp: 6, cible: 'ennemi', poids: .7 },
  souffle: { el: 'V', type: 'phys', pow: .9, pp: 7, cible: 'tous', poids: 1.1 },
  // Rappel (0.10.6) : le Gardien refait lui-même la dernière technique d'un allié, avec l'élément de cet allié, ses propres
  // statistiques, et il en paie les PP ; Souvenir : el C = la faiblesse de la cible déjà notée au Codex (neutre sinon)
  rappel: { type: 'rappel', pp: 0, cible: 'allie', poids: 1 },
  souvenir: { el: 'C', type: 'phys', mixte: true, pow: 1.35, pp: 6, cible: 'ennemi', poids: 1 },
  sceau: { type: 'sceau', pp: 10, cible: 'allies', poids: 1, tours: 4 },
  // Hilde (invitée)
  marteau: { el: 'L', type: 'phys', pow: 1.6, pp: 4, cible: 'ennemi', poids: 1.1, corrode: true },
  trempe: { type: 'rempart', pp: 5, cible: 'soi', poids: 1 },
  // Varen (invité)
  croisee: { el: 'L', type: 'phys', pow: .85, coups: 2, pp: 4, cible: 'ennemi', poids: 1 },
  parade: { type: 'esquive', pp: 3, cible: 'soi', poids: .6 }
};
// 3es techniques des classes (0.9.0) : un élément fixe, ou un soutien (purge : retire poison, brûlure et torpeur)
Object.assign(TECHNIQUES, {
  fracas: { el: 'T', type: 'phys', pow: 1.25, pp: 4, cible: 'ennemi', poids: 1 },
  bourrasque: { el: 'V', type: 'mag', pow: 1.2, pp: 4, cible: 'ennemi', poids: 1 },
  onde: { el: 'E', type: 'mag', pow: 1.1, pp: 3, cible: 'ennemi', poids: 1 },
  flamberge: { el: 'F', type: 'phys', pow: 1.35, pp: 5, cible: 'ennemi', poids: 1.1 },
  vague: { el: 'E', type: 'phys', pow: 1.3, pp: 5, cible: 'ennemi', poids: 1 },
  // larcin : frappe et tente un vol (comme le Corsaire)
  larcin: { el: 'L', type: 'phys', pow: 1.1, pp: 3, cible: 'ennemi', poids: .9, larcin: true },
  apaisement: { type: 'purge', pow: .5, pp: 7, cible: 'allies', poids: 1 },
  seisme: { el: 'T', type: 'phys', pow: .85, pp: 9, cible: 'tous', poids: 1.3 },
  brulot: { el: 'F', type: 'mag', pow: 1.25, pp: 5, cible: 'ennemi', poids: 1 },
  ondine: { el: 'E', type: 'mag', pow: 1, pp: 12, cible: 'tous', poids: 1.5 },
  purification: { type: 'purge', pow: 1, pp: 9, cible: 'allies', poids: 1.1 },
  katon: { el: 'F', type: 'phys', pow: 1.4, pp: 6, cible: 'ennemi', poids: .9 },
  givrelame: { el: 'E', type: 'phys', mixte: true, pow: 1.4, pp: 5, cible: 'ennemi', poids: 1 },
  flechevent: { el: 'V', type: 'phys', pow: 1.35, pp: 4, cible: 'ennemi', poids: 1 },
  mitraille: { el: 'F', type: 'phys', pow: .75, pp: 8, cible: 'tous', poids: 1.2 },
  seve: { type: 'soins', pow: .8, pp: 9, cible: 'allies', poids: 1.2 },
  drakfeu: { el: 'F', type: 'phys', pow: 1.45, pp: 6, cible: 'ennemi', poids: 1.1 }
});
// niveau conseillé à chaque étape de la quête principale (rattrapage d'expérience, voir multXP dans combat.js)
const NIVEAU_ETAPE = {
  'a1.e1': 1, 'a1.e2': 2, 'a1.e3': 2, 'a1.e4': 3, 'a1.e5': 4, 'a1.e6': 5, 'a1.e7': 5, 'a1.e8': 7, 'a1.e9': 8, 'a1.e10': 8,
  'a2.e1': 9, 'a2.e2': 10, 'a2.e3': 11, 'a2.e4': 12, 'a2.e5': 13, 'a2.e6': 13, 'a2.e7': 14, 'a2.e8': 14,
  'a3.e1': 15, 'a3.e2': 16, 'a3.e3': 17, 'a3.e4': 17, 'a3.e5': 18, 'a3.e6': 18, 'a3.e7': 19, 'a3.e8': 20, 'a3.e9': 21, 'a3.e10': 21,
  'a4.e1': 22, 'a4.e2': 23, 'a4.e3': 24, 'a4.e4': 25, 'a4.e5': 26, 'a4.e6': 28, 'a4.e7': 28, 'a4.e8': 29, 'a4.e9': 30, 'a4.e10': 31
};
// élément de chaque région (techniques du Géomancien)
const ELEMENT_REGION = { vallee: 'T', cote: 'E', cendre: 'F', vents: 'V' };
