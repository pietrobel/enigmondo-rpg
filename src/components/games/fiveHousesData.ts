import { PRNG } from '../../core/prng.ts';
import { LOGIC_LEVELS_PER_GAME, STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';

export interface HouseAssignment {
  number: number; // 1-based index from left to right
  color: string;
  colorHex: string;
  profession: string;
  pet: string;
  drink?: string;
}

export interface FiveHousesLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  houseCount: number; // 3, 4, or 5 houses
  categories: {
    colors: { name: string; hex: string }[];
    professions: string[];
    pets: string[];
    drinks?: string[];
  };
  clues: string[];
  solution: HouseAssignment[];
  initialRevealed?: {
    houseNumber: number;
    attribute: 'color' | 'profession' | 'pet' | 'drink';
    value: string;
  }[];
  mysteryQuestion: string;
  mysteryAnswer: string;
  ruleExplanationItalian: string;
  hintItalian: string;
}

export const HANDCRAFTED_FIVE_HOUSES_LEVELS: FiveHousesLevel[] = [
  // Level 1: 3 Houses, Colors & Professions (Facile)
  {
    id: 'houses_1_tre_case_base',
    nameItalian: 'Il Vicolo dei Tre Artigiani',
    loreItalian: 'Lungo la via principale di Pente Oikiai sorgono tre case dipinte con i colori primari. Deduci chi abita in ciascuna.',
    difficulty: 'Facile',
    houseCount: 3,
    categories: {
      colors: [
        { name: 'Rossa', hex: '#ef4444' },
        { name: 'Blu', hex: '#3b82f6' },
        { name: 'Verde', hex: '#10b981' },
      ],
      professions: ['Fabbro', 'Alchimista', 'Botanico'],
      pets: ['Gufo', 'Lince', 'Falco'],
    },
    clues: [
      'Il Fabbro abita nella casa numero 1.',
      'La casa Rossa è subito a sinistra della casa Verde.',
      'L\'Alchimista vive nella casa Rossa e accudisce la Lince.',
      'Il Botanico si prende cura del Gufo.',
    ],
    initialRevealed: [
      { houseNumber: 1, attribute: 'profession', value: 'Fabbro' },
    ],
    solution: [
      { number: 1, color: 'Blu', colorHex: '#3b82f6', profession: 'Fabbro', pet: 'Falco' },
      { number: 2, color: 'Rossa', colorHex: '#ef4444', profession: 'Alchimista', pet: 'Lince' },
      { number: 3, color: 'Verde', colorHex: '#10b981', profession: 'Botanico', pet: 'Gufo' },
    ],
    mysteryQuestion: 'Di che colore è la prima casa, dove abita il Fabbro?',
    mysteryAnswer: 'Blu',
    ruleExplanationItalian: 'Dato che la Rossa è a sinistra della Verde e ci sono 3 case, la Rossa è la #2 e la Verde la #3. Rimane la #1 che è Blu.',
    hintItalian: 'Se la casa Rossa è a sinistra della Verde, possono essere solo le case 2 e 3.',
  },

  // Level 2: 3 Houses, Animali e Mestieri
  {
    id: 'houses_2_animali_sapienti',
    nameItalian: 'La Terrazza degli Animali Sacri',
    loreItalian: 'Tre saggi si affacciano sulla piazza con i loro animali totemici. Scopri chi alleva la Lince reale.',
    difficulty: 'Facile',
    houseCount: 3,
    categories: {
      colors: [
        { name: 'Oro', hex: '#f59e0b' },
        { name: 'Bianca', hex: '#e2e8f0' },
        { name: 'Viola', hex: '#8b5cf6' },
      ],
      professions: ['Filosofo', 'Astronomo', 'Scultore'],
      pets: ['Delfino', 'Lince', 'Aquila'],
    },
    clues: [
      'La casa Viola si trova all\'estrema destra (#3).',
      'L\'Astronomo abita nella casa Bianca.',
      'Il Filosofo possiede l\'Aquila.',
      'La casa Bianca è al centro (#2).',
      'Il Delfino nuota nella casa centrale (#2) insieme all\'Astronomo.',
    ],
    solution: [
      { number: 1, color: 'Oro', colorHex: '#f59e0b', profession: 'Filosofo', pet: 'Aquila' },
      { number: 2, color: 'Bianca', colorHex: '#e2e8f0', profession: 'Astronomo', pet: 'Delfino' },
      { number: 3, color: 'Viola', colorHex: '#8b5cf6', profession: 'Scultore', pet: 'Lince' },
    ],
    mysteryQuestion: 'Quale saggio accudisce la Lince nella casa Viola?',
    mysteryAnswer: 'Scultore',
    ruleExplanationItalian: 'La casa #2 è Bianca (Astronomo). La #3 è Viola. Resta la #1 che è Oro (Filosofo con Aquila). Quindi lo Scultore è nella #3 con la Lince.',
    hintItalian: 'Se la casa Bianca è la #2 e la Viola è la #3, la casa #1 deve essere Oro.',
  },

  // Level 3: 3 Houses, Bevande e Colori
  {
    id: 'houses_3_bevande',
    nameItalian: 'Il Trivio delle Fonti',
    loreItalian: 'Tre sacerdoti offrono bevande diverse agli dei della Polis.',
    difficulty: 'Facile',
    houseCount: 3,
    categories: {
      colors: [
        { name: 'Smeraldo', hex: '#059669' },
        { name: 'Zaffiro', hex: '#2563eb' },
        { name: 'Rubino', hex: '#dc2626' },
      ],
      professions: ['Sacerdote', 'Musico', 'Geometra'],
      pets: ['Cervo', 'Cigno', 'Volpe'],
    },
    clues: [
      'Il Musico vive nella casa Rubino.',
      'La casa Zaffiro è a sinistra della casa Smeraldo.',
      'Il Cervo appartiene al Geometra nella casa Zaffiro.',
      'Il Geometra vive nella casa numero 1.',
      'Il Cigno vive nella casa Smeraldo.',
    ],
    solution: [
      { number: 1, color: 'Zaffiro', colorHex: '#2563eb', profession: 'Geometra', pet: 'Cervo' },
      { number: 2, color: 'Smeraldo', colorHex: '#059669', profession: 'Sacerdote', pet: 'Cigno' },
      { number: 3, color: 'Rubino', colorHex: '#dc2626', profession: 'Musico', pet: 'Volpe' },
    ],
    mysteryQuestion: 'Chi vive nella casa Smeraldo (#2) con il Cigno?',
    mysteryAnswer: 'Sacerdote',
    ruleExplanationItalian: 'Geometra è in #1. Se Zaffiro è a sinistra di Smeraldo e Musico è Rubino, #1 è Zaffiro, #2 è Smeraldo e #3 è Rubino.',
    hintItalian: 'Il Geometra è nella casa 1. La casa Zaffiro è a sinistra dello Smeraldo, quindi casa 1 è Zaffiro!',
  },

  // Level 4: 4 Houses, 3 Attributi (Medio)
  {
    id: 'houses_4_quattro_case_base',
    nameItalian: 'La Strada delle Quattro Porte',
    loreItalian: 'Quattro case affiancate sulle pendici della collina logica. I quattro residenti hanno ciascuno una gemma, un animale e un mestiere.',
    difficulty: 'Medio',
    houseCount: 4,
    categories: {
      colors: [
        { name: 'Gialla', hex: '#eab308' },
        { name: 'Blu', hex: '#3b82f6' },
        { name: 'Rossa', hex: '#ef4444' },
        { name: 'Verde', hex: '#10b981' },
      ],
      professions: ['Alchimista', 'Fabbro', 'Botanico', 'Mercante'],
      pets: ['Volpe', 'Gufo', 'Lince', 'Falco'],
    },
    clues: [
      'L\'Alchimista vive nella casa Rossa.',
      'Il proprietario della casa Verde possiede una Lince.',
      'La casa Verde è immediatamente a destra della casa Rossa.',
      'Il Fabbro abita nella casa Blu all\'estrema sinistra (#1).',
      'Il Mercante ha una Volpe.',
      'La persona che abita accanto al Fabbro ha un Gufo.',
    ],
    solution: [
      { number: 1, color: 'Blu', colorHex: '#3b82f6', profession: 'Fabbro', pet: 'Falco' },
      { number: 2, color: 'Rossa', colorHex: '#ef4444', profession: 'Alchimista', pet: 'Gufo' },
      { number: 3, color: 'Verde', colorHex: '#10b981', profession: 'Botanico', pet: 'Lince' },
      { number: 4, color: 'Gialla', colorHex: '#eab308', profession: 'Mercante', pet: 'Volpe' },
    ],
    mysteryQuestion: 'Quale animale vive nella casa #1 con il Fabbro?',
    mysteryAnswer: 'Falco',
    ruleExplanationItalian: 'Fabbro in casa 1 (Blu). Rossa è a sinistra di Verde: sono le case 2 e 3. Casa 4 è Gialla (Mercante con Volpe). Alchimista è in casa 2 con il Gufo.',
    hintItalian: 'Fabbro è in #1 (Blu). La coppia Rossa-Verde può occupare solo le posizioni 2 e 3.',
  },

  // Level 5: 4 Houses, Astronomi e Strumenti
  {
    id: 'houses_5_astronomia',
    nameItalian: 'Il Quadrilatero dei Navigatori',
    loreItalian: 'Quattro osservatori astronomici allineati con i punti cardinali.',
    difficulty: 'Medio',
    houseCount: 4,
    categories: {
      colors: [
        { name: 'Azzurra', hex: '#38bdf8' },
        { name: 'Porpora', hex: '#a855f7' },
        { name: 'Arancione', hex: '#f97316' },
        { name: 'Argentea', hex: '#cbd5e1' },
      ],
      professions: ['Cartografo', 'Timoniere', 'Astrologo', 'Marinaio'],
      pets: ['Gabbiano', 'Foca', 'Pellicano', 'Delfino'],
    },
    clues: [
      'Il Timoniere vive nella casa Porpora e viaggia con la Foca.',
      'La casa Argentea è la numero 4.',
      'L\'Astrologo possiede un Pellicano e vive accanto al Timoniere.',
      'Il Cartografo abita nella prima casa (#1).',
      'La casa Azzurra è a sinistra della casa Arancione.',
      'Il Marinaio possiede un Delfino.',
    ],
    solution: [
      { number: 1, color: 'Azzurra', colorHex: '#38bdf8', profession: 'Cartografo', pet: 'Gabbiano' },
      { number: 2, color: 'Arancione', colorHex: '#f97316', profession: 'Astrologo', pet: 'Pellicano' },
      { number: 3, color: 'Porpora', colorHex: '#a855f7', profession: 'Timoniere', pet: 'Foca' },
      { number: 4, color: 'Argentea', colorHex: '#cbd5e1', profession: 'Marinaio', pet: 'Delfino' },
    ],
    mysteryQuestion: 'In quale casa abita il Timoniere con la Foca?',
    mysteryAnswer: 'Casa 3 (Porpora)',
    ruleExplanationItalian: 'Cartografo in #1. Casa #4 è Argentea (Marinaio con Delfino). Azzurra è a sinistra di Arancione: #1 Azzurra, #2 Arancione (Astrologo con Pellicano), #3 Porpora (Timoniere).',
    hintItalian: 'Se la casa 4 è Argentea e Cartografo è in casa 1, le posizioni centrali 2 e 3 sono Arancione e Porpora.',
  },

  // Level 6: 4 Houses, Farmacopea e Piante
  {
    id: 'houses_6_spezie',
    nameItalian: 'L\'Isolato delle Erbe Aromatiche',
    loreItalian: 'Quattro case profumate di lavanda, menta, alloro e mirto.',
    difficulty: 'Medio',
    houseCount: 4,
    categories: {
      colors: [
        { name: 'Lavanda', hex: '#c084fc' },
        { name: 'Menta', hex: '#34d399' },
        { name: 'Ambra', hex: '#fbbf24' },
        { name: 'Terracotta', hex: '#f87171' },
      ],
      professions: ['Erborista', 'Speziere', 'Profumiere', 'Ceramista'],
      pets: ['Apiario', 'Farfalla', 'Grillo', 'Riccio'],
    },
    clues: [
      'L\'Erborista vive nella casa Menta.',
      'Il possessore del Riccio vive nella casa numero 1.',
      'La casa Terracotta si trova all\'estrema destra (#4).',
      'Il Profumiere vive accanto alla casa Lavanda.',
      'Lo Speziere alleva l\'Apiario e vive nella casa Lavanda.',
      'La Farfalla vive nella casa Ambra.',
    ],
    solution: [
      { number: 1, color: 'Menta', colorHex: '#34d399', profession: 'Erborista', pet: 'Riccio' },
      { number: 2, color: 'Lavanda', colorHex: '#c084fc', profession: 'Speziere', pet: 'Apiario' },
      { number: 3, color: 'Ambra', colorHex: '#fbbf24', profession: 'Profumiere', pet: 'Farfalla' },
      { number: 4, color: 'Terracotta', colorHex: '#f87171', profession: 'Ceramista', pet: 'Grillo' },
    ],
    mysteryQuestion: 'Quale mestiere ha chi vive nella casa numero 3 (Ambra)?',
    mysteryAnswer: 'Profumiere',
    ruleExplanationItalian: 'Casa 4 è Terracotta. Riccio è in casa 1. Speziere in Lavanda (Apiario). Farfalla in Ambra. Casa 1 è Menta (Erborista), casa 2 Lavanda, casa 3 Ambra.',
    hintItalian: 'Se casa 4 è Terracotta e Speziere è in Lavanda con Apiario, guarda dove può trovarsi la casa Menta dell\'Erborista.',
  },

  // Level 7: 4 Houses, Gemme e Metalli
  {
    id: 'houses_7_orafi',
    nameItalian: 'La Fila degli Orafi di Delfi',
    loreItalian: 'Quattro botteghe di orafi e incisori con sigilli metallici.',
    difficulty: 'Medio',
    houseCount: 4,
    categories: {
      colors: [
        { name: 'Bronzo', hex: '#d97706' },
        { name: 'Rame', hex: '#ea580c' },
        { name: 'Argento', hex: '#94a3b8' },
        { name: 'Platino', hex: '#e2e8f0' },
      ],
      professions: ['Incisore', 'Gemmologo', 'Fonditore', 'Coniatore'],
      pets: ['Scarabeo', 'Cobra', 'Camaleonte', 'Ibis'],
    },
    clues: [
      'La casa Rame è a destra della casa Bronzo.',
      'Il Coniatore vive nella casa Platino all\'estrema destra (#4) e possiede l\'Ibis.',
      'Il Gemmologo possiede un Camaleonte.',
      'La casa Argento è al centro (#2).',
      'L\'Incisore vive nella casa numero 1.',
      'Il Fonditore possiede il Cobra e abita nella casa Rame.',
    ],
    solution: [
      { number: 1, color: 'Bronzo', colorHex: '#d97706', profession: 'Incisore', pet: 'Scarabeo' },
      { number: 2, color: 'Argento', colorHex: '#94a3b8', profession: 'Gemmologo', pet: 'Camaleonte' },
      { number: 3, color: 'Rame', colorHex: '#ea580c', profession: 'Fonditore', pet: 'Cobra' },
      { number: 4, color: 'Platino', colorHex: '#e2e8f0', profession: 'Coniatore', pet: 'Ibis' },
    ],
    mysteryQuestion: 'Quale animale sacro vive nella casa d\'Argento (#2)?',
    mysteryAnswer: 'Camaleonte',
    ruleExplanationItalian: 'Incisore in #1 (Bronzo). Rame è Fonditore con Cobra. Platino è Coniatore (#4). Gemmologo con Camaleonte in #2 (Argento).',
    hintItalian: 'L\'Incisore è nella casa 1. Sapendo che la casa Platino ospita il Coniatore, la casa 4 è Platino.',
  },

  // Level 8: 5 Houses - L'Enigma Classico di Einstein (Facile Variant)
  {
    id: 'houses_8_einstein_base',
    nameItalian: 'L\'Enigma delle Cinque Case di Chora',
    loreItalian: 'La leggendaria sfida di logica pura che solo il 2% dei sapienti risolve al primo tentativo senza errori.',
    difficulty: 'Difficile',
    houseCount: 5,
    categories: {
      colors: [
        { name: 'Rossa', hex: '#ef4444' },
        { name: 'Verde', hex: '#10b981' },
        { name: 'Bianca', hex: '#f8fafc' },
        { name: 'Gialla', hex: '#eab308' },
        { name: 'Blu', hex: '#3b82f6' },
      ],
      professions: ['Inglese', 'Spagnolo', 'Ucraino', 'Norvegese', 'Giapponese'],
      pets: ['Cane', 'Lumaca', 'Volpe', 'Cavallo', 'Zebra'],
    },
    clues: [
      'Il Norvegese vive nella prima casa (#1) dipinta di Giallo.',
      'L\'Inglese vive nella casa Rossa al centro (#3) con la Lumaca.',
      'La casa Verde è immediatamente a sinistra della casa Bianca.',
      'Il Giapponese abita nella casa Verde con la Zebra.',
      'Il Norvegese vive accanto alla casa Blu dell\'Ucraino.',
      'Lo Spagnolo possiede un Cane nella casa #5.',
      'Il Cavallo abita nella casa Blu (#2).',
    ],
    solution: [
      { number: 1, color: 'Gialla', colorHex: '#eab308', profession: 'Norvegese', pet: 'Volpe' },
      { number: 2, color: 'Blu', colorHex: '#3b82f6', profession: 'Ucraino', pet: 'Cavallo' },
      { number: 3, color: 'Rossa', colorHex: '#ef4444', profession: 'Inglese', pet: 'Lumaca' },
      { number: 4, color: 'Verde', colorHex: '#10b981', profession: 'Giapponese', pet: 'Zebra' },
      { number: 5, color: 'Bianca', colorHex: '#f8fafc', profession: 'Spagnolo', pet: 'Cane' },
    ],
    mysteryQuestion: 'Chi vive nella casa numero 3 (Rossa)?',
    mysteryAnswer: 'Inglese',
    ruleExplanationItalian: 'Norvegese è in #1. Poiché vive accanto alla Blu, la #2 è Blu. Casa #3 è Rossa (Inglese) perché Verde e Bianca devono essere adiacenti (#4 e #5).',
    hintItalian: 'Il Norvegese vive nella prima casa (#1). La casa accanto ad esso (#2) è quindi la casa Blu!',
  },

  // Level 9: 5 Houses - I Cinque Filosofi dell'Agorà
  {
    id: 'houses_9_filosofi',
    nameItalian: 'Il Portico dei Cinque Filosofi',
    loreItalian: 'Talete, Pitagora, Socrate, Platone e Aristotele discutono nei loro atri colorati.',
    difficulty: 'Difficile',
    houseCount: 5,
    categories: {
      colors: [
        { name: 'Porpora', hex: '#9333ea' },
        { name: 'Azzurra', hex: '#0284c7' },
        { name: 'Dorata', hex: '#ca8a04' },
        { name: 'Oliva', hex: '#65a30d' },
        { name: 'Corallo', hex: '#f43f5e' },
      ],
      professions: ['Talete', 'Pitagora', 'Socrate', 'Platone', 'Aristotele'],
      pets: ['Civetta', 'Ippocampo', 'Tartaruga', 'Grifone', 'Leone'],
    },
    clues: [
      'Socrate vive nella casa centrale (#3) di colore Azzurro.',
      'Pitagora abita nella casa Dorata.',
      'Talete vive all\'estrema sinistra (#1) nella casa Porpora.',
      'Platone possiede il Grifone.',
      'La casa Oliva è a destra della casa Dorata.',
      'La Tartaruga appartiene al proprietario della casa Porpora.',
      'Aristotele vive nella casa Corallo con il Leone.',
      'La Civetta appartiene a Pitagora e l\'Ippocampo a Socrate.',
    ],
    solution: [
      { number: 1, color: 'Porpora', colorHex: '#9333ea', profession: 'Talete', pet: 'Tartaruga' },
      { number: 2, color: 'Dorata', colorHex: '#ca8a04', profession: 'Pitagora', pet: 'Civetta' },
      { number: 3, color: 'Azzurra', colorHex: '#0284c7', profession: 'Socrate', pet: 'Ippocampo' },
      { number: 4, color: 'Oliva', colorHex: '#65a30d', profession: 'Platone', pet: 'Grifone' },
      { number: 5, color: 'Corallo', colorHex: '#f43f5e', profession: 'Aristotele', pet: 'Leone' },
    ],
    mysteryQuestion: 'Quale filosofo abita nella casa Dorata (#2)?',
    mysteryAnswer: 'Pitagora',
    ruleExplanationItalian: 'Talete è in #1 (Porpora con Tartaruga). Socrate in #3. Dorata (Pitagora) e Oliva (Platone) si posizionano su #2 e #4. #5 è Aristotele in Corallo.',
    hintItalian: 'Talete è nella casa 1. Socrate è nella 3. Guarda dove possono posizionarsi la casa Dorata e quella Oliva!',
  },

  // Level 10: 5 Houses - I Sacerdoti dell'Olimpo
  {
    id: 'houses_10_dei',
    nameItalian: 'La Via Sacra degli Dei',
    loreItalian: 'Cinque sacerdoti consacrati a Zeus, Poseidone, Atena, Apollo ed Ermes.',
    difficulty: 'Difficile',
    houseCount: 5,
    categories: {
      colors: [
        { name: 'Fulmine', hex: '#fbbf24' },
        { name: 'Oceano', hex: '#0ea5e9' },
        { name: 'Civetta', hex: '#64748b' },
        { name: 'Sole', hex: '#f97316' },
        { name: 'Vento', hex: '#a855f7' },
      ],
      professions: ['Zeus', 'Poseidone', 'Atena', 'Apollo', 'Ermes'],
      pets: ['Aquila', 'Cavalluccio', 'Gufo Reale', 'Cigno', 'Serpente'],
    },
    clues: [
      'Il sacerdote di Zeus ha l\'Aquila e abita nella casa Fulmine.',
      'La casa Oceano è la numero 2.',
      'Il sacerdote di Ermes abita all\'estrema destra (#5).',
      'Il sacerdote di Atena vive nella casa Civetta con il Gufo Reale.',
      'La casa Sole (Apollo con Cigno) è al centro (#3).',
      'Il Serpente appartiene al sacerdote di Ermes.',
    ],
    solution: [
      { number: 1, color: 'Fulmine', colorHex: '#fbbf24', profession: 'Zeus', pet: 'Aquila' },
      { number: 2, color: 'Oceano', colorHex: '#0ea5e9', profession: 'Poseidone', pet: 'Cavalluccio' },
      { number: 3, color: 'Sole', colorHex: '#f97316', profession: 'Apollo', pet: 'Cigno' },
      { number: 4, color: 'Civetta', colorHex: '#64748b', profession: 'Atena', pet: 'Gufo Reale' },
      { number: 5, color: 'Vento', colorHex: '#a855f7', profession: 'Ermes', pet: 'Serpente' },
    ],
    mysteryQuestion: 'Chi è il sacerdote della casa Civetta (#4)?',
    mysteryAnswer: 'Atena',
    ruleExplanationItalian: 'Casa 2 è Oceano (Poseidone). Casa 3 è Sole (Apollo). Casa 5 è Vento (Ermes con Serpente). Restano la 1 (Fulmine per Zeus) e la 4 (Civetta per Atena).',
    hintItalian: 'Le case 2, 3 e 5 sono già determinate dagli indizi. Guarda le case 1 e 4!',
  },

  // Level 11: 5 Houses - Gli Elementi Primordiali
  {
    id: 'houses_11_elementi',
    nameItalian: 'Il Viale dei Cinque Elementi',
    loreItalian: 'Terra, Acqua, Aria, Fuoco ed Etere custoditi da cinque guardiani.',
    difficulty: 'Difficile',
    houseCount: 5,
    categories: {
      colors: [
        { name: 'Terra', hex: '#78350f' },
        { name: 'Acqua', hex: '#0284c7' },
        { name: 'Aria', hex: '#e0f2fe' },
        { name: 'Fuoco', hex: '#b91c1c' },
        { name: 'Etere', hex: '#7c3aed' },
      ],
      professions: ['Geomante', 'Idromante', 'Aeromante', 'Piromante', 'Alchimista Supremo'],
      pets: ['Tasso', 'Salamandra', 'Falco', 'Drago', 'Fenice'],
    },
    clues: [
      'Il Piromante vive nella casa Fuoco (#4) e alleva la Salamandra.',
      'La casa Etere è al centro (#3) ed è abitata dall\'Idromante con la Fenice.',
      'Il Geomante abita nella prima casa (#1) di Terra.',
      'La casa Acqua è immediatamente a destra della casa Terra.',
      'L\'Alchimista Supremo possiede il Drago e vive nella casa numero 5.',
      'L\'Aeromante vive nella casa Acqua (#2) con il Falco celeste.',
    ],
    solution: [
      { number: 1, color: 'Terra', colorHex: '#78350f', profession: 'Geomante', pet: 'Tasso' },
      { number: 2, color: 'Acqua', colorHex: '#0284c7', profession: 'Aeromante', pet: 'Falco' },
      { number: 3, color: 'Etere', colorHex: '#7c3aed', profession: 'Idromante', pet: 'Fenice' },
      { number: 4, color: 'Fuoco', colorHex: '#b91c1c', profession: 'Piromante', pet: 'Salamandra' },
      { number: 5, color: 'Aria', colorHex: '#e0f2fe', profession: 'Alchimista Supremo', pet: 'Drago' },
    ],
    mysteryQuestion: 'In quale casa risiede il Piromante con la Salamandra?',
    mysteryAnswer: 'Casa 4 (Fuoco)',
    ruleExplanationItalian: 'Geomante in 1 (Terra). Acqua è a destra di Terra, quindi in 2. Etere è in 3. Alchimista in 5. Rimane la casa 4 per il Piromante in casa Fuoco.',
    hintItalian: 'Se la casa Terra è la 1 e la casa Acqua è a destra della Terra, la casa Acqua è la 2!',
  },

  // Level 12: 5 Houses - L'Accademia dei Sommi Maestri
  {
    id: 'houses_12_accademia',
    nameItalian: 'L\'Accademia dei Sommi Maestri di Polis ton Ainigmaton',
    loreItalian: 'Il consiglio dei cinque saggi che reggono le sorti di Chora ton Ainigmaton.',
    difficulty: 'Difficile',
    houseCount: 5,
    categories: {
      colors: [
        { name: 'Platino', hex: '#cbd5e1' },
        { name: 'Lapislazzuli', hex: '#1d4ed8' },
        { name: 'Smeraldo', hex: '#047857' },
        { name: 'Porpora Reale', hex: '#7e22ce' },
        { name: 'Oro Puro', hex: '#eab308' },
      ],
      professions: ['Archimede', 'Euclide', 'Eratostene', 'Ippocrate', 'Pitagora'],
      pets: ['Grifone', 'Leone Alato', 'Pegaso', 'Idra', 'Fenice'],
    },
    clues: [
      'Euclide vive nella casa Oro Puro all\'estrema destra (#5) con il Pegaso.',
      'Archimede vive all\'estrema sinistra (#1) nella casa Smeraldo.',
      'La casa Lapislazzuli è al centro (#3) e appartiene ad Eratostene con il Grifone.',
      'La casa Platino è a sinistra della casa Porpora Reale.',
      'Ippocrate vive accanto ad Eratostene nella casa Platino con l\'Idra.',
      'Pitagora possiede la Fenice immortale.',
    ],
    solution: [
      { number: 1, color: 'Smeraldo', colorHex: '#047857', profession: 'Archimede', pet: 'Leone Alato' },
      { number: 2, color: 'Platino', colorHex: '#cbd5e1', profession: 'Ippocrate', pet: 'Idra' },
      { number: 3, color: 'Lapislazzuli', colorHex: '#1d4ed8', profession: 'Eratostene', pet: 'Grifone' },
      { number: 4, color: 'Porpora Reale', colorHex: '#7e22ce', profession: 'Pitagora', pet: 'Fenice' },
      { number: 5, color: 'Oro Puro', colorHex: '#eab308', profession: 'Euclide', pet: 'Pegaso' },
    ],
    mysteryQuestion: 'Chi abita nella casa numero 4 (Porpora Reale)?',
    mysteryAnswer: 'Pitagora',
    ruleExplanationItalian: 'Archimede in 1. Eratostene in 3 (Lapislazzuli). Platino è in 2 (Ippocrate) e Porpora in 4. Euclide è in 5 (Oro Puro). Resta Pitagora nella 4.',
    hintItalian: 'Se la casa Platino (#2) è a sinistra della Porpora Reale, la casa 4 è Porpora Reale.',
  },
];

