'use server';
/**
 * @fileOverview Summarizes long WhatsApp conversations to quickly understand the context.
 *
 * - summarizeWhatsappConversation - A function that summarizes WhatsApp conversations.
 * - SummarizeWhatsappConversationInput - The input type for the summarizeWhatsappConversation function.
 * - SummarizeWhatsappConversationOutput - The return type for the summarizeWhatsappConversation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeWhatsappConversationInputSchema = z.object({
  conversationText: z
    .string()
    .describe('The complete text of the WhatsApp conversation to summarize.'),
});
export type SummarizeWhatsappConversationInput = z.infer<typeof SummarizeWhatsappConversationInputSchema>;

const SummarizeWhatsappConversationOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise summary of the WhatsApp conversation, highlighting key requests or issues.'
    ),
});
export type SummarizeWhatsappConversationOutput = z.infer<typeof SummarizeWhatsappConversationOutputSchema>;

export async function summarizeWhatsappConversation(
  input: SummarizeWhatsappConversationInput
): Promise<SummarizeWhatsappConversationOutput> {
  return summarizeWhatsappConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeWhatsappConversationPrompt',
  input: {schema: SummarizeWhatsappConversationInputSchema},
  output: {schema: SummarizeWhatsappConversationOutputSchema},
  prompt: `You are an AI assistant tasked with summarizing WhatsApp conversations for busy administrators.

  Your goal is to provide a concise summary that highlights key requests, issues, or important information within the conversation.

  Here is the WhatsApp conversation text:
  {{conversationText}}

  Please provide a summary that allows the administrator to quickly understand the context and take appropriate action.
  `,
});

const summarizeWhatsappConversationFlow = ai.defineFlow(
  {
    name: 'summarizeWhatsappConversationFlow',
    inputSchema: SummarizeWhatsappConversationInputSchema,
    outputSchema: SummarizeWhatsappConversationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
