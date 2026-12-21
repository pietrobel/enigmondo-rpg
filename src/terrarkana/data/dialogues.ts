import { CharacterDialogueData, DialogueNode } from '../types.ts';
import { getPlaceHintsByDifficulty } from './curriculumRegistry.ts';
import { CHARACTER_VOICE_PROFILES } from './voices.ts';

export const CHARACTER_DIALOGUES: Record<string, CharacterDialogueData> = {
  eldrin: {
    characterId: 'eldrin',
    name: 'Eldrin',
    role: 'Custode del Sanctuarium',
    portraitPath: 'assets/sprites/eldrin_ritratto.png',
    placeholderColor: '#0284c7',
    voiceProfile: CHARACTER_VOICE_PROFILES.eldrin,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Benvenuti al Sanctuarium Numerorum! Vedo che la tua bussola e quella della tua squadra reagiscono ancora alle pietre di Sommaterra.',
          },
          {
            speaker: 'player',
            text: 'Io e il mio compagno di viaggio vogliamo riaccendere i collegamenti della Trama. Cosa dobbiamo cercare per prima cosa?',
          },
        ],
        choices: [
          {
            id: 'c_bosco',
            label: 'Chiedi del sentiero oltre la terrazza',
            nextNodeId: 'sentiero_bosco',
          },
          {
            id: 'c_torre',
            label: 'Chiedi della Torre del Primo Legame',
            nextNodeId: 'storia_torre',
          },
          {
            id: 'c_stele',
            label: 'Chiedi della Stele della Trama',
            nextNodeId: 'indizio_stele',
          },
          {
            id: 'c_saluta',
            label: 'Ci vediamo più tardi',
            nextNodeId: 'congedo',
          },
        ],
      },
      sentiero_bosco: {
        id: 'sentiero_bosco',
        lines: [
          {
            speaker: 'character',
            text: 'Oltre la Terrazza della Meridiana si apre una gradinata antica.',
          },
          {
            speaker: 'character',
            text: 'Segui il varco verso il «Bosco delle Pietre Incise»: lì il Viandante Grigio custodisce le tracce di un vecchio forziere.',
            isKeyLine: true,
            unlocksFlag: 'numeralia_sentiero_bosco',
            clueSummary: 'Eldrin (Numeralia): oltre la Soglia del Sentiero si raggiunge il Bosco delle Pietre Incise.',
          },
          {
            speaker: 'player',
            text: 'Perfetto! Ora so dove conduce il sentiero oltre le mura.',
          },
        ],
        choices: [
          {
            id: 'c_torre_2',
            label: 'Chiedi della Torre del Primo Legame',
            nextNodeId: 'storia_torre',
          },
          {
            id: 'c_stele_2',
            label: 'Chiedi della Stele della Trama',
            nextNodeId: 'indizio_stele',
          },
          {
            id: 'c_fine_1',
            label: 'Vado a esplorare il sentiero',
            nextNodeId: 'congedo',
          },
        ],
      },
      storia_torre: {
        id: 'storia_torre',
        lines: [
          {
            speaker: 'character',
            text: 'Quando la Torre del Primo Legame brillava, Numeralia, Arithmos ed Enigmora erano unite da fili invisibili.',
          },
          {
            speaker: 'character',
            text: 'Solo ricostruendo i passaggi tra i luoghi potremo spezzare la nebbia dell’Oblio.',
          },
        ],
        choices: [
          {
            id: 'c_bosco_2',
            label: 'Chiedi del sentiero oltre la terrazza',
            nextNodeId: 'sentiero_bosco',
          },
          {
            id: 'c_stele_3',
            label: 'Chiedi della Stele della Trama',
            nextNodeId: 'indizio_stele',
          },
          {
            id: 'c_fine_2',
            label: 'Torna all’esplorazione',
            nextNodeId: 'congedo',
          },
        ],
      },
      indizio_stele: {
        id: 'indizio_stele',
        lines: [
          {
            speaker: 'character',
            text: 'La Stele nel cortile ha bisogno di un cristallo azzurro per tornare a risplendere.',
          },
          {
            speaker: 'character',
            text: 'Ricorda: vicino alla Lanterna del Viandante giace una Chiave di Ferro Antica.',
          },
        ],
        choices: [
          {
            id: 'c_bosco_3',
            label: 'Chiedi del sentiero oltre la terrazza',
            nextNodeId: 'sentiero_bosco',
          },
          {
            id: 'c_fine_3',
            label: 'Grazie Eldrin, a presto',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Che la tua bussola ti guidi sempre tra le rovine di Sommaterra.',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  viandante_grigio: {
    characterId: 'viandante_grigio',
    name: 'Viandante Grigio',
    role: 'Esploratore della Radura',
    portraitPath: 'assets/sprites/viandante_grigio_ritratto.png',
    placeholderColor: '#64748b',
    voiceProfile: CHARACTER_VOICE_PROFILES.viandante_grigio,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Pochi viaggiatori si spingono fin dentro il Bosco delle Pietre Incise.',
          },
        ],
        choices: [
          {
            id: 'c_forziere',
            label: 'Chiedi cosa si nasconde al Cippo del Bosco',
            nextNodeId: 'forziere_segreto',
          },
          {
            id: 'c_oblio',
            label: 'Chiedi cosa ha notato dell’Oblio',
            nextNodeId: 'storia_oblio',
          },
          {
            id: 'c_chiudi',
            label: 'Continua a osservare la radura',
            nextNodeId: 'congedo',
          },
        ],
      },
      forziere_segreto: {
        id: 'forziere_segreto',
        lines: [
          {
            speaker: 'character',
            text: 'Tra gli alberi a nord si trova un vecchio forziere di ferro chiuso da decenni.',
          },
          {
            speaker: 'character',
            text: 'Dentro riposa il «Cristallo della Trama», e oltre gli alberi a nord si apre il «Ponte dei Multipli»: laggiù Ismara custodisce le antiche tavole di calcolo.',
            isKeyLine: true,
            unlocksFlag: 'numeralia_cristallo_rivelato',
            clueSummary: 'Viandante Grigio (Numeralia): oltre la radura si trova il Ponte dei Multipli, e nel forziere riposa il Cristallo.',
          },
        ],
        choices: [
          {
            id: 'c_oblio_2',
            label: 'Chiedi dell’Oblio',
            nextNodeId: 'storia_oblio',
          },
          {
            id: 'c_vero_nome_2',
            label: 'Chiedi il suo vero nome',
            nextNodeId: 'rivelazione_aurel',
            requiresFlag: 'numeralia_cristallo_rivelato',
            hideIfFlag: 'aurel_rivelato',
          },
          {
            id: 'c_chiudi_2',
            label: 'Grazie per l’avviso',
            nextNodeId: 'congedo',
          },
        ],
      },
      storia_oblio: {
        id: 'storia_oblio',
        lines: [
          {
            speaker: 'character',
            text: 'L’Oblio non distrugge le pietre: cancella il legame che spiega perché un luogo porta a un altro.',
          },
        ],
        choices: [
          {
            id: 'c_forziere_2',
            label: 'Chiedi del Cippo del Bosco',
            nextNodeId: 'forziere_segreto',
          },
          {
            id: 'c_vero_nome_3',
            label: 'Chiedi il suo vero nome',
            nextNodeId: 'rivelazione_aurel',
            requiresFlag: 'numeralia_cristallo_rivelato',
            hideIfFlag: 'aurel_rivelato',
          },
          {
            id: 'c_chiudi_3',
            label: 'Riprendi il cammino',
            nextNodeId: 'congedo',
          },
        ],
      },
      rivelazione_aurel: {
        id: 'rivelazione_aurel',
        lines: [
          {
            speaker: 'character',
            text: 'Hai dimostrato di meritare fiducia. Mi hai chiesto il mio nome: il cappuccio può finalmente scendere.',
          },
          {
            speaker: 'character',
            text: 'Il mio vero nome è Aurel. Custodisco i sentieri antichi della Trama e da ora puoi rivolgerti a me a volto scoperto.',
            isKeyLine: true,
            unlocksFlag: 'aurel_rivelato',
            clueSummary:
              'Aurel (Viandante Grigio): ha abbassato il cappuccio e rivelato il suo vero nome nel Bosco delle Pietre Incise.',
          },
        ],
        endsDialogue: true,
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Fai attenzione alle radici sul sentiero, e tieni d’occhio il resto della spedizione.',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  aurel: {
    characterId: 'aurel',
    name: 'Aurel',
    role: 'Viandante della Trama',
    portraitPath: 'assets/sprites/aurel_ritratto.png',
    placeholderColor: '#475569',
    voiceProfile: CHARACTER_VOICE_PROFILES.viandante_grigio,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'È un sollievo poterti parlare senza più nascondermi sotto il cappuccio. La mia lanterna veglia ancora sui sentieri del bosco.',
          },
        ],
        choices: [
          {
            id: 'c_aurel_forziere',
            label: 'Ricorda cosa si trova al Cippo del Bosco',
            nextNodeId: 'forziere_segreto',
          },
          {
            id: 'c_aurel_oblio',
            label: 'Chiedi cosa ha notato dell’Oblio',
            nextNodeId: 'storia_oblio',
          },
          {
            id: 'c_aurel_chiudi',
            label: 'Grazie, Aurel. A presto',
            nextNodeId: 'congedo',
          },
        ],
      },
      forziere_segreto: {
        id: 'forziere_segreto',
        lines: [
          {
            speaker: 'character',
            text: 'Al Cippo del Bosco riposa il «Cristallo della Trama», e oltre gli alberi a nord si apre il «Ponte dei Multipli» custodito da Ismara.',
            isKeyLine: true,
            unlocksFlag: 'numeralia_cristallo_rivelato',
            clueSummary:
              'Aurel (Numeralia): oltre la radura si trova il Ponte dei Multipli, e nel forziere riposa il Cristallo.',
          },
        ],
        choices: [
          {
            id: 'c_aurel_oblio_2',
            label: 'Chiedi dell’Oblio',
            nextNodeId: 'storia_oblio',
          },
          {
            id: 'c_aurel_chiudi_2',
            label: 'Riprendi il cammino',
            nextNodeId: 'congedo',
          },
        ],
      },
      storia_oblio: {
        id: 'storia_oblio',
        lines: [
          {
            speaker: 'character',
            text: 'L’Oblio non distrugge le pietre: cancella il legame che spiega perché un luogo porta a un altro. Per questo continuo a tracciare mappe e riaccendere la mia lanterna.',
          },
        ],
        choices: [
          {
            id: 'c_aurel_forziere_2',
            label: 'Chiedi del Cippo del Bosco',
            nextNodeId: 'forziere_segreto',
          },
          {
            id: 'c_aurel_chiudi_3',
            label: 'Riprendi il cammino',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Che la luce della Trama guidi i tuoi passi oltre la radura.',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  ilde: {
    characterId: 'ilde',
    name: 'Ilde',
    role: 'Inventrice dell’Officina',
    portraitPath: 'assets/sprites/ilde_ritratto.png',
    placeholderColor: '#d97706',
    voiceProfile: CHARACTER_VOICE_PROFILES.ilde,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Un momento solo! Questo ingranaggio della mia Officina avrebbe già dovuto allineare i portici di Arithmos… anche se fuma ancora un pochino.',
          },
        ],
        choices: [
          {
            id: 'c_porto',
            label: 'Chiedi dove conduce la scalinata del porto',
            nextNodeId: 'accesso_molo',
          },
          {
            id: 'c_bilancia',
            label: 'Chiedi del Piedistallo dei Pesi',
            nextNodeId: 'segreto_bilancia',
          },
          {
            id: 'c_esci',
            label: 'Esplora la piazza',
            nextNodeId: 'congedo',
          },
        ],
      },
      accesso_molo: {
        id: 'accesso_molo',
        lines: [
          {
            speaker: 'character',
            text: 'La gradinata scende dritta al «Molo delle Bilance», dove lavora il vecchio Pelagio.',
            isKeyLine: true,
            unlocksFlag: 'arithmos_accesso_molo',
            clueSummary: 'Ilde (Arithmos): dalla Gradinata sul Porto si scende al Molo delle Bilance da Pelagio.',
          },
          {
            speaker: 'player',
            text: 'Andrò al molo a parlare con Pelagio!',
          },
        ],
        choices: [
          {
            id: 'c_bilancia_2',
            label: 'Chiedi del Piedistallo dei Pesi',
            nextNodeId: 'segreto_bilancia',
          },
          {
            id: 'c_esci_2',
            label: 'A presto, Ilde',
            nextNodeId: 'congedo',
          },
        ],
      },
      segreto_bilancia: {
        id: 'segreto_bilancia',
        lines: [
          {
            speaker: 'character',
            text: 'La stadera sulla gradinata è pendente perché manca un Contrappeso di Bronzo lasciato sulla banchina.',
          },
        ],
        choices: [
          {
            id: 'c_porto_2',
            label: 'Chiedi del Molo delle Bilance',
            nextNodeId: 'accesso_molo',
          },
          {
            id: 'c_esci_3',
            label: 'Torna alla piazza',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Che ogni misura ti guidi lungo i portici di Arithmos.',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  pelagio: {
    characterId: 'pelagio',
    name: 'Pelagio',
    role: 'Marinaio del Molo',
    portraitPath: 'assets/sprites/pelagio_ritratto.png',
    placeholderColor: '#0f766e',
    voiceProfile: CHARACTER_VOICE_PROFILES.pelagio,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Il mare oggi è calmo, ma molte rotte di Sommaterra sono rimaste avvolte nella nebbia.',
          },
        ],
        choices: [
          {
            id: 'c_peso',
            label: 'Chiedi del Contrappeso di Bronzo',
            nextNodeId: 'contrappeso_info',
          },
          {
            id: 'c_faro',
            label: 'Chiedi della Punta della Lanterna',
            nextNodeId: 'lanterna_info',
          },
          {
            id: 'c_saluta',
            label: 'Buon lavoro al molo',
            nextNodeId: 'congedo',
          },
        ],
      },
      contrappeso_info: {
        id: 'contrappeso_info',
        lines: [
          {
            speaker: 'character',
            text: 'Ho lasciato il «Contrappeso di Bronzo» vicino alla lanterna in fondo al molo: prendilo pure per riequilibrare la bilancia dell’agorà. E oltre gli archi nord sale la gradinata verso la «Terrazza di Pitagora», dove Archita attende chi sa leggere le proporzioni!',
            isKeyLine: true,
            unlocksFlag: 'arithmos_pelagio_peso',
            clueSummary: 'Pelagio (Arithmos): il Contrappeso è alla Punta della Lanterna; oltre il molo si sale alla Terrazza di Pitagora da Archita.',
          },
        ],
        choices: [
          {
            id: 'c_faro_2',
            label: 'Chiedi della Punta della Lanterna',
            nextNodeId: 'lanterna_info',
          },
          {
            id: 'c_saluta_2',
            label: 'Vado a recuperarlo',
            nextNodeId: 'congedo',
          },
        ],
      },
      lanterna_info: {
        id: 'lanterna_info',
        lines: [
          {
            speaker: 'character',
            text: 'La lanterna sul molo segna l’ingresso sicuro per tutte le barche di Arithmos.',
          },
        ],
        choices: [
          {
            id: 'c_peso_2',
            label: 'Chiedi del Contrappeso di Bronzo',
            nextNodeId: 'contrappeso_info',
          },
          {
            id: 'c_saluta_3',
            label: 'A dopo, Pelagio',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Vento in poppa a te e al tuo compagno di viaggio!',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  timo: {
    characterId: 'timo',
    name: 'Timo',
    role: 'Creatura Magica Cercatesori',
    portraitPath: 'assets/sprites/timo_ritratto.png',
    placeholderColor: '#7c3aed',
    voiceProfile: CHARACTER_VOICE_PROFILES.timo,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Sniff sniff! Niente biscotti nello zaino, vero? In compenso ho fiutato qualcosa che brilla tra le rocce di Enigmora!',
          },
        ],
        choices: [
          {
            id: 'c_scogliera',
            label: 'Chiedi dove porta il sentiero sul promontorio',
            nextNodeId: 'accesso_scogliera',
          },
          {
            id: 'c_lente',
            label: 'Chiedi del Quadrante del Belvedere',
            nextNodeId: 'lente_info',
          },
          {
            id: 'c_esci',
            label: 'Osserva l’orizzonte',
            nextNodeId: 'congedo',
          },
        ],
      },
      accesso_scogliera: {
        id: 'accesso_scogliera',
        lines: [
          {
            speaker: 'character',
            text: 'Oltre la passerella si scende verso la «Scogliera dei Segnali», dove Aurelia sta verificando i punti di riferimento sulla costa.',
            isKeyLine: true,
            unlocksFlag: 'enigmora_accesso_scogliera',
            clueSummary: 'Timo (Enigmora): dalla Passerella sul Promontorio si raggiunge la Scogliera dei Segnali da Aurelia.',
          },
        ],
        choices: [
          {
            id: 'c_lente_2',
            label: 'Chiedi del Quadrante del Belvedere',
            nextNodeId: 'lente_info',
          },
          {
            id: 'c_esci_2',
            label: 'Vado alla scogliera',
            nextNodeId: 'congedo',
          },
        ],
      },
      lente_info: {
        id: 'lente_info',
        lines: [
          {
            speaker: 'character',
            text: 'Ops, volevo nasconderla vicino ai miei biscotti di scorta, ma è rotolata accanto alla Stele del Promontorio: raccogli la Lente di Quarzo prima che la perda di nuovo!',
          },
        ],
        choices: [
          {
            id: 'c_scogliera_2',
            label: 'Chiedi del sentiero sul promontorio',
            nextNodeId: 'accesso_scogliera',
          },
          {
            id: 'c_esci_3',
            label: 'Grazie Timo!',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Se trovi nuove coordinate, annotale subito!',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  aurelia: {
    characterId: 'aurelia',
    name: 'Aurelia',
    role: 'Esploratrice della Costa',
    portraitPath: 'assets/sprites/aurelia_ritratto.png',
    placeholderColor: '#c026d3',
    voiceProfile: CHARACTER_VOICE_PROFILES.aurelia,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Quassù il vento non smette mai, ma da questa scogliera si vede l’intera costa di Enigmora.',
          },
        ],
        choices: [
          {
            id: 'c_insenatura',
            label: 'Chiedi dell’Insenatura delle Barche',
            nextNodeId: 'insenatura_info',
          },
          {
            id: 'c_segnale',
            label: 'Chiedi a cosa serve l’obelisco inclinato',
            nextNodeId: 'segnale_info',
          },
          {
            id: 'c_saluta',
            label: 'Prosegui lungo la scogliera',
            nextNodeId: 'congedo',
          },
        ],
      },
      insenatura_info: {
        id: 'insenatura_info',
        lines: [
          {
            speaker: 'character',
            text: 'Sotto gli scalini si trova l’«Insenatura delle Barche», dove i cartografi custodiscono una cassa da spedizione. E oltre il ciglio nord si sale verso il «Faro delle Coordinate»: lì Ipparco studia gli assi luminosi di Enigmora!',
            isKeyLine: true,
            unlocksFlag: 'enigmora_aurelia_insenatura',
            clueSummary: 'Aurelia (Enigmora): nell’Insenatura delle Barche c’è una cassa da spedizione, e oltre la scogliera si raggiunge il Faro delle Coordinate da Ipparco.',
          },
        ],
        choices: [
          {
            id: 'c_segnale_2',
            label: 'Chiedi a cosa serve l’obelisco inclinato',
            nextNodeId: 'segnale_info',
          },
          {
            id: 'c_saluta_2',
            label: 'Scendo a controllare',
            nextNodeId: 'congedo',
          },
        ],
      },
      segnale_info: {
        id: 'segnale_info',
        lines: [
          {
            speaker: 'character',
            text: 'Serviva a inviare fasci di luce verso l’Osservatorio della Trama quando la nebbia copriva il mare.',
          },
        ],
        choices: [
          {
            id: 'c_insenatura_2',
            label: 'Chiedi dell’Insenatura delle Barche',
            nextNodeId: 'insenatura_info',
          },
          {
            id: 'c_saluta_3',
            label: 'A presto, Aurelia',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Buona esplorazione lungo le scogliere!',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  ismara: {
    characterId: 'ismara',
    name: 'Ismara',
    role: 'Custode del Ponte',
    portraitPath: 'assets/sprites/ismara_ritratto.png',
    placeholderColor: '#0369a1',
    voiceProfile: CHARACTER_VOICE_PROFILES.ismara,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Benvenuto sul Ponte dei Multipli! Qui le acque di Numeralia scorrono sotto arcate rette da multipli e divisori: per attraversare il ponte fino alla Testata devi scegliere sempre i numeri giusti.',
          },
          {
            speaker: 'player',
            text: 'Cerco i meccanismi che possano riaccendere i collegamenti della Trama in questa valle. Come faccio ad attraversare il ponte senza sbagliare?',
          },
        ],
        choices: [
          {
            id: 'c_nodo',
            label: 'Chiedi dell’Altare sulla Testata del Ponte',
            nextNodeId: 'altare_info',
          },
          {
            id: 'c_abaco',
            label: 'Chiedi dell’Abaco di Pietra',
            nextNodeId: 'abaco_info',
          },
          {
            id: 'c_esci',
            label: 'Osserva il ponte',
            nextNodeId: 'congedo',
          },
        ],
      },
      altare_info: {
        id: 'altare_info',
        lines: [
          {
            speaker: 'character',
            text: 'Segui la legge dei multipli e dei divisori per passare oltre l’arcata: alla Testata del Ponte si erge l’altare del «Nodo della Trama», e per aprirlo dovrai ottenere la Chiave della Volta dalla Lapide delle Frazioni scegliendo i numeri che semplificano il rapporto.',
            isKeyLine: true,
            unlocksFlag: 'numeralia_ismara_altare',
            clueSummary: 'Ismara (Numeralia): segui multipli e divisori per attraversare il ponte e risolvi la Lapide delle Frazioni alla Testata per ottenere la Chiave della Volta.',
          },
        ],
        choices: [
          {
            id: 'c_abaco_2',
            label: 'Chiedi dell’Abaco di Pietra',
            nextNodeId: 'abaco_info',
          },
          {
            id: 'c_esci_2',
            label: 'Vado alla Testata del Ponte',
            nextNodeId: 'congedo',
          },
        ],
      },
      abaco_info: {
        id: 'abaco_info',
        lines: [
          {
            speaker: 'character',
            text: 'Per guidarti nella scelta dei numeri giusti sull’Abaco di Pietra qui accanto, calcola prima ciò che sta nelle parentesi tonde e poi osserva moltiplicazioni e divisioni prima delle somme.',
          },
        ],
        choices: [
          {
            id: 'c_nodo_2',
            label: 'Chiedi dell’Altare sulla Testata',
            nextNodeId: 'altare_info',
          },
          {
            id: 'c_esci_3',
            label: 'Grazie per il consiglio, Ismara',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Ricorda: scegli i numeri con calma seguendo multipli e divisori, e il Ponte dei Multipli ti guiderà sicuro alla Testata.',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  archita: {
    characterId: 'archita',
    name: 'Archita',
    role: 'Architetto delle Terrazze',
    portraitPath: 'assets/sprites/archita_ritratto.png',
    placeholderColor: '#b45309',
    voiceProfile: CHARACTER_VOICE_PROFILES.archita,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Benvenuto sulla Terrazza di Pitagora! Da quassù controlliamo gli equilibri di pietra e le diagonali di tutta Arithmos.',
          },
          {
            speaker: 'player',
            text: 'Stiamo ricostruendo i collegamenti della Trama: cosa custodisce questa terrazza?',
          },
        ],
        choices: [
          {
            id: 'c_altare_arithmos',
            label: 'Chiedi dell’Altare del Nodo di Arithmos',
            nextNodeId: 'altare_info',
          },
          {
            id: 'c_colonna_percentuali',
            label: 'Chiedi della Colonna delle Percentuali',
            nextNodeId: 'colonna_info',
          },
          {
            id: 'c_esci_archita',
            label: 'Esplora le arcate',
            nextNodeId: 'congedo',
          },
        ],
      },
      altare_info: {
        id: 'altare_info',
        lines: [
          {
            speaker: 'character',
            text: 'Al Santuario della Squadra riposa l’altare del «Nodo della Trama»: per risvegliarlo ti serve la Chiave dell’Equilibrio custodita nella Tavola di Pitagora.',
            isKeyLine: true,
            unlocksFlag: 'arithmos_archita_altare',
            clueSummary: 'Archita (Arithmos): risolvi la Tavola di Pitagora al Santuario della Squadra per ottenere la Chiave dell’Equilibrio.',
          },
        ],
        choices: [
          {
            id: 'c_colonna_2',
            label: 'Chiedi della Colonna delle Percentuali',
            nextNodeId: 'colonna_info',
          },
          {
            id: 'c_esci_2',
            label: 'Salgo al Santuario della Squadra',
            nextNodeId: 'congedo',
          },
        ],
      },
      colonna_info: {
        id: 'colonna_info',
        lines: [
          {
            speaker: 'character',
            text: 'La colonna qui accanto verifica il conto dei blocchi consegnati dalle chiatte del porto: fai attenzione alla quota che manca ancora!',
          },
        ],
        choices: [
          {
            id: 'c_altare_2',
            label: 'Chiedi dell’Altare del Nodo di Arithmos',
            nextNodeId: 'altare_info',
          },
          {
            id: 'c_esci_3',
            label: 'Grazie per l’aiuto, Archita',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Che ogni rapporto ti guidi verso il Primo Legame.',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  ipparco: {
    characterId: 'ipparco',
    name: 'Ipparco',
    role: 'Astronomo del Faro',
    portraitPath: 'assets/sprites/ipparco_ritratto.png',
    placeholderColor: '#6d28d9',
    voiceProfile: CHARACTER_VOICE_PROFILES.ipparco,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Benvenuto al Faro delle Coordinate! Da questa cima le stelle e le linee di Enigmora tornano a incrociarsi sul mare.',
          },
          {
            speaker: 'player',
            text: 'Cerchiamo l’ultimo collegamento di Enigmora per la Torre del Primo Legame.',
          },
        ],
        choices: [
          {
            id: 'c_altare_enigmora',
            label: 'Chiedi dell’Altare del Nodo di Enigmora',
            nextNodeId: 'altare_info',
          },
          {
            id: 'c_quadrante_faro',
            label: 'Chiedi del Quadrante di Ottone',
            nextNodeId: 'quadrante_info',
          },
          {
            id: 'c_esci_ipparco',
            label: 'Osserva il faro sul mare',
            nextNodeId: 'congedo',
          },
        ],
      },
      altare_info: {
        id: 'altare_info',
        lines: [
          {
            speaker: 'character',
            text: 'Alla Cima della Lanterna si trova l’altare del «Nodo della Trama»: per accenderlo ti occorre la Chiave delle Stelle custodita dentro l’Altare dei Volumi.',
            isKeyLine: true,
            unlocksFlag: 'enigmora_ipparco_lanterna',
            clueSummary: 'Ipparco (Enigmora): alla Cima della Lanterna esamina l’Altare dei Volumi per ottenere la Chiave delle Stelle.',
          },
        ],
        choices: [
          {
            id: 'c_quadrante_2',
            label: 'Chiedi del Quadrante di Ottone',
            nextNodeId: 'quadrante_info',
          },
          {
            id: 'c_esci_2',
            label: 'Salgo alla Cima della Lanterna',
            nextNodeId: 'congedo',
          },
        ],
      },
      quadrante_info: {
        id: 'quadrante_info',
        lines: [
          {
            speaker: 'character',
            text: 'Il quadrante qui nel piazzale misura l’equilibrio di un’uguaglianza simbolica: trova il numero giusto per ottenere il Prisma Astrale.',
          },
        ],
        choices: [
          {
            id: 'c_altare_2',
            label: 'Chiedi dell’Altare del Nodo di Enigmora',
            nextNodeId: 'altare_info',
          },
          {
            id: 'c_esci_3',
            label: 'Grazie per il consiglio, Ipparco',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Che la luce del faro guidi i vostri passi in Enigmora.',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  compagno_aren: {
    characterId: 'compagno_aren',
    name: 'Aren',
    role: 'Compagno di Esplorazione',
    portraitPath: 'assets/sprites/aren_ritratto.png',
    placeholderColor: '#0ea5e9',
    voiceProfile: CHARACTER_VOICE_PROFILES.aren,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Nira, la bussola sta vibrando forte da questo lato! Ho controllato le iscrizioni mentre ti aspettavo.',
          },
          {
            speaker: 'player',
            text: 'Ottimo lavoro, Aren. Procediamo insieme passo dopo passo.',
          },
        ],
        choices: [
          {
            id: 'c_swap_to_aren',
            label: 'Scambia ruolo: guida tu, Aren!',
            nextNodeId: 'dopo_scambio',
            action: 'swap_protagonist',
          },
          {
            id: 'c_storia_aren',
            label: 'Chiedi cosa ricorda della Torre del Primo Legame',
            nextNodeId: 'storia_legame',
          },
          {
            id: 'c_appunti_aren',
            label: 'Chiedi un consiglio sugli enigmi di Sommaterra',
            nextNodeId: 'consiglio_viaggio',
          },
          {
            id: 'c_chiudi_aren',
            label: 'Resta qui di guardia, torno subito',
            nextNodeId: 'congedo',
          },
        ],
      },
      dopo_scambio: {
        id: 'dopo_scambio',
        lines: [
          {
            speaker: 'character',
            text: 'Perfetto, Nira! Passo a te il comando dell’esplorazione. Ti copro le spalle da qui: parlami di nuovo quando vorrai darci il cambio.',
          },
        ],
        endsDialogue: true,
      },
      storia_legame: {
        id: 'storia_legame',
        lines: [
          {
            speaker: 'character',
            text: 'Quando partimmo verso la Torre del Primo Legame, le nostre due «bussole sincronizzate» si legarono sullo stesso segnale.',
            isKeyLine: true,
            unlocksFlag: 'compagni_legame_aren',
            clueSummary: 'Aren: le bussole di Aren e Nira restano sincronizzate tra i portali di Sommaterra.',
          },
          {
            speaker: 'player',
            text: 'Per questo riusciamo a dividerci i compiti senza perderci mai di vista tra i portali!',
          },
        ],
        choices: [
          {
            id: 'c_swap_to_aren_2',
            label: 'Scambia ruolo: guida tu, Aren!',
            nextNodeId: 'dopo_scambio',
            action: 'swap_protagonist',
          },
          {
            id: 'c_chiudi_aren_2',
            label: 'Continuiamo a esplorare',
            nextNodeId: 'congedo',
          },
        ],
      },
      consiglio_viaggio: {
        id: 'consiglio_viaggio',
        lines: [
          {
            speaker: 'character',
            text: 'Osserva sempre gli oggetti vicini e tieni d’occhio il Diario: ogni parola chiave dei custodi apre un passaggio nuovo.',
          },
        ],
        choices: [
          {
            id: 'c_swap_to_aren_3',
            label: 'Scambia ruolo: guida tu, Aren!',
            nextNodeId: 'dopo_scambio',
            action: 'swap_protagonist',
          },
          {
            id: 'c_chiudi_aren_3',
            label: 'Grazie, Aren!',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Sono pronto al tuo segnale, Nira.',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  compagna_nira: {
    characterId: 'compagna_nira',
    name: 'Nira',
    role: 'Compagna di Esplorazione',
    portraitPath: 'assets/sprites/nira_ritratto.png',
    placeholderColor: '#ea580c',
    voiceProfile: CHARACTER_VOICE_PROFILES.nira,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Aren! Guarda queste tracce antiche: l’aria di Sommaterra è carica di energia attorno a questo passaggio.',
          },
          {
            speaker: 'player',
            text: 'Restiamo uniti, Nira: insieme rimetteremo in moto ogni nodo della Trama.',
          },
        ],
        choices: [
          {
            id: 'c_swap_to_nira',
            label: 'Scambia ruolo: guida tu, Nira!',
            nextNodeId: 'dopo_scambio',
            action: 'swap_protagonist',
          },
          {
            id: 'c_storia_nira',
            label: 'Chiedi come vi siete orientati dopo l’Oblio',
            nextNodeId: 'storia_legame',
          },
          {
            id: 'c_appunti_nira',
            label: 'Chiedi cosa hai notato in questa zona',
            nextNodeId: 'consiglio_viaggio',
          },
          {
            id: 'c_chiudi_nira',
            label: 'Resta nei paraggi, continuo a controllare',
            nextNodeId: 'congedo',
          },
        ],
      },
      dopo_scambio: {
        id: 'dopo_scambio',
        lines: [
          {
            speaker: 'character',
            text: 'Va bene, Aren! Passo a te la bussola principale. Resto qui vicino: parlami di nuovo in qualsiasi momento per scambiarci di posto.',
          },
        ],
        endsDialogue: true,
      },
      storia_legame: {
        id: 'storia_legame',
        lines: [
          {
            speaker: 'character',
            text: 'Anche quando la Torre si è spenta, i nostri «appunti condivisi» tra il tuo taccuino e il mio ci hanno guidato fin qui.',
            isKeyLine: true,
            unlocksFlag: 'compagni_legame_nira',
            clueSummary: 'Nira: gli appunti condivisi con Aren aiutano entrambi a orientarsi in ogni regione.',
          },
          {
            speaker: 'player',
            text: 'È la nostra forza: dove uno esita, l’altra trova subito la pista giusta.',
          },
        ],
        choices: [
          {
            id: 'c_swap_to_nira_2',
            label: 'Scambia ruolo: guida tu, Nira!',
            nextNodeId: 'dopo_scambio',
            action: 'swap_protagonist',
          },
          {
            id: 'c_chiudi_nira_2',
            label: 'Riprendiamo il cammino',
            nextNodeId: 'congedo',
          },
        ],
      },
      consiglio_viaggio: {
        id: 'consiglio_viaggio',
        lines: [
          {
            speaker: 'character',
            text: 'Controlla ogni piedistallo e porta chiusa: spesso ciò che trovi nell’inventario sblocca proprio l’enigma successivo.',
          },
        ],
        choices: [
          {
            id: 'c_swap_to_nira_3',
            label: 'Scambia ruolo: guida tu, Nira!',
            nextNodeId: 'dopo_scambio',
            action: 'swap_protagonist',
          },
          {
            id: 'c_chiudi_nira_3',
            label: 'Ottima idea, Nira!',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Ti copro le spalle da qui, Aren!',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  pelagio_sanctuarium: {
    characterId: 'pelagio_sanctuarium',
    name: 'Pelagio',
    role: 'Barcaiolo di Sommaterra',
    portraitPath: 'assets/sprites/pelagio_ritratto.png',
    placeholderColor: '#0284c7',
    voiceProfile: CHARACTER_VOICE_PROFILES.pelagio,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Salve, giovani esploratori! La mia barca sta per salpare verso la Chora ton Ainigmaton, l’isola dei dodici santuari.',
          },
          {
            speaker: 'player',
            text: 'Possiamo salire a bordo dal molo di Numeralia?',
          },
        ],
        choices: [
          {
            id: 'c_accetta_chora',
            label: 'Chiedi della traversata e della commissione',
            nextNodeId: 'commissione',
            hideIfFlag: 'chora_missione_pelagio',
          },
          {
            id: 'c_tariffe_chora',
            label: 'Chiedi quanto costa il viaggio in barca',
            nextNodeId: 'tariffe',
          },
          {
            id: 'c_stato_ritorno',
            label: 'Chiedi cosa accade al ritorno',
            nextNodeId: 'ritorno_info',
          },
          {
            id: 'c_congedo_pelagio',
            label: 'Ci vediamo al pontile',
            nextNodeId: 'congedo',
          },
        ],
      },
      commissione: {
        id: 'commissione',
        lines: [
          {
            speaker: 'character',
            text: 'Devo consegnare un pacco urgente a Callisto, un artigiano che vive al Porto della Chora. Se mi accompagni sull’isola per aiutarmi con la consegna, il primo viaggio sarà gratuito!',
          },
          {
            speaker: 'character',
            text: 'Ecco il «Pacco Sigillato di Pelagio»: porta questo involto al Porto della Chora e Callisto saprà ricompensarti per la tua strada a Numeralia.',
            isKeyLine: true,
            unlocksFlag: 'chora_missione_pelagio',
            grantsItemId: 'pacco_pelagio',
            clueSummary:
              'Pelagio (Molo del Sanctuarium): primo viaggio verso la Chora gratuito; consegna il pacco a Callisto al Porto della Chora.',
          },
        ],
        choices: [
          {
            id: 'c_prendi_pacco',
            label: 'Prendi il Pacco Sigillato e prepara l’imbarco',
            nextNodeId: 'pacco_preso',
            hideIfFlag: 'chora_pacco_ritirato',
            grantsItemId: 'pacco_pelagio',
            unlocksFlag: 'chora_pacco_ritirato',
          },
          {
            id: 'c_tariffe_2',
            label: 'Chiedi dei viaggi successivi',
            nextNodeId: 'tariffe',
          },
          {
            id: 'c_congedo_pelagio_2',
            label: 'Salgo verso la barca',
            nextNodeId: 'congedo',
          },
        ],
      },
      pacco_preso: {
        id: 'pacco_preso',
        lines: [
          {
            speaker: 'character',
            text: 'Perfetto! Hai messo al sicuro il pacco nello zaino. Clicca sul molo qui accanto per salpare verso la Chora senza spendere monete.',
          },
        ],
        endsDialogue: true,
      },
      tariffe: {
        id: 'tariffe',
        lines: [
          {
            speaker: 'character',
            text: 'Il primo passaggio verso la Chora è gratuito per la commissione. I viaggi successivi costano 15 monete, che puoi guadagnare risolvendo enigmi e santuari; il ritorno verso il Sanctuarium resta invece sempre gratuito.',
          },
        ],
        choices: [
          {
            id: 'c_comm_2',
            label: 'Chiedi della commissione per Callisto',
            nextNodeId: 'commissione',
            hideIfFlag: 'chora_missione_pelagio',
          },
          {
            id: 'c_ritorno_2',
            label: 'Chiedi del viaggio di ritorno',
            nextNodeId: 'ritorno_info',
          },
          {
            id: 'c_congedo_pelagio_3',
            label: 'Tutto chiaro, grazie Pelagio',
            nextNodeId: 'congedo',
          },
        ],
      },
      ritorno_info: {
        id: 'ritorno_info',
        lines: [
          {
            speaker: 'character',
            text: 'Dopo l’approdo mi sposterò lungo le rotte delle isole, ma tornerò più avanti. Un’imbarcazione di servizio resta comunque sempre pronta al Porto della Chora per riportarti qui in qualsiasi momento.',
          },
        ],
        choices: [
          {
            id: 'c_comm_3',
            label: 'Chiedi della commissione',
            nextNodeId: 'commissione',
            hideIfFlag: 'chora_missione_pelagio',
          },
          {
            id: 'c_congedo_pelagio_4',
            label: 'A presto al molo',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Buon vento tra Numeralia e la Chora ton Ainigmaton!',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  callisto_chora: {
    characterId: 'callisto_chora',
    name: 'Callisto',
    role: 'Artigiano della Chora',
    portraitPath: 'assets/sprites/callisto_ritratto.png',
    placeholderColor: '#0f766e',
    voiceProfile: CHARACTER_VOICE_PROFILES.callisto,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Benvenuti sulla Chora ton Ainigmaton! Qui gli antichi hanno trasformato ogni prova di ingegno in un piccolo santuario.',
          },
          {
            speaker: 'player',
            text: 'Siamo arrivati in barca con Pelagio dal Sanctuarium Numerorum.',
          },
        ],
        choices: [
          {
            id: 'c_consegna_pacco',
            label: 'Consegna il Pacco Sigillato di Pelagio',
            nextNodeId: 'consegna_riuscita',
            requiresItemId: 'pacco_pelagio',
            consumesItemId: 'pacco_pelagio',
            grantsItemId: 'chiave_marea_chora',
            grantsCoins: 25,
            unlocksFlag: 'chora_commissione_consegnata',
            clueSummary:
              'Callisto (Porto della Chora): ricevuto il pacco di Pelagio e donata la Bussola delle Maree Antiche per il Cofano del Molo a Numeralia.',
          },
          {
            id: 'c_santuari_info',
            label: 'Chiedi come sono disposti i santuari dell’isola',
            nextNodeId: 'santuari_mappa',
          },
          {
            id: 'c_pelagio_chora_info',
            label: 'Chiedi quando ritorna Pelagio',
            nextNodeId: 'pelagio_ritorna',
          },
          {
            id: 'c_congedo_callisto',
            label: 'Esploro il porto',
            nextNodeId: 'congedo',
          },
        ],
      },
      consegna_riuscita: {
        id: 'consegna_riuscita',
        lines: [
          {
            speaker: 'character',
            text: 'Magnifico! Aspettavo proprio questi strumenti nautici spediti da Pelagio.',
          },
          {
            speaker: 'character',
            text: 'In cambio prendi questa «Bussola delle Maree Antiche» e 25 monete: al Molo del Sanctuarium Numerorum c’è un antico cofano che solo questo strumento può aprire!',
            isKeyLine: true,
            unlocksFlag: 'chora_ricompensa_marea',
            clueSummary:
              'Bussola delle Maree Antiche: aprila o usala sul Cofano del Molo al Sanctuarium Numerorum.',
          },
        ],
        choices: [
          {
            id: 'c_santuari_dopo',
            label: 'Chiedi quale santuario visitare per primo',
            nextNodeId: 'santuari_mappa',
          },
          {
            id: 'c_congedo_dopo_pacco',
            label: 'Grazie Callisto!',
            nextNodeId: 'congedo',
          },
        ],
      },
      santuari_mappa: {
        id: 'santuari_mappa',
        lines: [
          {
            speaker: 'character',
            text: 'Proprio qui vicino al porto si apre il primo santuario, il «Tempio delle Sequenze», adatto per iniziare con un suggerimento pronto sulla stele.',
          },
          {
            speaker: 'character',
            text: 'Proseguendo nell’entroterra attraverserai la Selva di Pietra, il Giardino dei Santuari e la Falesia dei Venti: ogni santuario superato ti premia con 15 monete.',
            isKeyLine: true,
            unlocksFlag: 'chora_santuari_svelati',
            clueSummary:
              'Chora ton Ainigmaton: il primo santuario è il Tempio delle Sequenze vicino al Porto della Chora.',
          },
        ],
        choices: [
          {
            id: 'c_consegna_2',
            label: 'Consegna il Pacco Sigillato di Pelagio',
            nextNodeId: 'consegna_riuscita',
            requiresItemId: 'pacco_pelagio',
            consumesItemId: 'pacco_pelagio',
            grantsItemId: 'chiave_marea_chora',
            grantsCoins: 25,
            unlocksFlag: 'chora_commissione_consegnata',
            clueSummary:
              'Callisto (Porto della Chora): ricevuto il pacco di Pelagio e donata la Bussola delle Maree Antiche.',
          },
          {
            id: 'c_pelagio_2',
            label: 'Chiedi della barca del ritorno',
            nextNodeId: 'pelagio_ritorna',
          },
          {
            id: 'c_congedo_callisto_2',
            label: 'Mi incammino verso i santuari',
            nextNodeId: 'congedo',
          },
        ],
      },
      pelagio_ritorna: {
        id: 'pelagio_ritorna',
        lines: [
          {
            speaker: 'character',
            text: 'Pelagio ha già preso il largo verso gli altri approdi e ritornerà più avanti, ma lascia sempre un battello ormeggiato alla banchina: puoi tornare a Numeralia quando vuoi.',
          },
        ],
        choices: [
          {
            id: 'c_santuari_3',
            label: 'Chiedi dei santuari dell’isola',
            nextNodeId: 'santuari_mappa',
          },
          {
            id: 'c_congedo_callisto_3',
            label: 'Perfetto, a dopo',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Ogni tempio della Chora custodisce un gioco antico: procedi con calma!',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  pelagio_chora: {
    characterId: 'pelagio_chora',
    name: 'Nereo',
    role: 'Nocchiere di Pelagio',
    portraitPath: 'assets/sprites/nereo_ritratto.png',
    placeholderColor: '#0369a1',
    voiceProfile: CHARACTER_VOICE_PROFILES.nereo,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Benvenuto alla Chora ton Ainigmaton! Lavoro con Pelagio sul battello di servizio e resto al timone quando vuoi rientrare a Numeralia.',
          },
        ],
        choices: [
          {
            id: 'c_info_ritorno_sempre',
            label: 'Chiedi se il viaggio di ritorno è sempre attivo',
            nextNodeId: 'ritorno_garantito',
          },
          {
            id: 'c_congedo_nocchiere',
            label: 'Resto ancora sull’isola',
            nextNodeId: 'congedo',
          },
        ],
      },
      ritorno_garantito: {
        id: 'ritorno_garantito',
        lines: [
          {
            speaker: 'character',
            text: 'Senz’altro! Il ritorno dal molo della Chora verso il Sanctuarium Numerorum è sempre aperto e gratuito a ogni ora.',
            isKeyLine: true,
            unlocksFlag: 'chora_ritorno_confermato',
            clueSummary:
              'Porto della Chora: Pelagio ritorna più avanti, ma il battello di ritorno verso Numeralia è sempre disponibile.',
          },
        ],
        choices: [
          {
            id: 'c_chora_vicino',
            label: 'Chiedi dove trovare il primo santuario',
            nextNodeId: 'santuari_porto',
          },
          {
            id: 'c_congedo_nocchiere_2',
            label: 'Grazie per la conferma',
            nextNodeId: 'congedo',
          },
        ],
      },
      santuari_porto: {
        id: 'santuari_porto',
        lines: [
          {
            speaker: 'character',
            text: 'Proprio alle spalle della banchina sale la scalinata per il Santuario delle Sequenze, e nella Piazza dei Mercanti ti attende Callisto.',
          },
        ],
        choices: [
          {
            id: 'c_ritorno_da_santuari',
            label: 'Chiedi del viaggio di ritorno',
            nextNodeId: 'ritorno_garantito',
          },
          {
            id: 'c_congedo_nocchiere_3',
            label: 'Perfetto, vado ad esplorare',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Quando vuoi rientrare a Numeralia, clicca sul molo alle tue spalle.',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  nereo_sanctuarium: {
    characterId: 'nereo_sanctuarium',
    name: 'Nereo',
    role: 'Nocchiere di Pelagio',
    portraitPath: 'assets/sprites/nereo_ritratto.png',
    placeholderColor: '#0369a1',
    voiceProfile: CHARACTER_VOICE_PROFILES.nereo,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Salve, Nira! Sono Nereo, il nocchiere che lavora con Pelagio qui al molo del Sanctuarium: governiamo insieme le traversate sull’acqua verso la Chora.',
          },
          {
            speaker: 'player',
            text: 'Siete voi a traghettarci fino ai dodici santuari della Chora?',
          },
        ],
        choices: [
          {
            id: 'c_nereo_traversata',
            label: 'Chiedi delle missioni sull’acqua',
            nextNodeId: 'missioni_acqua',
          },
          {
            id: 'c_nereo_pelagio',
            label: 'Chiedi del ruolo di Pelagio sul pontile',
            nextNodeId: 'lavoro_con_pelagio',
          },
          {
            id: 'c_nereo_congedo',
            label: 'Torno a osservare il molo',
            nextNodeId: 'congedo',
          },
        ],
      },
      missioni_acqua: {
        id: 'missioni_acqua',
        lines: [
          {
            speaker: 'character',
            text: 'Traghetto gli esploratori dal Sanctuarium fino alla Chora ton Ainigmaton e ti aspetto alla Banchina dell’Approdo per ogni rientro o missione sull’acqua.',
            isKeyLine: true,
            unlocksFlag: 'chora_rotta_nereo',
            clueSummary:
              'Nereo (Molo del Sanctuarium): lavora con Pelagio per traghettare verso la Chora e garantire le missioni sull’acqua.',
          },
        ],
        choices: [
          {
            id: 'c_nereo_pelagio_2',
            label: 'Chiedi della commissione di Pelagio',
            nextNodeId: 'lavoro_con_pelagio',
          },
          {
            id: 'c_nereo_congedo_2',
            label: 'Grazie, Nereo!',
            nextNodeId: 'congedo',
          },
        ],
      },
      lavoro_con_pelagio: {
        id: 'lavoro_con_pelagio',
        lines: [
          {
            speaker: 'character',
            text: 'Parla con Pelagio qui accanto sul molo per ritirare il Pacco Sigillato destinato a Callisto: appena lo avrai nello zaino, salperemo gratis verso la Chora.',
          },
        ],
        choices: [
          {
            id: 'c_nereo_traversata_2',
            label: 'Chiedi delle missioni sull’acqua',
            nextNodeId: 'missioni_acqua',
          },
          {
            id: 'c_nereo_congedo_3',
            label: 'Vado da Pelagio',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Le cime sono pronte: quando vuoi prendere il largo, Nereo e Pelagio ti portano alla Chora!',
          },
        ],
        endsDialogue: true,
      },
    },
  },

  pelagio_chora_porto: {
    characterId: 'pelagio_chora_porto',
    name: 'Pelagio',
    role: 'Barcaiolo di Sommaterra',
    portraitPath: 'assets/sprites/pelagio_ritratto.png',
    placeholderColor: '#0284c7',
    voiceProfile: CHARACTER_VOICE_PROFILES.pelagio,
    initialNodeId: 'saluto',
    nodes: {
      saluto: {
        id: 'saluto',
        lines: [
          {
            speaker: 'character',
            text: 'Eccoci approdati al Porto della Chora! Tra queste banchine io e Nereo teniamo sempre pronte le barche tra le isole.',
          },
        ],
        choices: [
          {
            id: 'c_pelagio_chora_callisto',
            label: 'Chiedi dove trovare Callisto',
            nextNodeId: 'dove_callisto',
          },
          {
            id: 'c_pelagio_chora_esci',
            label: 'Esploro il porto',
            nextNodeId: 'congedo',
          },
        ],
      },
      dove_callisto: {
        id: 'dove_callisto',
        lines: [
          {
            speaker: 'character',
            text: 'Prosegui lungo il lastricato verso Piazza dei Mercanti per consegnare il pacco a Callisto, oppure sali subito la scalinata dietro di noi verso il Santuario delle Sequenze.',
            isKeyLine: true,
            unlocksFlag: 'chora_pelagio_benvenuto',
            clueSummary:
              'Pelagio (Porto della Chora): in Piazza dei Mercanti ti attende Callisto, mentre la scalinata porta al Santuario delle Sequenze.',
          },
        ],
        choices: [
          {
            id: 'c_pelagio_chora_ritorno',
            label: 'Chiedi del battello di ritorno',
            nextNodeId: 'ritorno_info',
          },
          {
            id: 'c_pelagio_chora_esci_2',
            label: 'Perfetto, vado!',
            nextNodeId: 'congedo',
          },
        ],
      },
      ritorno_info: {
        id: 'ritorno_info',
        lines: [
          {
            speaker: 'character',
            text: 'Quando vorrai rientrare al Sanctuarium Numerorum, io e Nereo ti riportiamo indietro gratis dalla banchina in qualsiasi momento.',
          },
        ],
        choices: [
          {
            id: 'c_pelagio_chora_callisto_2',
            label: 'Chiedi di Callisto',
            nextNodeId: 'dove_callisto',
          },
          {
            id: 'c_pelagio_chora_esci_3',
            label: 'Grazie Pelagio!',
            nextNodeId: 'congedo',
          },
        ],
      },
      congedo: {
        id: 'congedo',
        lines: [
          {
            speaker: 'character',
            text: 'Buona traversata tra i dodici santuari della Chora!',
          },
        ],
        endsDialogue: true,
      },
    },
  },
};

