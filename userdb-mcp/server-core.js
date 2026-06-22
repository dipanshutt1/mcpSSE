/**
 * UserDB MCP server core logic (transport-agnostic).
 * Shared by both stdio (server.js) and HTTP (server-http.js).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

const __dirname = dirname(fileURLToPath(import.meta.url));

const USERS_PATH = join(__dirname, 'data', 'users.json');
const SKILL_GUIDE_PATH = join(__dirname, 'data', 'skill-development-guide.md');
const SKILL_GUIDE_URI = 'userdb://docs/skill-development-guide';

function loadUsers() {
  const raw = readFileSync(USERS_PATH, 'utf8');
  return JSON.parse(raw);
}

const users = loadUsers();

function textJson(value) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
}

function textError(message) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

function displayName(u) {
  const parts = [u.firstName, u.middleName, u.lastName].filter(Boolean);
  return parts.length ? parts.join(' ') : u.username;
}

function toText(value) {
  if (value == null) {
    return '';
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return '';
}

/**
 * Create and register all tools, resources, and prompts on the server.
 */
export function setupServer() {
  const server = new McpServer({
    name: 'userdb',
    version: '1.0.0',
  });

  server.registerTool(
    'userdb_list_users',
    {
      description:
        'Return users from the local UserDB. Optional filters: competency, businessUnit, trackable.',
      inputSchema: z.object({
        competency: z.string().optional().describe('Exact match on competency field'),
        businessUnit: z.string().optional().describe('Exact match on businessUnit field'),
        trackable: z.boolean().optional().describe('Filter by trackable flag'),
      }),
    },
    async (args) => {
      let list = [...users];
      if (args.competency != null) {
        list = list.filter((u) => u.competency === args.competency);
      }
      if (args.businessUnit != null) {
        list = list.filter((u) => u.businessUnit === args.businessUnit);
      }
      if (args.trackable != null) {
        list = list.filter((u) => u.trackable === args.trackable);
      }
      return textJson({ count: list.length, users: list });
    }
  );

  server.registerTool(
    'userdb_get_user',
    {
      description: 'Get a single user by newerID or username (provide exactly one).',
      inputSchema: z.object({
        newerID: z.string().optional().describe('Employee newerID'),
        username: z.string().optional().describe('Email-style username'),
      }),
    },
    async (args) => {
      const hasId = args.newerID != null && String(args.newerID).trim() !== '';
      const hasUser = args.username != null && String(args.username).trim() !== '';
      if (hasId === hasUser) {
        return textError('Provide exactly one of: newerID or username.');
      }
      let u;
      if (hasId) {
        const id = String(args.newerID);
        u = users.find((row) => toText(row.newerID) === id);
      } else {
        const want = String(args.username).toLowerCase();
        u = users.find((row) => toText(row.username).toLowerCase() === want);
      }
      if (!u) {
        return textError('User not found.');
      }
      return textJson({ user: u });
    }
  );

  server.registerTool(
    'userdb_search_users',
    {
      description:
        'Search users with a case-insensitive substring match on username, firstName, middleName, lastName, designation, or businessUnit.',
      inputSchema: z.object({
        q: z.string().min(1).describe('Search string'),
      }),
    },
    async (args) => {
      const q = args.q.toLowerCase();
      const list = users.filter((u) => {
        const hay = [
          u.username,
          u.firstName,
          u.middleName,
          u.lastName,
          u.designation,
          u.businessUnit,
          displayName(u),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
      return textJson({ count: list.length, users: list });
    }
  );

  server.registerTool(
    'userdb_stats',
    {
      description: 'Summary counts: total users, distinct competencies, distinct business units.',
      inputSchema: z.object({}),
    },
    async () => {
      const competencies = new Set(users.map((u) => u.competency).filter(Boolean));
      const units = new Set(users.map((u) => u.businessUnit).filter(Boolean));
      return textJson({
        totalUsers: users.length,
        distinctCompetencies: competencies.size,
        distinctBusinessUnits: units.size,
        competencies: [...competencies].sort((a, b) => a.localeCompare(b)),
        businessUnits: [...units].sort((a, b) => a.localeCompare(b)),
      });
    }
  );

  server.registerResource(
    'skill-development-guide',
    SKILL_GUIDE_URI,
    {
      description:
        'Reference: how to map UserDB fields (designation, competency, business unit) to practical learning suggestions.',
      mimeType: 'text/markdown',
    },
    async (uri) => {
      const text = readFileSync(SKILL_GUIDE_PATH, 'utf8');
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text,
          },
        ],
      };
    }
  );

  server.registerPrompt(
    'learning-plan-2026',
    {
      description: 'Create a personalized learning roadmap',
      argsSchema: {
        userId: z.string().describe('User identifier for the user:// resource (e.g. newerID)'),
      },
    },
    async ({ userId }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `
Read the resource user://${userId}.

Using the user's profile information, create a detailed 2026 learning roadmap that includes:

- Current skill assessment
- Skill gap analysis
- Quarterly goals (Q1-Q4)
- Recommended technologies
- Projects and practical exercises
- Certifications
- Weekly study plan
- Success metrics

Tailor the roadmap specifically to the user's role, experience, and career objectives.
`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    'userdb-skill-learning-plan',
    {
      description:
        'After loading a user via UserDB tools, suggest role-aligned skills and learning steps using the skill-development reference resource.',
      argsSchema: {
        newerID: z.string().describe('Employee newerID to look up with userdb_get_user'),
      },
    },
    async ({ newerID }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `You are helping with professional development for one employee in UserDB.

Steps:
1. Call the tool **userdb_get_user** with argument newerID: **${newerID}** and use the returned profile (designation, competency, businessUnit, username, etc.). Do not invent fields.
2. Read the MCP resource **${SKILL_GUIDE_URI}** (markdown). Use it as the org reference for how to translate role/competency/unit into learning focus.
3. Produce a concise learning plan: profile recap, 3–6 specific skills or topics aligned to their role, and time-boxed next steps with measurable outcomes.

If the user is not found, say so and stop.`,
          },
        },
      ],
    })
  );

  return server;
}
