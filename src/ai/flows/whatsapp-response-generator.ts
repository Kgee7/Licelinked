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
import type { Company, License, Worker } from '@/lib/types';

// Define schemas for company and worker data (replace with actual schemas)
const LicenseSchema = z.object({
  type: z.string().describe('Type of license (e.g., Commercial, Fire Department)'),
  startDate: z.string().describe('Start date of the license'),
  expirationDate: z.string().describe('Expiration date of the license'),
  status: z.string().describe('Current status of the license (Active, Expiring Soon, Expired)'),
});

const WorkerSchema = z.object({
  name: z.string().describe('Worker name'),
  civilId: z.string().describe('Civil ID number'),
  passportNumber: z.string().describe('Passport number'),
  passportExpiration: z.string().describe('Passport expiration date'),
  residencyExpiration: z.string().describe('Residency expiration date'),
  driversLicenseNumber: z.string().describe("Driver's license number"),
});

const CompanyDataSchema = z.object({
  companyName: z.string().describe('Name of the company'),
  subscriptionStatus: z.string().describe('Subscription status of the company'),
  licenses: z.array(LicenseSchema).describe('List of licenses for the company'),
  workers: z.array(WorkerSchema).describe('List of workers employed by the company'),
  civilAffairsSignature: z.boolean().describe('Signature approval for Civil Affairs'),
  trafficSignature: z.boolean().describe('Signature approval for Traffic'),
  customsSignature: z.boolean().describe('Signature approval for Customs'),
});

const AutomatedAIResponseWithDataInputSchema = z.object({
  query: z.string().describe('The user query from WhatsApp'),
  // Add a field to pass the entire dataset to the flow
  allCompanies: z.array(CompanyDataSchema).describe('A list of all companies and their data.'),
  media: z.optional(z.string().describe(
    "Optional media file (image, video, or audio) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  )),
});
export type AutomatedAIResponseWithDataInput = z.infer<typeof AutomatedAIResponseWithDataInputSchema>;

const AutomatedAIResponseWithDataOutputSchema = z.object({
  response: z.string().describe('The AI chatbot response with relevant company data'),
});
export type AutomatedAIResponseWithDataOutput = z.infer<typeof AutomatedAIResponseWithDataOutputSchema>;

// Helper to format company data to match the Zod schema
const formatCompanyDataForAI = (company: Company) => {
  return {
    companyName: company.name,
    subscriptionStatus: company.subscriptionStatus,
    civilAffairsSignature: company.civilAffairsSignature,
    trafficSignature: company.trafficSignature,
    customsSignature: company.customsSignature,
    licenses: company.licenses.map(l => ({
      ...l,
      startDate: l.startDate.toISOString().split('T')[0],
      expirationDate: l.expirationDate.toISOString().split('T')[0],
    })),
    workers: company.workers.map(w => ({
        ...w,
        passportExpiration: w.passportExpiration.toISOString().split('T')[0],
        residencyExpiration: w.residencyExpiration.toISOString().split('T')[0],
    })),
  };
};

// Define a tool to fetch company data from the provided list
const getCompanyData = ai.defineTool(
  {
    name: 'getCompanyData',
    description: 'Fetches company data including licenses and worker information from the provided list of all companies.',
    inputSchema: z.object({
      companyName: z.string().describe('The name of the company to fetch data for.'),
      allCompanies: z.array(CompanyDataSchema).describe('The list of all available companies.'),
    }),
    outputSchema: z.union([CompanyDataSchema, z.object({ error: z.string() })]),
  },
  async (input) => {
    console.log(`Searching for company data for ${input.companyName}`);
    const company = input.allCompanies.find(c => c.companyName.toLowerCase().includes(input.companyName.toLowerCase()));
    
    if (company) {
      return company;
    }
    
    return { error: `Company with name "${input.companyName}" not found.` };
  }
);

const prompt = ai.definePrompt({
  name: 'automatedAIResponseWithDataPrompt',
  input: {schema: AutomatedAIResponseWithDataInputSchema},
  output: {schema: AutomatedAIResponseWithDataOutputSchema},
  tools: [getCompanyData],
  system: `You are a helpful AI chatbot assistant responding to user queries on WhatsApp.
  You have access to company data and can use it to answer questions about licenses and employees.
  First, identify the company the user is asking about from their query.
  Then, to get data for that specific company, you must use the getCompanyData tool. You MUST pass the identified company name and the entire 'allCompanies' list to the tool.
  Present the information in a concise and user-friendly format, like a summary.
  If the user provides an image, video, or audio file, analyze it and incorporate your analysis into the response.
  If the tool returns an error that the company is not found, inform the user politely.
  If you don't have the information for other reasons, respond politely and say you are unable to assist.`, 
  prompt: `The user's query is: "{{query}}". Here is all the available company data: {{json allCompanies}}
  {{#if media}}The user also provided this media file: {{media url=media}}{{/if}}`,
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
    // The tool needs both the target companyName and the full list (allCompanies)
    // The prompt call will automatically pass the correct inputs to the tool.
    const {output} = await prompt(input);
    return output!;
  }
);

export async function automatedAIResponseWithData(input: AutomatedAIResponseWithDataInput): Promise<AutomatedAIResponseWithDataOutput> {
  return automatedAIResponseWithDataFlow(input);
}
