import * as z from 'zod';
import { ROLES } from '../api/types';

export const userSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.email('Please enter a valid email'),
  role: z.enum(ROLES, { error: 'Please select a role' })
});

export type UserFormValues = z.infer<typeof userSchema>;
