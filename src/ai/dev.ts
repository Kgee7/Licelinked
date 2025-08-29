import { config } from 'dotenv';
config();

import '@/ai/flows/whatsapp-response-generator.ts';
import '@/ai/flows/whatsapp-message-summarizer.ts';
import '@/ai/flows/send-expiration-reminders.ts';
