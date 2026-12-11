import type { Project } from '$lib/types';

export const projects: Project[] = [
  {
    image: '/images/projects/crux.png',
    imageAlt: 'Crux documentation site',
    title: 'Crux',
    description: 'A source-first, deterministic package manager for C and C++, written in Rust, with semantic versioning, lockfiles, checksum verification and a registry of 50 curated packages.',
    techs: [
      { icon: 'https://cdn.simpleicons.org/rust', label: 'Rust' },
      { icon: 'https://cdn.simpleicons.org/cplusplus', label: 'C++' },
      { icon: 'https://cdn.simpleicons.org/cmake', label: 'CMake' },
    ],
    github: 'https://github.com/ShaharyarShakir/crux',
  },
  {
    image: '/images/projects/os-ml.png',
    imageAlt: 'Latency results for native Linux, a Linux guest and bare metal',
    title: 'OS overhead in ML inference',
    description: 'The same C neural network run on native Linux, a Linux virtual machine and a bare-metal kernel in a virtual machine. Removing the guest OS did not make a typical forward pass faster.',
    techs: [
      { icon: 'https://cdn.simpleicons.org/c', label: 'C' },
      { icon: 'https://cdn.simpleicons.org/python', label: 'Python' },
      { icon: 'https://cdn.simpleicons.org/pytorch', label: 'PyTorch' },
      { icon: 'https://cdn.simpleicons.org/qemu', label: 'QEMU' },
    ],
    github: 'https://github.com/ShaharyarShakir/os-ml',
  },
  {
    image: '/images/projects/vmsan-ui.png',
    imageAlt: 'vmsan dashboard, create virtual machine dialog',
    title: 'vmsan UI',
    description: 'A web dashboard for Firecracker microVMs. The web app runs without root and asks a separate privileged manager, over a Unix socket, to do the work.',
    techs: [
      { icon: 'https://cdn.simpleicons.org/nextdotjs', label: 'Next.js' },
      { icon: 'https://cdn.simpleicons.org/typescript', label: 'TypeScript' },
      { icon: 'https://cdn.simpleicons.org/linux', label: 'Linux' },
    ],
    github: 'https://github.com/ShaharyarShakir/200-projects/tree/main/06__full-stack/vmsan-ui',
  },
  {
    image: '/images/projects/document-copilot.png',
    imageAlt: 'Document Copilot screenshot',
    title: 'Document Copilot',
    description: 'RAG-powered document Q&A with FastAPI, pgvector, Supabase, and OpenAI. Upload any PDF and chat with it instantly.',
    techs: [
      { icon: 'https://cdn.simpleicons.org/fastapi', label: 'FastAPI' },
      { icon: 'https://cdn.simpleicons.org/postgresql', label: 'PostgreSQL' },
      { icon: 'https://cdn.simpleicons.org/supabase', label: 'Supabase' },
      { icon: 'https://cdn.simpleicons.org/react', label: 'React' },
      { icon: 'https://cdn.simpleicons.org/typescript', label: 'TypeScript' },
    ],
    href: 'https://frontend.shaharyarshakir.workers.dev/login',
    github: 'https://gitlab.com/ShaharyarShakir/document_copilot',
  },
  {
    image: '/images/projects/dispatcher.png',
    imageAlt: 'Dispatcher daily log graph',
    title: 'Dispatcher HOS & ELD',
    description: 'Full-stack commercial truck dispatching, route optimization, and FMCSA Electronic Logging Device (ELD) daily log generator.',
    techs: [
      { icon: 'https://cdn.simpleicons.org/django', label: 'Django REST' },
      { icon: 'https://cdn.simpleicons.org/python', label: 'Python' },
      { icon: 'https://cdn.simpleicons.org/react', label: 'React' },
      { icon: 'https://cdn.simpleicons.org/leaflet', label: 'Leaflet' },
    ],
    github: 'https://github.com/ShaharyarShakir/200-projects/tree/main/06__full-stack/dispatcher',
  },
];