const CHARACTER_HINT_PLACE_MAP: Record<
  string,
  { placeId: string; returnNodeId: string; entryChoiceLabel: string }
> = {
  eldrin: {
    placeId: 'sanctuarium_numerorum',
    returnNodeId: 'storia_torre',
    entryChoiceLabel: 'Chiedi consigli sulle prove della meridiana',
  },
  viandante_grigio: {
    placeId: 'bosco_pietre_incise',
    returnNodeId: 'saluto',
    entryChoiceLabel: 'Chiedi consigli sulle prove del bosco',
  },
  aurel: {
    placeId: 'bosco_pietre_incise',
    returnNodeId: 'saluto',
    entryChoiceLabel: 'Chiedi consigli sulle prove del bosco',
  },
  ismara: {
    placeId: 'ponte_multipli',
    returnNodeId: 'saluto',
    entryChoiceLabel: 'Chiedi consigli sulle prove del ponte',
  },
  ilde: {
    placeId: 'agora_rapporti',
    returnNodeId: 'saluto',
    entryChoiceLabel: 'Chiedi consigli sulle prove della piazza',
  },
  pelagio: {
    placeId: 'molo_bilance',
    returnNodeId: 'saluto',
    entryChoiceLabel: 'Chiedi consigli sulle prove del molo',
  },
  archita: {
    placeId: 'terrazza_pitagora',
    returnNodeId: 'saluto',
    entryChoiceLabel: 'Chiedi consigli sulle prove della terrazza',
  },
  timo: {
    placeId: 'osservatorio_trama',
    returnNodeId: 'saluto',
    entryChoiceLabel: 'Chiedi consigli sulle prove stellari',
  },
  aurelia: {
    placeId: 'scogliera_segnali',
    returnNodeId: 'saluto',
    entryChoiceLabel: 'Chiedi consigli sulle prove della scogliera',
  },
  ipparco: {
    placeId: 'faro_coordinate',
    returnNodeId: 'saluto',
    entryChoiceLabel: 'Chiedi consigli sulle prove del faro',
  },
};

