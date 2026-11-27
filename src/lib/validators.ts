import { z } from 'zod';
import { serviceOptions } from '@/content/site';
import { normalisePhone } from '@/lib/lead';

// PRD v1.1 FR-3 fields. Phone is normalised to +94XXXXXXXXX before validation.
export const consultationSchema = z.object({
  firstName: z.string().trim().min(2, 'Enter your first name (at least 2 characters).').max(50, 'Use 50 characters or fewer.'),
  lastName: z.string().trim().min(1, 'Enter your last name.').max(50, 'Use 50 characters or fewer.'),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string().transform(normalisePhone).pipe(z.string().regex(/^\+94\d{9}$/, 'Enter a Sri Lankan number, e.g. +94 76 210 0777 or 076 210 0777.')),
  companyName: z.string().trim().max(100).optional(),
  service: z.enum(serviceOptions.map((s) => s.slug) as unknown as [string, ...string[]], { errorMap: () => ({ message: 'Choose a service.' }) }),
  preferredLanguage: z.enum(['', 'English', 'Tamil', 'Sinhala']).optional(),
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters).').max(2000, 'Use 2000 characters or fewer.'),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please agree so we can contact you.' }) }),
  website: z.string().max(0).optional(), // honeypot
});
export type ConsultationInput = z.input<typeof consultationSchema>;
export type Consultation = z.output<typeof consultationSchema>;
