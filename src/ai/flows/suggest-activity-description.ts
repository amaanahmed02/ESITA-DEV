'use server';

/**
 * @fileOverview AI agent to suggest activity descriptions based on a prompt.
 *
 * - suggestActivityDescription - A function that generates activity descriptions.
 * - SuggestActivityDescriptionInput - The input type for the suggestActivityDescription function.
 * - SuggestActivityDescriptionOutput - The return type for the suggestActivityDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestActivityDescriptionInputSchema = z.object({
  prompt: z
    .string()
    .describe('A short prompt or title for an activity.'),
});
export type SuggestActivityDescriptionInput = z.infer<typeof SuggestActivityDescriptionInputSchema>;

const SuggestActivityDescriptionOutputSchema = z.object({
  description: z.string().describe('A more detailed description of the activity.'),
});
export type SuggestActivityDescriptionOutput = z.infer<typeof SuggestActivityDescriptionOutputSchema>;

export async function suggestActivityDescription(input: SuggestActivityDescriptionInput): Promise<SuggestActivityDescriptionOutput> {
  return suggestActivityDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestActivityDescriptionPrompt',
  input: {schema: SuggestActivityDescriptionInputSchema},
  output: {schema: SuggestActivityDescriptionOutputSchema},
  prompt: `You are an expert project manager. Given the following activity prompt, generate a detailed and descriptive elaboration of the activity.\n\nActivity Prompt: {{{prompt}}}`,
});

const suggestActivityDescriptionFlow = ai.defineFlow(
  {
    name: 'suggestActivityDescriptionFlow',
    inputSchema: SuggestActivityDescriptionInputSchema,
    outputSchema: SuggestActivityDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
