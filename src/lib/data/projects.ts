import type { Project } from '$lib/types';

export const projects: Project[] = [
  {
    image: '/images/projects/crux.png',
    imageAlt: 'Crux documentation site',
    title: 'Crux',
    description: 'A source-first, deterministic package manager for C and C++, written in Rust, with semantic versioning, lockfiles, checksum verification and a registry of 50 packages.',
    techs: [
      { icon: 'https://cdn.simpleicons.org/rust', label: 'Rust' },
      { icon: 'https://cdn.simpleicons.org/cplusplus', label: 'C++' },
      { icon: 'https://cdn.simpleicons.org/cmake', label: 'CMake' },
    ],
    github: 'https://github.com/ShaharyarShakir/crux',
    // Checked against the Crux source at v0.2.4. `learned` is left out until Shaharyar writes it.
    caseStudy: {
      problem: [
        "A C or C++ program that links two versions of the same library can fail in ugly ways: clashing symbols, or two definitions of the same thing where the language allows one. So a package manager for these languages can't just install both versions and move on.",
        "Crux allows one version of each package. It looks for a set of versions that satisfies every requirement. If there isn't one, it stops and shows the conflict.",
      ],
      build: [
        'The resolver picks packages in a fixed order, tries the newest version that fits, and backs up when a choice leads nowhere. The result goes into a lockfile. Archives are checked against their SHA-256 checksum before they are unpacked, then built from source with CMake or Meson.',
        'The hard part was knowing when an old build could be trusted. In v0.2.3, changing a compiler flag rebuilt the application but not its dependencies. A test program built with the value 2 still printed 1. Now each installed package keeps a record of the compiler and flags it was built with. If they change, Crux rebuilds it.',
        'Unpacking downloads needed the same care. A chain of symlinks, each harmless alone, could write a file outside the extraction folder. Crux now refuses to write through a symlink and checks every link again at the end.',
        "One limit remains: package builds are not sandboxed, so they run with your user's permissions.",
      ],
    },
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