// Thematic Vocabulary Pools for Unique CSP Campaign Generation
const COLOR_POOL = [
  { name: 'Rossa', hex: '#ef4444' },
  { name: 'Blu', hex: '#3b82f6' },
  { name: 'Verde', hex: '#10b981' },
  { name: 'Ambra', hex: '#f59e0b' },
  { name: 'Viola', hex: '#8b5cf6' },
  { name: 'Azzurra', hex: '#38bdf8' },
  { name: 'Corallo', hex: '#f43f5e' },
  { name: 'Argento', hex: '#cbd5e1' },
];

const PROFESSION_POOL = [
  'Fabbro',
  'Alchimista',
  'Botanico',
  'Astronomo',
  'Cartografo',
  'Architetto',
  'Geometra',
  'Musico',
  'Scultore',
  'Filosofo',
];

const PET_POOL = [
  'Gufo',
  'Lince',
  'Falco',
  'Volpe',
  'Cervo',
  'Delfino',
  'Aquila',
  'Cigno',
  'Grifone',
  'Civetta',
];

const DRINK_POOL = ['Nettare', 'Menta', 'Ambrosia', 'Sidro', 'Idromele'];

type AttrName = 'color' | 'profession' | 'pet' | 'drink';

type LogicConstraint =
  | { kind: 'FIXED'; pos: number; attr: AttrName; val: string; text: string }
  | { kind: 'SAME'; attrA: AttrName; valA: string; attrB: AttrName; valB: string; text: string }
  | { kind: 'ADJ_LEFT'; attrA: AttrName; valA: string; attrB: AttrName; valB: string; text: string }
  | { kind: 'NEXT_TO'; attrA: AttrName; valA: string; attrB: AttrName; valB: string; text: string };

