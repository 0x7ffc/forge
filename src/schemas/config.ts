import { z } from "zod";

const ForgePhaseSchema = z.object({
  id: z.string().min(1),
  skill: z.string().min(1),
  gates: z.object({
    entry: z.array(z.string()),
    exit: z.array(z.string()),
  }),
});

export const ForgeConfigSchema = z.object({
  version: z.string().min(1),
  workflow: z.object({
    name: z.string().min(1),
    phases: z.array(ForgePhaseSchema),
  }),
  integrations: z.object({
    workitem: z.object({
      provider: z.string().min(1),
    }),
    code: z.object({
      provider: z.string().min(1),
    }),
  }),
  settings: z.object({
    resumeOnFailure: z.boolean(),
    maxPhaseRetries: z.number().int().nonnegative(),
    evidenceDir: z.string().min(1),
  }),
});

export type ForgeConfig = z.infer<typeof ForgeConfigSchema>;
