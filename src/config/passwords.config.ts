/**
 * Passwords configuration for Terrarkana (Ars Mathematica & Ludus Aenigmatum).
 * Entering a password word restores that territory and triggers a cascade unlock
 * of all prerequisite territories within the realm.
 *
 * SECURITY NOTICE: Client-side obfuscated classroom/progression keywords only.
 * Not real cryptographic security.
 */

export interface TerritoryPassword {
  territoryIndex: number;
  territoryId: string;
  territoryName: string;
  gradeLevel: 6 | 7 | 8;
  password: string;
  descriptionItalian: string;
}

const SUMMATERRA_PASSWORDS_LIST: TerritoryPassword[] = [
  {
    territoryIndex: 1,
    territoryId: 'num_burgus_calculi',
    territoryName: 'Burgus Calculi (Il Borgo del Calcolo Naturale)',
    gradeLevel: 6,
    password: 'rapidofalco',
    descriptionItalian: 'La parola del falco che calcola rapido sui ponti di Numeralia.',
  },
  {
    territoryIndex: 2,
    territoryId: 'num_vallis_fractionum',
    territoryName: 'Vallis Fractionum (La Valle delle Frazioni)',
    gradeLevel: 6,
    password: 'saggiogufo',
    descriptionItalian: 'La parola del gufo che divide equamente i saperi lungo il fiume.',
  },
  {
    territoryIndex: 3,
    territoryId: 'num_planities_geometrica',
    territoryName: 'Planities Geometrica (La Piana della Geometria)',
    gradeLevel: 6,
    password: 'agilelince',
    descriptionItalian: 'La parola della lince che misura angoli e perimetri con agilità.',
  },
  {
    territoryIndex: 4,
    territoryId: 'num_mercatus_ratiocinii',
    territoryName: 'Mercatus Ratiocinii (Il Mercato delle Prime Sfide)',
    gradeLevel: 6,
    password: 'gentileape',
    descriptionItalian: 'La parola dell\'ape che organizza rapporti, equivalenze e problemi a tappe.',
  },
  {
    territoryIndex: 5,
    territoryId: 'ari_arx_rationalis',
    territoryName: 'Arx Rationalis (La Roccaforte dei Segni e Potenze)',
    gradeLevel: 7,
    password: 'forteorso',
    descriptionItalian: 'La parola dell\'orso che padroneggia le potenze e i numeri relativi.',
  },
  {
    territoryIndex: 6,
    territoryId: 'ari_fabrica_proportionum',
    territoryName: 'Fabrica Proportionum (La Fucina delle Proporzioni)',
    gradeLevel: 7,
    password: 'fierolupo',
    descriptionItalian: 'La parola del lupo che forgia equilibri perfetti e percentuali.',
  },
  {
    territoryIndex: 7,
    territoryId: 'ari_fortalitium_pythagorae',
    territoryName: 'Fortalitium Pythagorae (La Fortezza di Pitagora)',
    gradeLevel: 7,
    password: 'astutavolpe',
    descriptionItalian: 'La parola dell\'astuta volpe che svela le terne pitagoriche e le aree.',
  },
  {
    territoryIndex: 8,
    territoryId: 'ari_portus_problematum',
    territoryName: 'Portus Problematum (Il Porto dei Grandi Problemi)',
    gradeLevel: 7,
    password: 'tenacedelfino',
    descriptionItalian: 'La parola del delfino che naviga tra espressioni e rotte matematiche.',
  },
  {
    territoryIndex: 9,
    territoryId: 'eni_fauces_irrationalium',
    territoryName: 'Fauces Irrationalium (La Gola delle Radici)',
    gradeLevel: 8,
    password: 'nobilecervo',
    descriptionItalian: 'La parola del cervo che attraversa i numeri reali e le radici.',
  },
  {
    territoryIndex: 10,
    territoryId: 'eni_sanctuarium_aequationum',
    territoryName: 'Sanctuarium Aequationum (Il Santuario delle Equazioni)',
    gradeLevel: 8,
    password: 'bravocastoro',
    descriptionItalian: 'La parola del castoro che bilancia formule inverse ed equazioni.',
  },
  {
    territoryIndex: 11,
    territoryId: 'eni_arx_solidorum',
    territoryName: 'Arx Solidorum et Cartesii (La Cittadella dei Solidi e Cartesio)',
    gradeLevel: 8,
    password: 'calmotasso',
    descriptionItalian: 'La parola del tasso che mappa solidi e coordinate cartesiane.',
  },
  {
    territoryIndex: 12,
    territoryId: 'eni_culmen_arcani',
    territoryName: 'Culmen Arcani (La Vetta delle Antiche Rune)',
    gradeLevel: 8,
    password: 'fieraaquila',
    descriptionItalian: 'La parola della fiera aquila che domina le rune finali di Enigmora.',
  },
];

