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
    // Checked against the Crux source at v0.2.4.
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
      learned: [
        "A cached build is only safe to reuse if I know everything that went into it. The version number was not enough: the compiler and its flags matter just as much.",
        "Checking each file on its own is not enough either. The symlink problem was made of steps that each looked safe, so the check has to cover the result as well.",
      ],
    },
  },
  {
    image: '/images/projects/vmgen.png',
    imageAlt: 'vmgen dashboard in a terminal, showing one running machine and its tools',
    title: 'vmgen',
    description: 'A small Debian virtual machine for each project, made from one command in a few seconds. Code stays in its folder; tools, servers and databases run inside the machine.',
    techs: [
      { icon: 'https://cdn.simpleicons.org/go', label: 'Go' },
      { icon: 'https://cdn.simpleicons.org/qemu', label: 'QEMU' },
      { icon: 'https://cdn.simpleicons.org/linux', label: 'Linux' },
      { icon: 'https://cdn.simpleicons.org/nixos', label: 'Nix' },
    ],
    href: 'https://shaharyarshakir.github.io/vmgen/',
    github: 'https://github.com/ShaharyarShakir/vmgen',
    // Checked against the vmgen source and its test notes on 2026-12-26.
    caseStudy: {
      problem: [
        "Every project wants its own tools, servers and databases, and installing them all on one laptop gets messy. It is also risky: an install script from a stranger's repository can read whatever I can read.",
        "I wanted each project in its own virtual machine without the usual wait or the memory cost. My laptop has 8 GB of RAM.",
      ],
      build: [
        "vmgen up reads the project's files, shows a plan and makes the machine. Tools such as Node and Rust are downloaded once and shared read-only with every machine, so a new one is ready in two to three seconds when its tools are already there. An idle machine stops by itself.",
        "The hard part was closing the ways out. A virtual machine sounds sealed, but servers on my laptop still answered on its network addresses, and every machine could write to the shared download cache. Now a firewall rule refuses the laptop's own addresses, and each machine writes to a private layer over the cache.",
        "Starting was harder than it looked too. An editor opens several connections at once, and each one tried to start the same machine. In my test all nine attempts failed and left it unreachable. With one lock per machine, all fifteen passed.",
        "One limit remains: a normal machine can still reach the internet and other devices on the local network. Code I don't trust goes in vmgen try, which allows only a short list of sites.",
      ],
      learned: [
        "Isolation is a list of doors, and I only found the open ones by trying them from inside. So vmgen doctor boots a real machine and tries those doors itself.",
        "Tests with stand-ins were not enough. The startup failure and the open network addresses only showed up on real machines.",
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
    // Numbers from docs/report.md, final run of 30 rounds.
    caseStudy: {
      problem: [
        "People often assume an operating system slows a program down. I wanted to know how much that matters for running a small neural network, and whether removing the system would help.",
        "The answer is easy to get wrong. If the code, compiler settings or machine differ between two tests, the result says nothing about the operating system.",
      ],
      build: [
        "I trained a small digit classifier in PyTorch and wrote the part that runs it in C, with no C library and no memory allocation. The same C files go into a Linux program and into a kernel that boots with no operating system under it. A check on the compiled code confirms that both contain the same instructions.",
        "I wrote down what I expected first, then ran 30 rounds in random order on native Linux, in a Linux virtual machine and in an identical virtual machine with only my kernel. All three gave the same output, bit for bit.",
        "A typical pass took 1,331 ns with Linux and 1,333 ns without it. Over two million passes the version without Linux finished 1.8% sooner. The large differences were elsewhere: it was ready in 337 ms instead of 1,819 ms and needed far less memory.",
        "The kernel ran in a virtual machine, not directly on hardware, and the model fits in the processor's cache. The result covers that case only.",
      ],
      learned: [
        "Two of my guesses were wrong. I expected Linux to have more slow passes at the 99th percentile, and found no difference there. I expected similar energy use, and the version without Linux used 5.2% more. I can't explain that yet, and the report says so.",
        "The typical time hid the real difference. It was almost the same in both, and the 1.8% came from rare slow passes that only showed up in the average.",
      ],
    },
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
    caseStudy: {
      problem: [
        "Firecracker runs very small virtual machines, but creating one needs root for its network and isolation setup. The quick way to put a web page in front of that is to run the web server as root. Then any bug in the web app is a bug with full control of the computer.",
      ],
      build: [
        "I split it in two. The Next.js app runs as a normal user with no sudo rights. A separate manager runs as root and does only the virtual machine work. They talk over a Unix socket that only one system group can open.",
        "The manager doesn't trust what it receives. It limits the size of each request, checks it, and accepts only the methods it knows. Its replies are built field by field, so the secret token for each machine is never copied into the machine data the app gets.",
        "It also refuses to start when something is off: if another manager is already listening, if the path holds an ordinary file, or if the socket can't be given to the right group. Starting with weaker permissions would look fine and protect nothing.",
        "One limit remains: the web app has no login yet. Anyone who can open the page can control the machines, so it has to stay on my own computer.",
      ],
      learned: [
        "Separating the privilege was a design decision, not a setting to add later. Once the app has root, the rest of the protection means nothing.",
        "The two sides describe their messages separately, so they can drift apart. A test now compares them and fails when they disagree.",
      ],
    },
  },
  {
    image: '/images/projects/document-copilot.png',
    imageAlt: 'Document Copilot screenshot',
    title: 'Document Copilot',
    description: 'Ask questions about company filings in plain English and get answers with sources. If a source does not support the answer, the answer is not shown.',
    techs: [
      { icon: 'https://cdn.simpleicons.org/fastapi', label: 'FastAPI' },
      { icon: 'https://cdn.simpleicons.org/postgresql', label: 'PostgreSQL' },
      { icon: 'https://cdn.simpleicons.org/supabase', label: 'Supabase' },
      { icon: 'https://cdn.simpleicons.org/react', label: 'React' },
      { icon: 'https://cdn.simpleicons.org/typescript', label: 'TypeScript' },
    ],
    href: 'https://frontend.shaharyarshakir.workers.dev/login',
    github: 'https://gitlab.com/ShaharyarShakir/document_copilot',
    caseStudy: {
      problem: [
        "Company filings are long, and a chatbot that answers from them can sound right and be wrong. For an analyst, an answer without a source they can check is not much use.",
        "I built this around a made-up client, a small investment research firm, with annual reports from Apple, Amazon, Google, Microsoft and Nvidia.",
      ],
      build: [
        "Each question is searched two ways: by meaning, and by exact words. Meaning finds a passage that uses different wording. Exact words find names and terms. A passage that ranks well in both lists comes out on top, and its neighbours come with it for context.",
        "The model must cite a passage for each claim. Before the answer is shown, code checks that every citation points to a passage it really retrieved, and a second model checks that the passage supports the claim. If that fails, it tries once more. If it fails again, the user gets an error and not the answer.",
        "The filings needed their own work. Financial tables lose their meaning when they are cut up as plain text, so tables are extracted separately and long ones keep their header row in every piece.",
        "One limit remains: the last check is also a language model, so it can be wrong. It lowers the risk and doesn't remove it.",
      ],
      learned: [
        "Asking a model to cite its sources is not enough. The rules that can be checked with ordinary code, such as whether the passage exists, should be, and the model should only judge what code can't.",
        "\"I don't have enough evidence\" has to be a proper answer. Without it, the model is pushed to fill the gap.",
      ],
    },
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
    caseStudy: {
      problem: [
        "Truck drivers in the United States have strict limits: 11 hours of driving in a shift, a 14-hour window to do it in, a 30-minute break after 8 hours of driving, and 70 hours of work in 8 days. A long trip has to be planned around all of them, and each day needs a log sheet that adds up to 24 hours.",
      ],
      build: [
        "The planner takes the route and the hours already used, then moves through the trip one stretch at a time. For each stretch it works out how far the driver can go before the next limit, which may be a break, sleep, the weekly total, fuel or the destination. The nearest one wins. It adds that stop, updates the clocks and carries on.",
        "The daily logs come from the same list of events. An event that crosses midnight is split between two days, its miles are shared by time, and gaps are filled as off duty. The tests check that each day comes to 24 hours.",
        "One limit remains: it plans with the average speed for the whole route, so it doesn't know about traffic or slow roads.",
      ],
      learned: [
        "The rules looked like a pile of special cases until I asked one question at every step: which limit comes first? After that each rule was one more number to compare.",
        "Keeping the plan and the log sheets separate helped. The planner thinks in stretches of driving and the log thinks in calendar days, and mixing the two would have made both harder to follow.",
      ],
    },
  },
];
