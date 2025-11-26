'use server';

/**
 * @fileOverview Implements the admin upload functionality with reasoning for document categorization.
 *
 * - adminUploadReasoning - A function that takes a file and suggests categories using AI reasoning.
 * - AdminUploadReasoningInput - The input type for the adminUploadReasoning function.
 * - AdminUploadReasoningOutput - The return type for the adminUploadReasoning function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdminUploadReasoningInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      "The uploaded file's data, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  fileName: z.string().describe('The name of the uploaded file.'),
});
export type AdminUploadReasoningInput = z.infer<typeof AdminUploadReasoningInputSchema>;

const AdminUploadReasoningOutputSchema = z.object({
  suggestedCategories: z
    .array(z.string())
    .describe('Suggested categories for the document based on its content.'),
});
export type AdminUploadReasoningOutput = z.infer<typeof AdminUploadReasoningOutputSchema>;

export async function adminUploadReasoning(
  input: AdminUploadReasoningInput
): Promise<AdminUploadReasoningOutput> {
  return adminUploadReasoningFlow(input);
}

const adminUploadReasoningPrompt = ai.definePrompt({
  name: 'adminUploadReasoningPrompt',
  input: {schema: AdminUploadReasoningInputSchema},
  output: {schema: AdminUploadReasoningOutputSchema},
  prompt: `You are an expert document categorization assistant for a restaurant order form management system.
  Based on the content of the uploaded file, suggest relevant categories for the document.
  Consider categories like "inventory", "customer order", "staff schedules", etc.
  The filename is {{{fileName}}}.
  Here is the document content: {{media url=fileDataUri}}
  Return a JSON array of suggested categories.
  Make sure to only return the array.
  Do not include any explanation.`,
});

const adminUploadReasoningFlow = ai.defineFlow(
  {
    name: 'adminUploadReasoningFlow',
    inputSchema: AdminUploadReasoningInputSchema,
    outputSchema: AdminUploadReasoningOutputSchema,
  },
  async input => {
    const {output} = await adminUploadReasoningPrompt(input);
    return output!;
  }
);