const LOGIC_PASSWORDS_LIST: TerritoryPassword[] = [
  {
    territoryIndex: 1,
    territoryId: 'logic_iter_sequentiarum',
    territoryName: 'Hodos Akolouthion (Sequenze Logiche)',
    gradeLevel: 6,
    password: 'auratocigno',
    descriptionItalian: 'La parola del cigno che segue il ritmo aureo delle successioni logiche.',
  },
  {
    territoryIndex: 2,
    territoryId: 'logic_silva_matricum',
    territoryName: 'Alsos Pinakon (Matrici Logiche)',
    gradeLevel: 7,
    password: 'saviaceppo',
    descriptionItalian: 'La parola del saggio gufo che discerne le matrici geometriche e le rotazioni.',
  },
  {
    territoryIndex: 3,
    territoryId: 'logic_forum_aenigmatum',
    territoryName: 'Agora Ainigmaton (Equazioni Visive)',
    gradeLevel: 7,
    password: 'vigilelince',
    descriptionItalian: 'La parola della lince che calcola il valore segreto di ogni simbolo sacro.',
  },
  {
    territoryIndex: 4,
    territoryId: 'logic_libra_mercatoris',
    territoryName: 'Zygos Emporou (Bilance Interattive)',
    gradeLevel: 7,
    password: 'equogrillo',
    descriptionItalian: 'La parola del grillo che sa mantenere l\'equilibrio perfetto sui due piatti.',
  },
  {
    territoryIndex: 5,
    territoryId: 'logic_templum_quadratorum',
    territoryName: 'Naos Tetragonon (Quadrati Magici)',
    gradeLevel: 7,
    password: 'nobilescarabeo',
    descriptionItalian: 'La parola dello scarabeo che compone le somme del quadrato magico di Lo Shu.',
  },
  {
    territoryIndex: 6,
    territoryId: 'logic_officina_segmentorum',
    territoryName: 'Ergasterion Tmematon (Fiammiferi e Segmenti)',
    gradeLevel: 6,
    password: 'ardentechimera',
    descriptionItalian: 'La parola della chimera che muove i fiammiferi con abilità algebrica e geometrica.',
  },
  {
    territoryIndex: 7,
    territoryId: 'logic_crypta_codicis',
    territoryName: 'Krypte Kodikon (Decifrazione Codici)',
    gradeLevel: 8,
    password: 'segretoserpente',
    descriptionItalian: 'La parola del serpente che decifra i cilindri e le combinazioni auree.',
  },
  {
    territoryIndex: 8,
    territoryId: 'logic_sanctuarium_numerorum',
    territoryName: 'Hieron Arithmon (Sudoku del Tempio)',
    gradeLevel: 6,
    password: 'divinoippocampo',
    descriptionItalian: 'La parola dell\'ippocampo che armonizza ogni riga e colonna del tempio.',
  },
  {
    territoryIndex: 9,
    territoryId: 'logic_pixelarium',
    territoryName: 'Pixelarion Eikonon (Nonogram Pixel Logic)',
    gradeLevel: 8,
    password: 'argenteagazza',
    descriptionItalian: 'La parola della gazza che svela il disegno nascosto tra i pixel e gli indizi.',
  },
  {
    territoryIndex: 10,
    territoryId: 'logic_atrium_figurarum',
    territoryName: 'Aule Schematon (Tangram Geometrico)',
    gradeLevel: 7,
    password: 'armonicoairone',
    descriptionItalian: 'La parola dell\'airone che incastra i 7 Tan conservando l\'area euclidea.',
  },
  {
    territoryIndex: 11,
    territoryId: 'logic_domus_quinque',
    territoryName: 'Pente Oikiai (Cinque Case di Einstein)',
    gradeLevel: 8,
    password: 'tenacededalo',
    descriptionItalian: 'La parola di Dedalo che risolve le relazioni di vicinato con logica ferrea.',
  },
  {
    territoryIndex: 12,
    territoryId: 'logic_labyrinthus_logicus',
    territoryName: 'Labyrinthos Logikes (Labirinto Booleano 2D)',
    gradeLevel: 8,
    password: 'vittoriosopegaso',
    descriptionItalian: 'La parola del pegaso che varca la soglia finale verso Polis ton Ainigmaton.',
  },
];