function attachDifficultyHintBranch(
  dlg: CharacterDialogueData,
  hints: Record<1 | 2 | 3, string>,
  returnNodeId: string,
  entryChoiceLabel: string
): void {
  const targetNode = dlg.nodes[returnNodeId];
  if (!targetNode || !targetNode.choices || targetNode.choices.length >= 4) {
    return;
  }

  targetNode.choices = [
    ...targetNode.choices,
    {
      id: `c_consigli_${dlg.characterId}`,
      label: entryChoiceLabel,
      nextNodeId: 'consigli_prove',
    },
  ];

  const backTarget = dlg.nodes.congedo ? 'congedo' : dlg.initialNodeId;
  const menuNode: DialogueNode = {
    id: 'consigli_prove',
    lines: [
      {
        speaker: 'character',
        text: 'Posso darti un consiglio mirato per ciascun livello di difficoltà di queste prove. Su quale livello vuoi prepararti?',
      },
    ],
    choices: [
      {
        id: `c_hint_1_${dlg.characterId}`,
        label: 'Consiglio livello iniziale',
        nextNodeId: 'consiglio_livello_1',
      },
      {
        id: `c_hint_2_${dlg.characterId}`,
        label: 'Consiglio livello intermedio',
        nextNodeId: 'consiglio_livello_2',
      },
      {
        id: `c_hint_3_${dlg.characterId}`,
        label: 'Consiglio approfondimento avanzato',
        nextNodeId: 'consiglio_livello_3',
      },
      {
        id: `c_hint_back_${dlg.characterId}`,
        label: 'Torna al dialogo',
        nextNodeId: backTarget,
      },
    ],
  };

  const makeLevelNode = (lvl: 1 | 2 | 3): DialogueNode => ({
    id: `consiglio_livello_${lvl}`,
    lines: [
      {
        speaker: 'character',
        text: hints[lvl],
      },
    ],
    choices: [
      {
        id: `c_altri_consigli_${lvl}_${dlg.characterId}`,
        label: 'Chiedi consiglio per un altro livello',
        nextNodeId: 'consigli_prove',
      },
      {
        id: `c_chiudi_consigli_${lvl}_${dlg.characterId}`,
        label: 'Grazie, torno alle prove',
        nextNodeId: backTarget,
      },
    ],
  });

  dlg.nodes.consigli_prove = menuNode;
  dlg.nodes.consiglio_livello_1 = makeLevelNode(1);
  dlg.nodes.consiglio_livello_2 = makeLevelNode(2);
  dlg.nodes.consiglio_livello_3 = makeLevelNode(3);
}

