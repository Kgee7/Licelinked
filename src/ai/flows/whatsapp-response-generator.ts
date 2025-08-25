'use server';

/**
 * @fileOverview AI chatbot flow that automatically responds to common inquiries by fetching relevant company data and presenting it in a user-friendly format.
 *
 * - automatedAIResponseWithData - A function that handles the AI chatbot response process.
 * - AutomatedAIResponseWithDataInput - The input type for the automatedAIResponseWithData function.
 * - AutomatedAIResponseWithDataOutput - The return type for the automatedAIResponseWithData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define schemas for company and worker data (replace with actual schemas)
const LicenseSchema = z.object({
  type: z.string().describe('Type of license (e.g., Commercial, Fire Department)'),
  startDate: z.string().describe('Start date of the license'),
  expirationDate: z.string().describe('Expiration date of the license'),
});

const WorkerSchema = z.object({
  name: z.string().describe('Worker name'),
  civilId: z.string().describe('Civil ID number'),
});

const CompanyDataSchema = z.object({
  companyName: z.string().describe('Name of the company'),
  licenses: z.array(LicenseSchema).describe('List of licenses for the company'),
  workers: z.array(WorkerSchema).describe('List of workers employed by the company'),
});

const AutomatedAIResponseWithDataInputSchema = z.object({
  query: z.string().describe('The user query from WhatsApp'),
  companyName: z.string().describe('The name of the company the user is asking about'),
});
export type AutomatedAIResponseWithDataInput = z.infer<typeof AutomatedAIResponseWithDataInputSchema>;

const AutomatedAIResponseWithDataOutputSchema = z.object({
  response: z.string().describe('The AI chatbot response with relevant company data'),
});
export type AutomatedAIResponseWithDataOutput = z.infer<typeof AutomatedAIResponseWithDataOutputSchema>;

// Define a tool to fetch company data (replace with actual implementation)
const getCompanyData = ai.defineTool(
  {
    name: 'getCompanyData',
    description: 'Fetches company data including licenses and worker information.',
    inputSchema: z.object({
      companyName: z.string().describe('The name of the company to fetch data for.'),
    }),
    outputSchema: CompanyDataSchema,
  },
  async (input) => {
    // TODO: Implement the actual data fetching logic here
    // This is a placeholder implementation that returns dummy data.
    console.log(`Fetching company data for ${input.companyName}`);
    return {
      companyName: input.companyName,
      licenses: [
        {
          type: 'Commercial License',
          startDate: '2023-01-01',
          expirationDate: '2024-01-01',
        },
      ],
      workers: [
        {
          name: 'John Doe',
          civilId: '1234567890',
        },
      ],
    };
  }
);

const prompt = ai.definePrompt({
  name: 'automatedAIResponseWithDataPrompt',
  input: {schema: AutomatedAIResponseWithDataInputSchema},
  output: {schema: AutomatedAIResponseWithDataOutputSchema},
  tools: [getCompanyData],
  system: `You are a helpful AI chatbot assistant responding to user queries on WhatsApp.
  You have access to company data and can use it to answer questions about licenses and employees.
  If the user asks about a company's licenses or employees, use the getCompanyData tool to retrieve the information.
  Present the information in a concise and user-friendly format.
  If you don't have the information, respond politely and say you are unable to assist.`, 
  prompt: `{{query}}`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const automatedAIResponseWithDataFlow = ai.defineFlow(
  {
    name: 'automatedAIResponseWithDataFlow',
    inputSchema: AutomatedAIResponseWithDataInputSchema,
    outputSchema: AutomatedAIResponseWithDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

export async function automatedAIResponseWithData(input: AutomatedAIResponseWithDataInput): Promise<AutomatedAIResponseWithDataOutput> {
  return automatedAIResponseWithDataFlow(input);
}
