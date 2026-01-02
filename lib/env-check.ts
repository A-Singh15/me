export interface MissingEnvVar {
  name: string;
  description: string;
  example: string;
  required: boolean;
}

export function checkRequiredEnvVars(): MissingEnvVar[] {
  const requiredVars: MissingEnvVar[] = [
    {
      name: "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
      description: "Clerk publishable key for authentication",
      example: "pk_test_...",
      required: true,
    },
    {
      name: "CLERK_SECRET_KEY",
      description: "Clerk secret key for authentication",
      example: "sk_test_...",
      required: true,
    },
    {
      name: "POSTGRES_PRISMA_URL",
      description: "PostgreSQL database connection string for Prisma",
      example: "postgres://...",
      required: true,
    },
    {
      name: "NVIDIA_API_KEY",
      description: "PrimetymeAI (NVIDIA NIM) API key",
      example: "nvapi-...",
      required: true,
    },
  ];

  const missing = requiredVars.filter((envVar) => {
    const value = process.env[envVar.name];
    return !value || value.trim() === "";
  });

  return missing;
}

export function hasAllRequiredEnvVars(): boolean {
  return checkRequiredEnvVars().length === 0;
}

// Check if we have the essential env vars to run the app
export const hasEnvVars = !!(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  process.env.CLERK_SECRET_KEY &&
  (process.env.POSTGRES_PRISMA_URL || process.env.DATABASE_URL) &&
  (process.env.NVIDIA_API_KEY || process.env.GROQ_API_KEY)
);