for (const [charId, spec] of Object.entries(CHARACTER_HINT_PLACE_MAP)) {
  const dlg = CHARACTER_DIALOGUES[charId];
  if (!dlg) continue;
  const placeHints = getPlaceHintsByDifficulty(spec.placeId);
  attachDifficultyHintBranch(
    dlg,
    {
      1: placeHints[1].text,
      2: placeHints[2].text,
      3: placeHints[3].text,
    },
    spec.returnNodeId,
    spec.entryChoiceLabel
  );
}

if (CHARACTER_DIALOGUES.callisto_chora) {
  attachDifficultyHintBranch(
    CHARACTER_DIALOGUES.callisto_chora,
    {
      1: 'Nei primi livelli dei santuari della Chora osserva una sola regola semplice alla volta.',
      2: 'Nei livelli intermedi incrocia due indizi vicini prima di fissare cifre, tessere o pesi.',
      3: 'Nei livelli avanzati e del Guardiano annota i vincoli su ogni riga e verifica prima di confermare.',
    },
    'santuari_mappa',
    'Chiedi consigli sui santuari della Chora'
  );
}

if (CHARACTER_DIALOGUES.pelagio_chora) {
  attachDifficultyHintBranch(
    CHARACTER_DIALOGUES.pelagio_chora,
    {
      1: 'Parti dai santuari vicino al porto come il Tempio delle Sequenze per prendere confidenza.',
      2: 'Nei santuari intermedi controlla i progressi per livello nella barra superiore e salva pure a metà.',
      3: 'Per completare tutti gli ottanta passaggi di un santuario affronta con calma gli ultimi livelli del Guardiano.',
    },
    'saluto',
    'Chiedi consigli per i giochi dell’isola'
  );
}

export function getCharacterDialogue(characterId: string): CharacterDialogueData | undefined {
  return CHARACTER_DIALOGUES[characterId];
}
