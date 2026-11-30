import {
  Loveable,
  Replit,
  Bolt,
  Base44,
  Other,
  V0,
  Cursor,
  Windsurf,
  Codeium,
  Claude,
  Copilot,
  CodeWhisperer,
  Tabnine,
  CodeGPT,
  Warp,
  Bard,
  GitLabAI,
  Cody,
} from "./vibe-platform-icons"

// Prioritize the specifically requested platforms
export const vibePlatforms = [
  // Primary platforms (requested specifically)
  {
    id: "loveable",
    name: "Loveable",
    logo: <Loveable className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "AI-powered design to code platform",
    primary: true,
  },
  {
    id: "base44",
    name: "Base44",
    logo: <Base44 className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "AI-powered code transformation platform",
    primary: true,
  },
  {
    id: "v0",
    name: "v0",
    logo: <V0 className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "Vercel's AI-powered coding assistant",
    primary: true,
  },
  {
    id: "replit",
    name: "Replit",
    logo: <Replit className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "Collaborative browser-based IDE",
    primary: true,
  },
  {
    id: "bolt",
    name: "Bolt",
    logo: <Bolt className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "Lightning-fast AI code generation",
    primary: true,
  },
  {
    id: "windsurf",
    name: "Windsurf",
    logo: <Windsurf className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "AI-powered web development platform",
    primary: true,
  },
  {
    id: "cursor",
    name: "Cursor",
    logo: <Cursor className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "AI-native code editor",
    primary: true,
  },

  // Secondary platforms
  {
    id: "codeium",
    name: "Codeium",
    logo: <Codeium className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "AI coding assistant with deep context",
  },
  {
    id: "claude",
    name: "Claude",
    logo: <Claude className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "Anthropic's AI assistant for coding",
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    logo: <Copilot className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "GitHub's AI pair programmer",
  },
  {
    id: "codewhisperer",
    name: "CodeWhisperer",
    logo: <CodeWhisperer className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "Amazon's AI code companion",
  },
  {
    id: "tabnine",
    name: "Tabnine",
    logo: <Tabnine className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "AI code completion assistant",
  },
  {
    id: "codegpt",
    name: "CodeGPT",
    logo: <CodeGPT className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "GPT-powered coding extension",
  },
  {
    id: "warp",
    name: "Warp",
    logo: <Warp className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "AI-powered terminal",
  },
  {
    id: "bard",
    name: "Bard",
    logo: <Bard className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "Google's AI coding assistant",
  },
  {
    id: "gitlabai",
    name: "GitLab AI",
    logo: <GitLabAI className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "GitLab's AI code suggestions",
  },
  {
    id: "cody",
    name: "Sourcegraph Cody",
    logo: <Cody className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "AI coding assistant for repositories",
  },
  {
    id: "other",
    name: "Other Platforms",
    logo: <Other className="w-6 h-6 sm:w-10 sm:h-10" />,
    description: "Support for additional AI coding tools",
  },
]

// Export primary platforms separately for easy access
export const primaryVibePlatforms = vibePlatforms.filter((platform) => platform.primary)
