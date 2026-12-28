import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Otherwise `next dev` writes an AGENTS.md here. Ours is the CLAUDE.md at the repo root.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
