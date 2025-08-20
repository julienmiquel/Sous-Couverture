'use server';

/**
 * @fileOverview An AI agent that provides combination hints for a card game.
 *
 * - getCombinationHints - A function that provides combination hints based on the player's hand and discard pile.
 * - CombinationHintsInput - The input type for the getCombinationHints function.
 * - CombinationHintsOutput - The return type for the getCombinationHints function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CombinationHintsInputSchema = z.object({
  playerHand: z
    .array(z.string())
    .describe('The cards in the player\'s hand (e.g., [\