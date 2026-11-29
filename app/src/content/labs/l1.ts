import type { Lesson } from '../../contracts.js';
import w01 from './w01.js';
import w02 from './w02.js';
import w03 from './w03.js';
import w04 from './w04.js';
import w05 from './w05.js';
import w06 from './w06.js';
import w07 from './w07.js';
import w08 from './w08.js';
import w09 from './w09.js';
import w10 from './w10.js';
import w11 from './w11.js';
import w12 from './w12.js';

/** Authored lessons for section L1 "Lab Starter" (ages 11–12), keyed by week id. Each value = sixLessons(...). */
export const AUTHORED_L1: Record<string, Lesson[]> = {
  'labs-w01': w01,
  'labs-w02': w02,
  'labs-w03': w03,
  'labs-w04': w04,
  'labs-w05': w05,
  'labs-w06': w06,
  'labs-w07': w07,
  'labs-w08': w08,
  'labs-w09': w09,
  'labs-w10': w10,
  'labs-w11': w11,
  'labs-w12': w12,
};
