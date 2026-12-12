/* Lanterval · Quêtes annexes. Les textes sont dans textes/<langue>/annexes.txt.
   donneur : personnage du village marqué d'un « ! » bleu ; ouvre : quand la quête devient disponible.
   offre : ce qui se passe quand on parle au donneur (un choix dont la réponse « non » ne lance pas la quête).
   etapes : comme celles de la quête principale (voir acte1.js). Une quête annexe ne bloque jamais l'histoire.
   Une étape attend sans « ! » tant que son lieu n'est pas ouvert, ou que sa condition si n'est pas remplie
   (« drapeau acte3 » : la suite se joue à l'acte 3 ; « drapeau acte4 » : elle attend l'acte 4).
   saute : condition qui fait passer l'étape toute seule (« objet oeuf » : l'œuf est déjà dans le sac).
   parmi : une étape en morceaux qui se jouent dans l'ordre qu'on veut (chacun son lieu, ses événements, ses textes
   <quête>.e<n>.m<k>.titre et .bouton) ; l'étape est finie quand tous ses morceaux le sont (les larmes de l'Œil).
   Le donneur peut afficher sous son nom ce qu'il attend : texte <quête>.e<n>.sous (ce que cherche Fennel). */

const ANNEXES = {
  loup: {
    donneur: 'brann', ouvre: 'fini a1.e2',
    offre: [
      ['choix', 'loup.offre', { oui: [['message', 'loup.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'foret', evenements: [
        ['dialogue', 'loup.e1.piste'],
        ['panorama', 'pano.loup-alpha'],
        ['dialogue', 'loup.e1.ravin'],
        ['combat', 'loup alpha'],
        ['decor'],
        ['gagne', 'croc'],
        ['dialogue', 'loup.e1.fin'],
        ['message', 'loup.e1.message']
      ] },
      { lieu: 'brann', evenements: [
        ['perd', 'croc'],
        ['classes', 'rodeur'],
        ['gagne', 'arc, 40 or'],
        ['dialogue', 'loup.e2.scene']
      ] }
    ]
  },

  // 2. La graine-lanterne (Pia). Une étape par région : la suite aux actes 3 et 4.
  graine: {
    donneur: 'pia', ouvre: 'fini a1.e7',
    offre: [
      ['choix', 'graine.offre', { oui: [['gagne', 'graine'], ['message', 'graine.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'lanternes', evenements: [
        ['dialogue', 'graine.e1.arroser'],
        ['combat', 'follet follet follet'],
        ['perd', 'graine'],
        ['gagne', 'pousse'],
        ['dialogue', 'graine.e1.fin'],
        ['message', 'graine.e1.message']
      ] },
      // acte 3 : la cendre chaude des Champs brûlés
      { lieu: 'champs', si: 'drapeau acte3', evenements: [
        ['dialogue', 'graine.e2.cendre'],
        ['combat', 'chien chien salamandre'],
        ['perd', 'pousse'],
        ['gagne', 'bourgeon'],
        ['dialogue', 'graine.e2.fin'],
        ['message', 'graine.e2.message']
      ] },
      // acte 4 : le vent du Pont des Nuées ouvre la fleur, puis Pia la plante au pied de la lanterne
      { lieu: 'pont', si: 'drapeau acte4', evenements: [
        ['dialogue', 'graine.e3.vent'],
        ['combat', 'sylphe sylphe sylphe'],
        ['perd', 'bourgeon'],
        ['gagne', 'fleurie'],
        ['dialogue', 'graine.e3.fin'],
        ['message', 'graine.e3.message']
      ] },
      { lieu: 'pia', evenements: [
        ['perd', 'fleurie'],
        ['panorama', 'pano.fleur'],
        ['dialogue', 'graine.e4.lanterne'],
        ['decor'],
        ['gagne', 'fleur'],
        ['dialogue', 'graine.e4.fin']
      ] }
    ]
  },

  // 3. Le carnet du chasseur (Roxane). Une bête redoutable par région ; Roxane paie chaque preuve.
  // Roxane suit l'équipe : auberge de Lanterval, puis de Salvent (voir donnees/monde.js).
  chasse: {
    donneur: 'roxane', ouvre: 'fini a1.e7',
    offre: [
      ['choix', 'chasse.offre', { oui: [['message', 'chasse.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'col', evenements: [
        ['dialogue', 'chasse.e1.traque'],
        ['combat', 'sanglier', { boss: true }],
        ['gagne', 'defense'],
        ['dialogue', 'chasse.e1.fin'],
        ['message', 'chasse.e1.message']
      ] },
      { lieu: 'roxane', evenements: [
        ['perd', 'defense'],
        ['gagne', '100 or'],
        ['dialogue', 'chasse.e2.scene'],
        ['message', 'chasse.e2.message']
      ] },
      { lieu: 'lanternes.c', evenements: [
        ['dialogue', 'chasse.e3.traque'],
        ['combat', 'anguille', { boss: true }],
        ['gagne', 'ecaille-orage'],
        ['dialogue', 'chasse.e3.fin'],
        ['message', 'chasse.e3.message']
      ] },
      { lieu: 'roxane', evenements: [
        ['perd', 'ecaille-orage'],
        ['gagne', '200 or'],
        ['dialogue', 'chasse.e4.scene'],
        ['message', 'chasse.e4.message']
      ] },
      // acte 3 : la Salamandre reine, côté ferme brûlée des Champs brûlés ; Roxane attend à Forgecendre
      { lieu: 'champs.c', si: 'drapeau acte3', evenements: [
        ['dialogue', 'chasse.e5.traque'],
        ['combat', 'salamandre salreine salamandre', { boss: true }],
        ['gagne', 'peau-salamandre'],
        ['dialogue', 'chasse.e5.fin'],
        ['message', 'chasse.e5.message']
      ] },
      { lieu: 'roxane', evenements: [
        ['perd', 'peau-salamandre'],
        ['gagne', '300 or'],
        ['dialogue', 'chasse.e6.scene'],
        ['message', 'chasse.e6.message']
      ] },
      // acte 4 : le Roc ailé du Pont des Nuées ; Roxane attend à Aerie
      { lieu: 'pont', si: 'drapeau acte4', evenements: [
        ['dialogue', 'chasse.e7.traque'],
        ['combat', 'rocaile', { boss: true, conseil: 'chasse.e7.conseil' }],
        ['gagne', 'serre-roc'],
        ['dialogue', 'chasse.e7.fin'],
        ['message', 'chasse.e7.message']
      ] },
      { lieu: 'roxane', si: 'fini a4.e2', evenements: [
        ['perd', 'serre-roc'],
        ['dialogue', 'chasse.e8.scene'],
        ['gagne', 'traqueur, 400 or'],
        ['dialogue', 'chasse.e8.fin']
      ] }
    ]
  },

  // 4. Le colporteur (Fennel). Une chaîne de trocs d'un village à l'autre ; Fennel suit l'équipe.
  colporteur: {
    donneur: 'fennel', ouvre: 'fini a1.e2',
    offre: [
      ['choix', 'colporteur.offre', { oui: [['message', 'colporteur.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'berthe', evenements: [
        ['dialogue', 'colporteur.e1.scene'],
        ['gagne', 'miel'],
        ['message', 'colporteur.e1.message']
      ] },
      { lieu: 'fennel', evenements: [
        ['perd', 'miel'],
        ['gagne', 'boussole'],
        ['dialogue', 'colporteur.e2.scene'],
        ['message', 'colporteur.e2.message']
      ] },
      { lieu: 'loic', evenements: [
        ['perd', 'boussole'],
        ['gagne', 'perle-grise'],
        ['dialogue', 'colporteur.e3.scene'],
        ['message', 'colporteur.e3.message']
      ] },
      { lieu: 'fennel', evenements: [
        ['perd', 'perle-grise'],
        ['gagne', 'corne-brume'],
        ['dialogue', 'colporteur.e4.scene'],
        ['message', 'colporteur.e4.message']
      ] },
      // acte 3 : Dorn, le vieux mineur aveugle, troque la corne de brume contre un lingot d'étoile
      { lieu: 'dorn', si: 'drapeau acte3 et fini a3.e2', evenements: [
        ['perd', 'corne-brume'],
        ['gagne', 'lingot'],
        ['dialogue', 'colporteur.e5.scene'],
        ['message', 'colporteur.e5.message']
      ] },
      { lieu: 'fennel', evenements: [
        ['perd', 'lingot'],
        ['gagne', 'plume-roc'],
        ['dialogue', 'colporteur.e6.scene'],
        ['message', 'colporteur.e6.message']
      ] },
      // acte 4 : à Aerie, Ilse tisse la plume de roc en Cape des quatre vents
      { lieu: 'ilse', si: 'drapeau acte4 et fini a4.e2', evenements: [
        ['dialogue', 'colporteur.e7.scene'],
        ['perd', 'plume-roc'],
        ['gagne', 'cape4'],
        ['dialogue', 'colporteur.e7.fin']
      ] }
    ]
  },

  // ---------- Carrière effondrée (acte 1, entre la fête et le col) ----------
  // Trois quêtes qui s'enchaînent : la chèvre de Tilo ouvre la carrière ; en la ramenant, Hilde et Brann lancent
  // les deux autres (événement lance), qui se jouent dans la même descente. Tout reste dans la vallée, avant le verrou.

  // 4b. La chèvre de Tilo : la faille de l'éboulis, la carrière, la pioche de l'Ordre
  chevre: {
    donneur: 'tilo', ouvre: 'fini a1.e7',
    offre: [
      ['choix', 'chevre.offre', { oui: [['message', 'chevre.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'carriere.e', evenements: [
        ['dialogue', 'chevre.e1.eboulis'],
        ['combat', 'cloporte cloporte'],
        ['panorama', 'pano.chevre'],
        ['dialogue', 'chevre.e1.faille'],
        ['decor'],
        ['traversee', 'carriere.f', { milieu: [
          ['dialogue', 'chevre.e1.galerie'],
          ['combat', 'taupe araignee'],
          ['dialogue', 'chevre.e1.galerie.fin']
        ] }],
        ['dialogue', 'chevre.e1.camp'],
        ['gagne', 'chevre, pioche'],
        ['dialogue', 'chevre.e1.toile'],
        ['message', 'chevre.e1.message']
      ] },
      { lieu: 'tilo', evenements: [
        ['perd', 'chevre'],
        ['dialogue', 'chevre.e2.retrouvailles'],
        ['gagne', '40 or, 2 tonique'],
        ['dialogue', 'chevre.e2.hilde'],
        ['lance', 'fer'],
        ['dialogue', 'chevre.e2.brann'],
        ['lance', 'gronde'],
        ['message', 'chevre.e2.message']
      ] }
    ]
  },

  // 4c. Le fer gris de Hilde : trois filons, dans l'ordre qu'on veut ; le dernier est derrière la toile
  fer: {
    donneur: 'hilde', ouvre: 'annexe chevre 3',
    offre: [
      ['choix', 'fer.offre', { oui: [['message', 'fer.message']], non: [['stop']] }]
    ],
    etapes: [
      { parmi: [
        { lieu: 'carriere.e', evenements: [
          ['dialogue', 'fer.e1.m1.filon'],
          ['combat', 'cloporte taupe'],
          ['dialogue', 'fer.e1.m1.fin'],
          ['message', 'fer.e1.m1.message']
        ] },
        { lieu: 'carriere.f', evenements: [
          ['dialogue', 'fer.e1.m2.filon'],
          ['combat', 'taupe taupe araignee'],
          ['dialogue', 'fer.e1.m2.fin'],
          ['message', 'fer.e1.m2.message']
        ] },
        { lieu: 'carriere.f', si: 'drapeau toile', evenements: [
          ['dialogue', 'fer.e1.m3.filon'],
          ['message', 'fer.e1.m3.message']
        ] }
      ] },
      { lieu: 'hilde', evenements: [
        ['dialogue', 'fer.e2.forge'],
        ['gagne', 'fergris'],
        ['dialogue', 'fer.e2.fin']
      ] }
    ]
  },

  // 4d. Ce qui gronde sous la roche (Brann) : la Tisseuse de pierre ; Mira brûle sa toile (la carrière passe « libre »)
  gronde: {
    donneur: 'brann', ouvre: 'annexe chevre 3',
    offre: [
      ['choix', 'gronde.offre', { oui: [['message', 'gronde.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'carriere.f', evenements: [
        ['dialogue', 'gronde.e1.toile'],
        ['panorama', 'pano.tisseuse'],
        ['dialogue', 'gronde.e1.tisseuse'],
        ['combat', 'araignee tisseuse araignee', { boss: true, conseil: 'gronde.e1.conseil' }],
        ['panorama', 'pano.toile-feu'],
        ['dialogue', 'gronde.e1.feu'],
        ['drapeau', 'toile'],
        ['decor'],
        ['dialogue', 'gronde.e1.galerie'],
        ['message', 'gronde.e1.message']
      ] },
      { lieu: 'brann', evenements: [
        ['perd', 'pioche'],
        ['dialogue', 'gronde.e2.pioche'],
        ['gagne', 'soieroche, 70 or'],
        ['dialogue', 'gronde.e2.fin']
      ] }
    ]
  },

  // ---------- Côte de Salvent ----------
  // 5. Le navire oublié (Rosal, classe Corsaire)
  navire: {
    donneur: 'rosal', ouvre: 'fini a2.e2',
    offre: [
      ['choix', 'navire.offre', { oui: [['message', 'navire.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'epave.c', evenements: [
        ['dialogue', 'navire.e1.cales'],
        ['combat', 'noye noye'],
        ['gagne', 'journal-salicorne'],
        ['dialogue', 'navire.e1.journal'],
        ['message', 'navire.e1.message']
      ] },
      { lieu: 'phare.c', evenements: [
        ['dialogue', 'navire.e2.crique'],
        ['combat', 'soldat bosco soldat', { boss: true }],
        ['decor'],
        ['dialogue', 'navire.e2.fin'],
        ['message', 'navire.e2.message']
      ] },
      { lieu: 'rosal', evenements: [
        ['perd', 'journal-salicorne'],
        ['panorama', 'pano.rosal'],
        ['dialogue', 'navire.e3.barre'],
        ['decor'],
        ['classes', 'corsaire'],
        ['gagne', 'sabre, 70 or'],
        ['dialogue', 'navire.e3.scene']
      ] }
    ]
  },

  // 7. Les prix perdus (Gaspard, le marchand de Salvent)
  prix: {
    donneur: 'gaspard', ouvre: 'fini a2.e2',
    offre: [
      ['choix', 'prix.offre', { oui: [['message', 'prix.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'marais', evenements: [
        ['dialogue', 'prix.e1.pages'],
        ['combat', 'crabe crabe'],
        ['gagne', 'pages-registre'],
        ['dialogue', 'prix.e1.pie'],
        ['message', 'prix.e1.message']
      ] },
      { lieu: 'lanternes', evenements: [
        ['dialogue', 'prix.e2.nid'],
        ['combat', 'pie', { boss: true }],
        ['decor'],
        ['perd', 'pages-registre'],
        ['gagne', 'registre'],
        ['dialogue', 'prix.e2.fin'],
        ['message', 'prix.e2.message']
      ] },
      { lieu: 'gaspard', evenements: [
        ['perd', 'registre'],
        ['dialogue', 'prix.e3.scene']
      ] }
    ]
  },

  // 6. La berceuse (Maëlle ; Sol et Naïa). La boîte se trouve à l'acte 2, Hilde la répare à l'acte 3,
  // puis Sol la rend à Naïa (dès l'acte 3, comme prévu dans l'onglet Rythme de la bible).
  berceuse: {
    donneur: 'maelle', ouvre: 'fini a2.e8',
    offre: [
      ['choix', 'berceuse.offre', { oui: [['message', 'berceuse.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'epave.c', evenements: [
        ['dialogue', 'berceuse.e1.cabine'],
        ['combat', 'poisson poisson poisson'],
        ['gagne', 'boite'],
        ['dialogue', 'berceuse.e1.boite'],
        ['message', 'berceuse.e1.message']
      ] },
      // acte 3 : Hilde répare la boîte à Forgecendre
      { lieu: 'hilde', si: 'drapeau acte3 et fini a3.e2', evenements: [
        ['dialogue', 'berceuse.e2.scene'],
        ['perd', 'boite'],
        ['gagne', 'boite-reparee'],
        ['dialogue', 'berceuse.e2.fin'],
        ['message', 'berceuse.e2.message']
      ] },
      { lieu: 'naia', evenements: [
        ['dialogue', 'berceuse.e3.quai'],
        ['perd', 'boite-reparee'],
        ['panorama', 'pano.berceuse'],
        ['dialogue', 'berceuse.e3.chant'],
        ['decor'],
        ['gagne', 'marees'],
        ['dialogue', 'berceuse.e3.fin']
      ] }
    ]
  },

  // ---------- Plaines de Cendre ----------
  // 8. La pierre qui chante (Dorn, classe Géomancien). La pierre se cherche sous le rocher fendu du Col.
  pierre: {
    donneur: 'dorn', ouvre: 'fini a3.e2',
    offre: [
      ['choix', 'pierre.offre', { oui: [['message', 'pierre.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'col', evenements: [
        ['dialogue', 'pierre.e1.rocher'],
        ['combat', 'statue statue'],
        ['gagne', 'pierre'],
        ['dialogue', 'pierre.e1.fin'],
        ['message', 'pierre.e1.message']
      ] },
      { lieu: 'mines', evenements: [
        ['dialogue', 'pierre.e2.ecoute'],
        ['combat', 'tellure', { boss: true }],
        ['panorama', 'pano.veine'],
        ['dialogue', 'pierre.e2.veine'],
        ['decor'],
        ['gagne', 'cristal-chantant'],
        ['message', 'pierre.e2.message']
      ] },
      { lieu: 'dorn', evenements: [
        ['perd', 'pierre, cristal-chantant'],
        ['dialogue', 'pierre.e3.scene'],
        ['classes', 'geomancien'],
        ['gagne', 'dorn'],
        ['dialogue', 'pierre.e3.fin']
      ] }
    ]
  },

  // 9. Le premier moule (Hilde ; Mira et Hilde). Hilde se bat avec l'équipe (invitee) dans les deux combats.
  moule: {
    donneur: 'hilde', ouvre: 'fini a3.e10',
    offre: [
      ['choix', 'moule.offre', { oui: [['message', 'moule.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'mines.g', evenements: [
        ['dialogue', 'moule.e1.porte'],
        ['dialogue', 'moule.e1.salle'],
        ['combat', 'gardien gardien', { boss: true, invitee: 'hilde', conseil: 'moule.e1.conseil' }],
        ['gagne', 'moule'],
        ['dialogue', 'moule.e1.fin'],
        ['message', 'moule.e1.message']
      ] },
      { lieu: 'volcan.c', evenements: [
        ['dialogue', 'moule.e2.bord'],
        ['combat', 'esprit lezard esprit', { invitee: 'hilde' }],
        ['perd', 'moule'],
        ['gagne', 'metal-ardent'],
        ['dialogue', 'moule.e2.fin'],
        ['message', 'moule.e2.message']
      ] },
      { lieu: 'hilde', evenements: [
        ['panorama', 'pano.forge'],
        ['dialogue', 'moule.e3.forge'],
        ['perd', 'metal-ardent'],
        ['dialogue', 'moule.e3.arme'],
        ['decor'],
        ['gagne', 'coeurforge'],
        ['dialogue', 'moule.e3.fin']
      ] }
    ]
  },

  // 10. Le carnet d'Aldric (Hilde ; Kael et Aldric). Quatre pages : la garde de l'épée, Brann, la grotte, le col.
  // Finie, elle fait survivre Aldric dans l'épilogue (condition « annexe aldric 4 », acte 4).
  aldric: {
    donneur: 'hilde', ouvre: 'fini a3.e10',
    offre: [
      ['choix', 'aldric.offre', { oui: [['gagne', 'page-aldric'], ['dialogue', 'aldric.page'], ['message', 'aldric.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'brann', evenements: [
        ['dialogue', 'aldric.e1.coffre'],
        ['perd', 'page-aldric'],
        ['gagne', 'pages-aldric2'],
        ['dialogue', 'aldric.e1.page'],
        ['message', 'aldric.e1.message']
      ] },
      { lieu: 'grotte.f', evenements: [
        ['dialogue', 'aldric.e2.cristal'],
        ['combat', 'brume brume brume'],
        ['perd', 'pages-aldric2'],
        ['gagne', 'pages-aldric3'],
        ['dialogue', 'aldric.e2.page'],
        ['message', 'aldric.e2.message']
      ] },
      { lieu: 'col.s', evenements: [
        ['dialogue', 'aldric.e3.pierre'],
        ['combat', 'sentinelle automate sentinelle'],
        ['dialogue', 'aldric.e3.page'],
        ['perd', 'pages-aldric3'],
        ['gagne', 'carnet-aldric'],
        ['panorama', 'pano.carnet'],
        ['dialogue', 'aldric.e3.carnet'],
        ['decor'],
        ['gagne', 'bouclier'],
        ['dialogue', 'aldric.e3.fin']
      ] }
    ]
  },

  // 11. Les mineurs disparus (Tobi). La galerie profonde des Mines rouges débouche sur les Champs brûlés.
  mineurs: {
    donneur: 'tobi', ouvre: 'fini a3.e6',
    offre: [
      ['choix', 'mineurs.offre', { oui: [['message', 'mineurs.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'mines.g', evenements: [
        ['dialogue', 'mineurs.e1.galerie'],
        ['combat', 'ver ver ver'],
        ['gagne', 'casque-mineur'],
        ['dialogue', 'mineurs.e1.fin'],
        ['message', 'mineurs.e1.message']
      ] },
      { lieu: 'champs.c', evenements: [
        ['dialogue', 'mineurs.e2.ferme'],
        ['combat', 'chien scarabee chien'],
        ['dialogue', 'mineurs.e2.fin'],
        ['message', 'mineurs.e2.message']
      ] },
      { lieu: 'tobi', evenements: [
        ['perd', 'casque-mineur'],
        ['panorama', 'pano.ulric'],
        ['dialogue', 'mineurs.e3.scene'],
        ['decor'],
        ['gagne', 'lampe, 140 or'],
        ['dialogue', 'mineurs.e3.fin']
      ] }
    ]
  },

  // ---------- Hauts-Vents ----------
  // 14. Le courrier des falaises (Pell, le facteur en planeur). Les lettres sont sur le Pont des Nuées ;
  // la Plume du facteur arrive tout de suite (voyage direct vers une zone déjà visitée), puis une lettre par village.
  courrier: {
    donneur: 'pell', ouvre: 'fini a4.e2',
    offre: [
      ['choix', 'courrier.offre', { oui: [['message', 'courrier.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'pont', evenements: [
        ['dialogue', 'courrier.e1.lettres'],
        ['combat', 'rapace rapace rapace'],
        ['gagne', 'lettres'],
        ['dialogue', 'courrier.e1.pell'],
        ['gagne', 'plume-facteur'],
        ['dialogue', 'courrier.e1.plume'],
        ['message', 'courrier.e1.message']
      ] },
      { lieu: 'brann', evenements: [
        ['dialogue', 'courrier.e2.scene'],
        ['message', 'courrier.e2.message']
      ] },
      { lieu: 'maelle', evenements: [
        ['dialogue', 'courrier.e3.scene'],
        ['message', 'courrier.e3.message']
      ] },
      { lieu: 'dorn', evenements: [
        ['dialogue', 'courrier.e4.scene'],
        ['message', 'courrier.e4.message']
      ] },
      { lieu: 'pell', evenements: [
        ['perd', 'lettres'],
        ['dialogue', 'courrier.e5.scene'],
        ['gagne', '200 or'],
        ['dialogue', 'courrier.e5.fin']
      ] }
    ]
  },

  // 12. L'œuf de wyverne (Ilse, classe Dragonnier). L'œuf chaud se trouve en explorant le Volcan endormi (dès l'acte 3).
  // S'il manque, l'étape du nid brûlant le fait trouver ; elle se saute toute seule quand l'œuf est déjà dans le sac (saute).
  wyverne: {
    donneur: 'ilse', ouvre: 'fini a4.e2',
    offre: [
      ['choix', 'wyverne.offre', { oui: [['message', 'wyverne.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'volcan.c', saute: 'objet oeuf', evenements: [
        ['dialogue', 'wyverne.e1.nid'],
        ['combat', 'lezard lezard lezard'],
        ['gagne', 'oeuf'],
        ['trouve', 'volcan v6'],
        ['dialogue', 'wyverne.e1.fin'],
        ['message', 'wyverne.e1.message']
      ] },
      { lieu: 'pic.b', evenements: [
        ['dialogue', 'wyverne.e2.nid'],
        ['combat', 'wyverne', { boss: true, conseil: 'wyverne.e2.conseil' }],
        ['perd', 'oeuf'],
        ['panorama', 'pano.wyverne'],
        ['dialogue', 'wyverne.e2.eclosion'],
        ['decor'],
        ['message', 'wyverne.e2.message']
      ] },
      { lieu: 'ilse', evenements: [
        ['dialogue', 'wyverne.e3.scene'],
        ['classes', 'dragonnier'],
        ['gagne', 'lanceilse'],
        ['dialogue', 'wyverne.e3.fin']
      ] }
    ]
  },

  // 13. Le cerf-volant (Liss ; Nev et Varen). S'ouvre après le feu de camp, quand Varen se bat avec l'équipe.
  // Le combat des Ruines se joue à deux, Nev et Varen seuls. Récompense : Fil-de-vent, la dague ultime de Nev.
  // Finie (« annexe cerfvolant 5 »), Varen reste à Aerie avec Liss dans l'épilogue (0.5.3).
  cerfvolant: {
    donneur: 'liss', ouvre: 'fini a4.e7',
    offre: [
      ['choix', 'cerfvolant.offre', { oui: [['message', 'cerfvolant.message']], non: [['stop']] }]
    ],
    etapes: [
      { lieu: 'liss', evenements: [
        ['dialogue', 'cerfvolant.e1.grenier'],
        ['gagne', 'cerf-volant-dechire'],
        ['dialogue', 'cerfvolant.e1.rire'],
        ['message', 'cerfvolant.e1.message']
      ] },
      { lieu: 'ruines.p', evenements: [
        ['dialogue', 'cerfvolant.e2.banniere'],
        ['combat', 'spectre prieur spectre', { boss: true, equipe: 'nev', invitee: 'varen', conseil: 'cerfvolant.e2.conseil' }],
        ['perd', 'cerf-volant-dechire'],
        ['gagne', 'cerf-volant'],
        ['dialogue', 'cerfvolant.e2.fin'],
        ['message', 'cerfvolant.e2.message']
      ] },
      { lieu: 'pic.s', evenements: [
        ['dialogue', 'cerfvolant.e3.vent'],
        ['panorama', 'pano.cerfvolant'],
        ['dialogue', 'cerfvolant.e3.ficelle'],
        ['decor'],
        ['message', 'cerfvolant.e3.message']
      ] },
      { lieu: 'liss', evenements: [
        ['si', true, [['panorama', 'pano.liss'], ['dialogue', 'cerfvolant.e4.pardon']]],
        ['gagne', 'fildevent'],
        ['dialogue', 'cerfvolant.e4.fin']
      ] }
    ]
  },

  // 15. Les larmes de l'Œil (Tavor ; épilogue d'Orvan, Éclat de larme). Les quatre larmes se cherchent dans l'ordre
  // qu'on veut (étape parmi) ; chacune a son gardien et montre le souvenir d'un héros.
  // Orvan, monté à Aerie pour le feu de camp, remet la classe (après a4.e7, même si les larmes sont réunies avant).
  larmes: {
    donneur: 'tavor', ouvre: 'fini a4.e4',
    offre: [
      ['choix', 'larmes.offre', { oui: [['message', 'larmes.message']], non: [['stop']] }]
    ],
    etapes: [
      { parmi: [
        { lieu: 'grotte.f', evenements: [
          ['dialogue', 'larmes.e1.m1.lueur'],
          ['combat', 'larmet', { boss: true, conseil: 'larmes.e1.m1.conseil' }],
          ['gagne', 'larme-cristal'],
          ['dialogue', 'larmes.e1.m1.souvenir'],
          ['message', 'larmes.e1.m1.message']
        ] },
        { lieu: 'epave.c', evenements: [
          ['dialogue', 'larmes.e1.m2.lueur'],
          ['combat', 'larmee', { boss: true, conseil: 'larmes.e1.m2.conseil' }],
          ['gagne', 'larme-ecume'],
          ['dialogue', 'larmes.e1.m2.souvenir'],
          ['message', 'larmes.e1.m2.message']
        ] },
        { lieu: 'mines.g', evenements: [
          ['dialogue', 'larmes.e1.m3.lueur'],
          ['combat', 'larmef', { boss: true, conseil: 'larmes.e1.m3.conseil' }],
          ['gagne', 'larme-braise'],
          ['dialogue', 'larmes.e1.m3.souvenir'],
          ['message', 'larmes.e1.m3.message']
        ] },
        { lieu: 'ruines.s', evenements: [
          ['dialogue', 'larmes.e1.m4.lueur'],
          ['combat', 'larmev', { boss: true, conseil: 'larmes.e1.m4.conseil' }],
          ['gagne', 'larme-azur'],
          ['dialogue', 'larmes.e1.m4.souvenir'],
          // Varen n'est là qu'une fois passé du côté de l'équipe (a4.e6)
          ['si', 'drapeau varen', [['dialogue', 'larmes.e1.m4.varen']]],
          ['message', 'larmes.e1.m4.message']
        ] }
      ] },
      { lieu: 'orvan', si: 'fini a4.e7', evenements: [
        ['perd', 'larme-cristal, larme-ecume, larme-braise, larme-azur'],
        ['panorama', 'pano.larmes'],
        ['dialogue', 'larmes.e2.feu'],
        ['dialogue', 'larmes.e2.gardien'],
        ['decor'],
        // 0.10 : la quête est l'épilogue d'Orvan ; le Gardien des souvenirs devient la classe des six souvenirs (Partie+)
        ['gagne', 'eclatlarme'],
        ['dialogue', 'larmes.e2.fin']
      ] }
    ]
  },

  // 16. Les Échos (Garrick, le vieux maître de Roxane, à Aerie). Après la fin (finvue) et le carnet du chasseur fini ;
  // en partie+, la quête est lancée dès le début (partiePlus) et chaque Écho apparaît une fois son original abattu.
  // Chaque Écho laisse une pièce d'équipement unique ; leur force suit le niveau de l'équipe (forceEcho). Quatre Échos dans l'ordre qu'on veut, puis l'Écho du Sans-Nom au Col des Pierres.
  echos: {
    donneur: 'garrick', ouvre: 'finvue et annexe chasse 9',
    offre: [
      ['choix', 'echos.offre', { oui: [['message', 'echos.message']], non: [['stop']] }]
    ],
    etapes: [
      { parmi: [
        { lieu: 'foret', si: 'fini a1.e5', evenements: [
          ['dialogue', 'echos.e1.m1.brume'],
          ['combat', 'echogolem', { boss: true, conseil: 'echos.e1.m1.conseil' }],
          ['gagne', 'pierrecho'],
          ['dialogue', 'echos.e1.m1.fin'],
          ['message', 'echos.e1.m1.message']
        ] },
        { lieu: 'lanternes', si: 'fini a2.e3', evenements: [
          ['dialogue', 'echos.e1.m2.brume'],
          ['combat', 'echovouivre', { boss: true, conseil: 'echos.e1.m2.conseil' }],
          ['gagne', 'ecaillecho'],
          ['dialogue', 'echos.e1.m2.fin'],
          ['message', 'echos.e1.m2.message']
        ] },
        { lieu: 'champs', si: 'fini a3.e5', evenements: [
          ['dialogue', 'echos.e1.m3.brume'],
          ['combat', 'echoforgeur', { boss: true, conseil: 'echos.e1.m3.conseil' }],
          ['gagne', 'lamecho'],
          ['dialogue', 'echos.e1.m3.fin'],
          ['message', 'echos.e1.m3.message']
        ] },
        { lieu: 'pont', si: 'fini a2.e7', evenements: [
          ['dialogue', 'echos.e1.m4.brume'],
          ['combat', 'echoheraut', { boss: true, conseil: 'echos.e1.m4.conseil' }],
          ['gagne', 'manteaucho'],
          ['dialogue', 'echos.e1.m4.fin'],
          ['message', 'echos.e1.m4.message']
        ] }
      ] },
      { lieu: 'col.s', si: 'fini a4.e5', evenements: [
        ['panorama', 'pano.echo'],
        ['dialogue', 'echos.e2.col'],
        ['decor'],
        ['combat', 'echosansnom', { boss: true, conseil: 'echos.e2.conseil' }],
        ['gagne', 'batoncho'],
        ['dialogue', 'echos.e2.fin'],
        ['message', 'echos.e2.message']
      ] },
      { lieu: 'garrick', evenements: [
        ['dialogue', 'echos.e3.retour'],
        ['codex'],
        ['gagne', 'talecho, 2000 or'],
        ['dialogue', 'echos.e3.fin']
      ] }
    ]
  }
};
