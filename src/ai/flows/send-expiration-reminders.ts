'use server';
/**
 * @fileOverview A flow to identify and send reminders for expiring licenses.
 *
 * - sendExpirationReminders - Identifies companies with expiring licenses and sends reminders.
 * - SendExpirationRemindersInput - The input type for the flow.
 * - SendExpirationRemindersOutput - The return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { Company } from '@/lib/types';
import type { NotificationSettings } from '@/lib/settings';
import { differenceInDays, format } from 'date-fns';

// Define Zod schemas that match the data types
const LicenseSchema = z.object({
  id: z.string(),
  type: z.enum([
    'Commercial', 'Fire Department', 'Advertising', 'Health', 'Food', 'Camel Breeding', 
    'Sheep Breeding', 'Farm', 'Real Estate', 'Import'
  ]),
  startDate: z.date(),
  expirationDate: z.date(),
  status: z.enum(['Active', 'Expiring Soon', 'Expired']),
});

const WorkerSchema = z.object({
  id: z.string(),
  name: z.string(),
  civilId: z.string(),
  passportNumber: z.string(),
  driversLicenseNumber: z.string(),
  passportExpiration: z.date(),
  residencyExpiration: z.date(),
});

const CompanySchema = z.object({
  id: z.string(),
  name: z.string(),
  subscriptionStatus: z.enum(['Active', 'Inactive']),
  licenses: z.array(LicenseSchema),
  workers: z.array(WorkerSchema),
});

const NotificationSettingsSchema = z.object({
    enabled: z.boolean(),
    firstReminder: z.number(),
    secondReminder: z.number(),
    finalReminder: z.number(),
});

const SendExpirationRemindersInputSchema = z.object({
  companies: z.array(CompanySchema),
  notificationSettings: NotificationSettingsSchema,
});
export type SendExpirationRemindersInput = z.infer<typeof SendExpirationRemindersInputSchema>;

const SendExpirationRemindersOutputSchema = z.object({
  sentRemindersCount: z.number().describe('The number of reminders that were sent.'),
});
export type SendExpirationRemindersOutput = z.infer<typeof SendExpirationRemindersOutputSchema>;


// This is a placeholder for a real notification service
const sendWhatsAppMessage = async (companyName: string, message: string) => {
    console.log(`=================================================`);
    console.log(`SENDING WHATSAPP NOTIFICATION to ${companyName}`);
    console.log(`MESSAGE: ${message}`);
    console.log(`=================================================`);
    // In a real app, this would call the WhatsApp API.
    // Simulating a successful send.
    return { success: true };
}


const sendExpirationRemindersFlow = ai.defineFlow(
  {
    name: 'sendExpirationRemindersFlow',
    inputSchema: SendExpirationRemindersInputSchema,
    outputSchema: SendExpirationRemindersOutputSchema,
  },
  async ({ companies, notificationSettings }) => {
    if (!notificationSettings.enabled) {
      return { sentRemindersCount: 0 };
    }

    const reminderIntervals = [
      notificationSettings.firstReminder,
      notificationSettings.secondReminder,
      notificationSettings.finalReminder,
    ].sort((a, b) => a - b); // Sort to be safe

    let sentRemindersCount = 0;
    const today = new Date();

    for (const company of companies) {
        if(company.subscriptionStatus !== 'Active') continue;

        const licensesToRemind = company.licenses.filter(license => {
            const daysUntilExpiration = differenceInDays(license.expirationDate, today);
            return daysUntilExpiration > 0 && reminderIntervals.includes(daysUntilExpiration);
        });

        if (licensesToRemind.length > 0) {
            // Construct and send a single message for all expiring licenses for this company
            const licenseDetails = licensesToRemind.map(l => 
                `- ${l.type} license, expiring on ${format(l.expirationDate, 'PPP')} (${differenceInDays(l.expirationDate, today)} days).`
            ).join('\n');
            
            const message = `Reminder for ${company.name}:\nThe following licenses require your attention:\n${licenseDetails}\nPlease take action to renew them.`;
            
            await sendWhatsAppMessage(company.name, message);
            sentRemindersCount++;
        }
    }
    
    return { sentRemindersCount };
  }
);


export async function sendExpirationReminders(
  input: { companies: Company[], notificationSettings: NotificationSettings }
): Promise<SendExpirationRemindersOutput> {
  // We need to pass data that conforms to the Zod schema, including Date objects
  const validatedInput = SendExpirationRemindersInputSchema.parse(input);
  return sendExpirationRemindersFlow(validatedInput);
}
