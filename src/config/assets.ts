// Centralized ES-module image asset registry so Vite (with base: './') bundles all artworks cleanly offline.
import regionArsMathematicaImg from '../assets/images/region_ars_mathematica_1794776817107.jpg';
import regionLudusAenigmatumImg from '../assets/images/region_ludus_aenigmatum_1794776817295.jpg';
import chapterNumeraliaMapImg from '../assets/images/chapter_numeralia_map_1794776818255.jpg';
import chapterArithmosMapImg from '../assets/images/chapter_arithmos_map_1794776817935.jpg';
import chapterEnigmoraMapImg from '../assets/images/chapter_enigmora_map_1794776818681.jpg';
import sommaterraLatinMapImg from '../assets/images/sommaterra_latin_map_1793819414709.jpg';
import choraIslandMapImg from '../assets/images/chora_island_final_1794526129497.jpg';
import portraitFibonacciImg from '../assets/images/portrait_fibonacci_1793652019580.jpg';
import portraitIpaziaImg from '../assets/images/portrait_ipazia_1793652021689.jpg';
import portraitLeonardoImg from '../assets/images/portrait_leonardo_1793652022397.jpg';

export const REALM_ASSETS = {
  arsMathematicaHero: regionArsMathematicaImg,
  ludusAenigmatumHero: regionLudusAenigmatumImg,
  sommaterraMasterMap: sommaterraLatinMapImg,
  choraIslandMap: choraIslandMapImg,
  chapterMaps: {
    numeralia: chapterNumeraliaMapImg,
    arithmos: chapterArithmosMapImg,
    enigmora: chapterEnigmoraMapImg,
  },
  portraits: {
    fibonacci: portraitFibonacciImg,
    ipazia: portraitIpaziaImg,
    leonardo: portraitLeonardoImg,
  },
} as const;