export const TERRITORY_PASSWORDS: Record<string, TerritoryPassword> = {
  ...Object.fromEntries(SUMMATERRA_PASSWORDS_LIST.map((p) => [p.territoryId, p])),
  ...Object.fromEntries(LOGIC_PASSWORDS_LIST.map((p) => [p.territoryId, p])),
  // Legacy key lookup aliases preserved for backward compatibility
  t1_borgo_calcolo: SUMMATERRA_PASSWORDS_LIST[0],
  t2_valle_frazioni: SUMMATERRA_PASSWORDS_LIST[1],
  t3_pianure_geometriche: SUMMATERRA_PASSWORDS_LIST[2],
  t10_santuario_sudoku: SUMMATERRA_PASSWORDS_LIST[3],
  t4_roccaforte_razionali: SUMMATERRA_PASSWORDS_LIST[4],
  t5_fucina_proporzioni: SUMMATERRA_PASSWORDS_LIST[5],
  t6_fortezza_pitagora: SUMMATERRA_PASSWORDS_LIST[6],
  t11_contrada_cinque_case: SUMMATERRA_PASSWORDS_LIST[7],
  t7_gola_irrazionali: SUMMATERRA_PASSWORDS_LIST[8],
  t8_santuario_equazioni: SUMMATERRA_PASSWORDS_LIST[9],
  t9_torre_cartesio: SUMMATERRA_PASSWORDS_LIST[10],
  t12_labirinto_sommaterra: SUMMATERRA_PASSWORDS_LIST[11],
};

/**
 * Master passcodes for hidden elements.
 * "canepastore" unlocks both the secret journal (Diario Segreto) and the teacher dashboard.
 *
 * SECURITY NOTICE: Obfuscated client-side gating only (readable in frontend JS).
 * Does not constitute real authentication or cryptographic protection.
 */
export const MASTER_PASSCODE = 'canepastore';

/**
 * Returns the territory associated with a given password string (case-insensitive, trimmed, hyphen/space-tolerant).
 */
export function findTerritoryByPassword(input: string): TerritoryPassword | null {
  const normalized = input.trim().toLowerCase().replace(/[\s\-_]+/g, '');
  const aliased = normalized === 'astutovolpe' ? 'astutavolpe' : normalized;
  for (const item of [...SUMMATERRA_PASSWORDS_LIST, ...LOGIC_PASSWORDS_LIST]) {
    const itemNorm = item.password.replace(/[\s\-_]+/g, '');
    if (itemNorm === aliased) {
      return item;
    }
  }
  return null;
}