function getPermutations<T>(arr: T[]): T[][] {
  if (arr.length <= 1) return [arr];
  const res: T[][] = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const p of getPermutations(rest)) {
      res.push([arr[i], ...p]);
    }
  }
  return res;
}

function findPos(vec: string[] | undefined, val: string): number {
  return vec ? vec.indexOf(val) : -1;
}

function checkConstraintPartial(
  c: LogicConstraint,
  assigned: Partial<Record<AttrName, string[]>>
): boolean {
  const getVec = (a: AttrName) => assigned[a];
  if (c.kind === 'FIXED') {
    const vec = getVec(c.attr);
    if (!vec) return true;
    return vec[c.pos] === c.val;
  }
  if (c.kind === 'SAME') {
    const vA = getVec(c.attrA);
    const vB = getVec(c.attrB);
    if (!vA || !vB) return true;
    return findPos(vA, c.valA) === findPos(vB, c.valB);
  }
  if (c.kind === 'ADJ_LEFT') {
    const vA = getVec(c.attrA);
    const vB = getVec(c.attrB);
    if (!vA || !vB) return true;
    return findPos(vA, c.valA) + 1 === findPos(vB, c.valB);
  }
  // NEXT_TO
  const vA = getVec(c.attrA);
  const vB = getVec(c.attrB);
  if (!vA || !vB) return true;
  return Math.abs(findPos(vA, c.valA) - findPos(vB, c.valB)) === 1;
}

