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

/** Authored lessons for section B1, keyed by week id (e.g. 'builders-w01'). Each value = sixLessons(...). */
export const AUTHORED_B1: Record<string, Lesson[]> = {
  'builders-w01': w01,
  'builders-w02': w02,
  'builders-w03': w03,
  'builders-w04': w04,
  'builders-w05': w05,
  'builders-w06': w06,
  'builders-w07': w07,
  'builders-w08': w08,
  'builders-w09': w09,
  'builders-w10': w10,
  'builders-w11': w11,
  'builders-w12': w12,
};
