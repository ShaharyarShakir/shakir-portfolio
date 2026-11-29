import type { StackLayer } from '$lib/types/notebook';

/**
 * Bottom to top. Only tools that already appear in the old portfolio.
 * Which layer each one sits in is a draft: confirm.
 */
export const stack: StackLayer[] = [
  // The old portfolio has no systems project or tool. Needs input.
  { id: 'systems', label: 'systems software', tools: [] },
  { id: 'full-stack', label: 'full-stack', tools: ['Node.js', 'Express', 'FastAPI', 'Django REST', 'PostgreSQL', 'MongoDB', 'Supabase', 'Redis', 'Drizzle'] },
  { id: 'web', label: 'web', tools: ['TypeScript', 'SvelteKit', 'Svelte', 'React', 'Next.js', 'Vite', 'Tailwind CSS'] },
  { id: 'mobile', label: 'mobile', tools: ['React Native', 'Expo'] },
  { id: 'ai', label: 'ai', tools: ['OpenAI', 'Gemini', 'Mistral AI', 'Groq', 'Ollama', 'pgvector'] },
  { id: 'mlops', label: 'mlops', tools: ['MLflow', 'DVC', 'LightGBM'] },
  { id: 'devops', label: 'devops', tools: ['Docker', 'Kubernetes', 'Jenkins', 'Terraform', 'AWS EKS', 'Cloudflare', 'Nginx', 'Git'] },
];