/**
 * Counts how many complete assignments satisfy all constraints, stopping at `cap`.
 */
function countSolutionsCSP(
  colors: string[],
  professions: string[],
  pets: string[],
  drinks: string[] | undefined,
  constraints: LogicConstraint[],
  cap = 2
): number {
  const colorPerms = getPermutations(colors);
  const profPerms = getPermutations(professions);
  const petPerms = getPermutations(pets);
  const drinkPerms = drinks ? getPermutations(drinks) : [undefined];

  let count = 0;

  for (const cPerm of colorPerms) {
    const state1: Partial<Record<AttrName, string[]>> = { color: cPerm };
    if (!constraints.every((c) => checkConstraintPartial(c, state1))) continue;

    for (const pPerm of profPerms) {
      const state2: Partial<Record<AttrName, string[]>> = { color: cPerm, profession: pPerm };
      if (!constraints.every((c) => checkConstraintPartial(c, state2))) continue;

      for (const aPerm of petPerms) {
        const state3: Partial<Record<AttrName, string[]>> = {
          color: cPerm,
          profession: pPerm,
          pet: aPerm,
        };
        if (!constraints.every((c) => checkConstraintPartial(c, state3))) continue;

        for (const dPerm of drinkPerms) {
          if (dPerm) {
            const state4: Partial<Record<AttrName, string[]>> = {
              color: cPerm,
              profession: pPerm,
              pet: aPerm,
              drink: dPerm,
            };
            if (!constraints.every((c) => checkConstraintPartial(c, state4))) continue;
          }
          count++;
          if (count >= cap) return count;
        }
      }
    }
  }
  return count;
}

