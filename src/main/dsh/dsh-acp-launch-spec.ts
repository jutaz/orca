import { join } from 'node:path'
import type { AcpLaunchSpec } from '../acp/launch/acp-launch-contract'
import { GENERIC_ACP_DIALECT } from '../acp/acp-dialects/acp-dialect'
import { directoryAccountBinding } from '../acp/launch/acp-account-binding'
import { deliverDshInstructions } from '../acp/launch/acp-instructions'

// Session History doesn't read dsh's session store, so no row links a chat to a dsh-tui session.
const DSH_SESSION_HISTORY = {
  rowAgents: [],
  rowSessionId: (link: { handle: { nativeId: string } }) => link.handle.nativeId,
  parseResumeArgs: () => null
} satisfies AcpLaunchSpec['sessionHistory']

// dsh's `acp` profile: standard ACP v1 over stdio, composed from the user's ~/.dsh patches.
export const DSH_LAUNCH_SPEC: AcpLaunchSpec = {
  agent: 'dsh',
  command: 'dsh',
  // The terminal agent's Command setting names `dsh-tui`, not this server.
  ignoreAgentCommandSetting: true,
  // Its permission requests offer allow-once and reject-once, which Orca answers per mode.
  args: () => ['--profile', 'acp'],
  env: {},
  dialect: GENERIC_ACP_DIALECT,
  loginCommand: [],
  // The whole home: profiles, patches, credentials and sessions.
  account: directoryAccountBinding('DSH_HOME', (homePath) => join(homePath, '.dsh')),
  installDirectories: ({ homePath }) => [join(homePath, '.local', 'bin')],
  // Only a session lists models, and dsh's ACP cannot delete one.
  modelDiscovery: {
    kind: 'unavailable',
    reason: 'DeepSeek Harness lists its models only inside a session it cannot delete'
  },
  instructions: deliverDshInstructions,
  instructionsInWorkspace: true,
  transcriptImport: null,
  sessionHistory: DSH_SESSION_HISTORY,
  // No session/load; session/resume reopens without replaying history.
  resumePreference: 'resume',
  // No session/delete: a naming task's session would land in the user's dsh history.
  keepsEverySession: true
}
