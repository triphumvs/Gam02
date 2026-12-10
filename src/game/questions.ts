import type { TriviaQuestion } from './types';
import { CHOICE_QUESTIONS } from './bank/choiceQuestions';
import { TRUE_FALSE_QUESTIONS } from './bank/trueFalseQuestions';
import { IMAGE_QUESTIONS } from './bank/imageQuestions';
import { EMOJI_QUESTIONS } from './bank/emojiQuestions';
import { ORDER_QUESTIONS } from './bank/orderQuestions';
import { MAP_QUESTIONS } from './bank/mapQuestions';
import { ESTIMATE_QUESTIONS } from './bank/estimateQuestions';
import { ODD_ONE_QUESTIONS } from './bank/oddOneQuestions';
import { EXPANDED_PACK_A_QUESTIONS } from './bank/expandedPackA';
import { EXPANDED_PACK_B_QUESTIONS } from './bank/expandedPackB';
import { MEGA_PACK_1_QUESTIONS } from './bank/mega/pack1';
import { MEGA_PACK_2_QUESTIONS } from './bank/mega/pack2';
import { MEGA_PACK_3_QUESTIONS } from './bank/mega/pack3';
import { MEGA_PACK_4_QUESTIONS } from './bank/mega/pack4';
import { MEGA_IMAGE_QUESTIONS } from './bank/mega/formatImagePack';
import { MEGA_EMOJI_QUESTIONS } from './bank/mega/formatEmojiPack';
import { MEGA_MAP_QUESTIONS } from './bank/mega/formatMapPack';
import { MEGA_ORDER_QUESTIONS } from './bank/mega/formatOrderPack';
import { ATLAS_COMPILED_QUESTIONS } from './bank/atlas/compiler';

export {
  CHOICE_QUESTIONS,
  TRUE_FALSE_QUESTIONS,
  IMAGE_QUESTIONS,
  EMOJI_QUESTIONS,
  ORDER_QUESTIONS,
  MAP_QUESTIONS,
  ESTIMATE_QUESTIONS,
  ODD_ONE_QUESTIONS,
  EXPANDED_PACK_A_QUESTIONS,
  EXPANDED_PACK_B_QUESTIONS,
  MEGA_PACK_1_QUESTIONS,
  MEGA_PACK_2_QUESTIONS,
  MEGA_PACK_3_QUESTIONS,
  MEGA_PACK_4_QUESTIONS,
  MEGA_IMAGE_QUESTIONS,
  MEGA_EMOJI_QUESTIONS,
  MEGA_MAP_QUESTIONS,
  MEGA_ORDER_QUESTIONS,
  ATLAS_COMPILED_QUESTIONS,
};

export const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  ...CHOICE_QUESTIONS,
  ...TRUE_FALSE_QUESTIONS,
  ...IMAGE_QUESTIONS,
  ...EMOJI_QUESTIONS,
  ...ORDER_QUESTIONS,
  ...MAP_QUESTIONS,
  ...ESTIMATE_QUESTIONS,
  ...ODD_ONE_QUESTIONS,
  ...EXPANDED_PACK_A_QUESTIONS,
  ...EXPANDED_PACK_B_QUESTIONS,
  ...MEGA_PACK_1_QUESTIONS,
  ...MEGA_PACK_2_QUESTIONS,
  ...MEGA_PACK_3_QUESTIONS,
  ...MEGA_PACK_4_QUESTIONS,
  ...MEGA_IMAGE_QUESTIONS,
  ...MEGA_EMOJI_QUESTIONS,
  ...MEGA_MAP_QUESTIONS,
  ...MEGA_ORDER_QUESTIONS,
  ...ATLAS_COMPILED_QUESTIONS,
];