function formatSameClue(a1: AttrName, v1: string, a2: AttrName, v2: string): string {
  const label = (a: AttrName, v: string) =>
    a === 'color'
      ? `la casa ${v}`
      : a === 'profession'
      ? `il ${v}`
      : a === 'pet'
      ? `chi alleva ${v}`
      : `chi beve ${v}`;
  const capFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  if (a1 === 'profession' && a2 === 'color') return `Il ${v1} vive nella casa ${v2}.`;
  if (a1 === 'profession' && a2 === 'pet') return `Il ${v1} si prende cura di ${v2}.`;
  if (a1 === 'profession' && a2 === 'drink') return `Il ${v1} beve sempre ${v2}.`;
  if (a1 === 'color' && a2 === 'pet') return `Nella casa ${v1} vive ${v2}.`;
  if (a1 === 'color' && a2 === 'drink') return `Nella casa ${v1} si offre ${v2}.`;
  if (a1 === 'pet' && a2 === 'drink') return `Chi possiede ${v1} preferisce ${v2}.`;
  return `${capFirst(label(a1, v1))} è associato a ${label(a2, v2)}.`;
}

function buildUniqueFiveHousesInstance(
  houseCount: 3 | 4 | 5,
  includeDrinks: boolean,
  prng: PRNG
): Omit<FiveHousesLevel, 'id' | 'nameItalian' | 'loreItalian' | 'difficulty'> {
  const chosenColors = prng.shuffle(COLOR_POOL).slice(0, houseCount);
  const chosenProfs = prng.shuffle(PROFESSION_POOL).slice(0, houseCount);
  const chosenPets = prng.shuffle(PET_POOL).slice(0, houseCount);
  const chosenDrinks = includeDrinks ? prng.shuffle(DRINK_POOL).slice(0, houseCount) : undefined;

  const solColors = prng.shuffle(chosenColors);
  const solProfs = prng.shuffle(chosenProfs);
  const solPets = prng.shuffle(chosenPets);
  const solDrinks = chosenDrinks ? prng.shuffle(chosenDrinks) : undefined;

  const solution: HouseAssignment[] = Array.from({ length: houseCount }, (_, i) => ({
    number: i + 1,
    color: solColors[i].name,
    colorHex: solColors[i].hex,
    profession: solProfs[i],
    pet: solPets[i],
    drink: solDrinks ? solDrinks[i] : undefined,
  }));

  const valOf = (pos: number, attr: AttrName): string => {
    const h = solution[pos];
    if (attr === 'color') return h.color;
    if (attr === 'profession') return h.profession;
    if (attr === 'pet') return h.pet;
    return h.drink || '';
  };

  // Generate candidate true constraints from solution
  const pool: LogicConstraint[] = [];
  const attrs: AttrName[] = includeDrinks
    ? ['color', 'profession', 'pet', 'drink']
    : ['color', 'profession', 'pet'];

  for (let i = 0; i < houseCount; i++) {
    pool.push({
      kind: 'FIXED',
      pos: i,
      attr: 'color',
      val: valOf(i, 'color'),
      text: `La casa #${i + 1} è dipinta di colore ${valOf(i, 'color')}.`,
    });
    pool.push({
      kind: 'FIXED',
      pos: i,
      attr: 'profession',
      val: valOf(i, 'profession'),
      text: `Il ${valOf(i, 'profession')} abita nella casa numero ${i + 1}.`,
    });
    if (includeDrinks) {
      pool.push({
        kind: 'FIXED',
        pos: i,
        attr: 'drink',
        val: valOf(i, 'drink'),
        text: `Nella casa #${i + 1} si serve ${valOf(i, 'drink')}.`,
      });
    }

    // Same-house pairs
    for (let a = 0; a < attrs.length; a++) {
      for (let b = a + 1; b < attrs.length; b++) {
        const aA = attrs[a];
        const aB = attrs[b];
        pool.push({
          kind: 'SAME',
          attrA: aA,
          valA: valOf(i, aA),
          attrB: aB,
          valB: valOf(i, aB),
          text: formatSameClue(aA, valOf(i, aA), aB, valOf(i, aB)),
        });
      }
    }

    // Spatial adjacency (left & next-to)
    if (i < houseCount - 1) {
      pool.push({
        kind: 'ADJ_LEFT',
        attrA: 'color',
        valA: valOf(i, 'color'),
        attrB: 'color',
        valB: valOf(i + 1, 'color'),
        text: `La casa ${valOf(i, 'color')} è immediatamente a sinistra della casa ${valOf(i + 1, 'color')}.`,
      });
      pool.push({
        kind: 'NEXT_TO',
        attrA: 'profession',
        valA: valOf(i, 'profession'),
        attrB: 'pet',
        valB: valOf(i + 1, 'pet'),
        text: `Il ${valOf(i, 'profession')} vive accanto a chi alleva ${valOf(i + 1, 'pet')}.`,
      });
    }
  }

  // Prioritize spatial & relational clues + 1-2 anchors so puzzle stays interesting
  const spatialClues = prng.shuffle(pool.filter((c) => c.kind === 'ADJ_LEFT' || c.kind === 'NEXT_TO'));
  const sameClues = prng.shuffle(pool.filter((c) => c.kind === 'SAME'));
  const fixedClues = prng.shuffle(pool.filter((c) => c.kind === 'FIXED'));

  const selected: LogicConstraint[] = [];
  // Seed with 1 fixed clue, 1-2 spatial clues, and 2 relational clues
  if (fixedClues.length > 0) selected.push(fixedClues[0]);
  selected.push(...spatialClues.slice(0, 2));

  const remaining = [...sameClues, ...spatialClues.slice(2), ...fixedClues.slice(1)];
  const colorNames = chosenColors.map((c) => c.name);

  for (const cand of remaining) {
    if (
      countSolutionsCSP(colorNames, chosenProfs, chosenPets, chosenDrinks, selected, 2) === 1
    ) {
      break;
    }
    selected.push(cand);
  }

  // Prune redundant clues while maintaining unique solution (count === 1)
  for (let i = selected.length - 1; i >= 0; i--) {
    if (selected.length <= houseCount) break;
    const without = selected.filter((_, idx) => idx !== i);
    if (
      countSolutionsCSP(colorNames, chosenProfs, chosenPets, chosenDrinks, without, 2) === 1
    ) {
      selected.splice(i, 1);
    }
  }

  const targetIdx = prng.nextInt(0, houseCount - 1);
  const targetHouse = solution[targetIdx];

  return {
    houseCount,
    categories: {
      colors: chosenColors,
      professions: chosenProfs,
      pets: chosenPets,
      drinks: chosenDrinks,
    },
    clues: prng.shuffle(selected).map((c) => c.text),
    solution,
    initialRevealed: [],
    mysteryQuestion: `Chi abita nella casa #${targetHouse.number} (${targetHouse.color}) e quale animale accudisce?`,
    mysteryAnswer: `${targetHouse.profession} · ${targetHouse.pet}${targetHouse.drink ? ` · ${targetHouse.drink}` : ''}`,
    ruleExplanationItalian: `Tutti i vincoli logici fissano un'unica disposizione valida tra le ${houseCount} dimore.`,
    hintItalian: selected[0]?.text || 'Inizia dagli indizi sulla posizione fissa e poi usa quelli di vicinato.',
  };
}

