/** The content chunk: learn cards and question banks, loaded after the first screen (knowledge.ts loadContent). */
import { addBank, addBody } from './knowledge.ts';
import { SCIENCE_BODY } from './science-cards.ts';
import { HOMELAND_BODY } from './homeland-cards.ts';
import { GRADE2_BANKS, GRADE2_BODY } from './grade2-cards.ts';
import { STORIES } from './torah.ts';
import { TORAH_BODY } from './torah-cards.ts';
import { HOMELAND_UP, SCIENCE_UP } from './grades34-cards.ts';

Object.assign(STORIES, TORAH_BODY);
for (const [id, b] of Object.entries(SCIENCE_BODY)) addBody(`sci_${id}`, b);
for (const [id, b] of Object.entries(HOMELAND_BODY)) addBody(`mol_${id}`, b);
for (const [id, b] of Object.entries(SCIENCE_UP)) addBody(`sci_${id}`, b);
for (const [id, b] of Object.entries(HOMELAND_UP)) addBody(`mol_${id}`, b);
for (const [g, b] of Object.entries(GRADE2_BODY)) addBody(g, b);
for (const [g, asks] of Object.entries(GRADE2_BANKS)) addBank(g, asks);