export function generateProceduralFiveHouses(seed?: number): FiveHousesLevel {
  const prng = new PRNG(seed ?? Date.now());
  const built = buildUniqueFiveHousesInstance(4, false, prng);

  return {
    ...built,
    id: `houses_proc_${prng.initialSeed}_${prng.nextInt32()}`,
    nameItalian: `Quartiere Deduttivo #${prng.nextInt(10, 99)}`,
    loreItalian: 'Una nuova configurazione deduttiva a soluzione unica generata dai saggi di Pente Oikiai.',
    difficulty: 'Medio',
  };
}

/**
 * Deterministic 10-level × 8-stage Five Houses campaign (80 unique CSP-verified stages):
 * - L1–L3: 3 houses × 3 attributes (Facile)
 * - L4–L7: 4 houses × 3 attributes (Medio)
 * - L8–L9: 5 houses × 3 attributes (Difficile)
 * - L10 (Guardiano Finale): 5 houses × 4 attributes (+ Bevanda Sacra!)
 */
export function buildFiveHousesCampaignStage(
  levelNumber: number,
  stageNumber: number,
  customSeed?: number
): FiveHousesLevel {
  const lvl = Math.max(1, Math.min(LOGIC_LEVELS_PER_GAME, levelNumber));
  const stg = Math.max(1, Math.min(STAGES_PER_LOGIC_LEVEL, stageNumber));
  const seed = customSeed ?? (1110000 + lvl * 191 + stg * 53);
  const prng = new PRNG(seed);

  // Stage 1 of L1, L4, L8 reuse classic handcrafted chapters for iconic lore continuity
  if (customSeed === undefined && stg === 1) {
    if (lvl === 1) return HANDCRAFTED_FIVE_HOUSES_LEVELS[0];
    if (lvl === 4) return HANDCRAFTED_FIVE_HOUSES_LEVELS[3];
    if (lvl === 8) return HANDCRAFTED_FIVE_HOUSES_LEVELS[7];
  }

  const houseCount: 3 | 4 | 5 = lvl <= 3 ? 3 : lvl <= 7 ? 4 : 5;
  const includeDrinks = lvl === LOGIC_LEVELS_PER_GAME;
  const difficulty: FiveHousesLevel['difficulty'] =
    lvl <= 3 ? 'Facile' : lvl <= 7 ? 'Medio' : 'Difficile';

  const built = buildUniqueFiveHousesInstance(houseCount, includeDrinks, prng);
  return {
    ...built,
    id: `houses_c_l${lvl}_s${stg}_${seed}`,
    difficulty,
    nameItalian:
      lvl === 10
        ? `Guardiano di Pente Oikiai (5 Case · 4 Attributi) · Prova ${stg}`
        : `Contrada Logica (${houseCount} Case) · L${lvl}.${stg}`,
    loreItalian:
      lvl === 10
        ? 'Sfida del Guardiano: associa Colore, Residente, Animale e Bevanda Sacra a tutte e 5 le dimore.'
        : `Deduci l'unica disposizione delle ${houseCount} dimore rispettando ogni pergamena d'indizio.`,
  };
}
