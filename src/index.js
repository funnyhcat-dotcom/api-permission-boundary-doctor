const CHECKS = [
  { id: 'role-list', points: 8, message: 'Lists roles/principals.', test: t => /(role|roles|principal|user|service account|admin|owner|member|viewer)/i.test(t) },
  { id: 'permission-list', points: 8, message: 'Lists permissions/actions.', test: t => /(permission|permissions|action|read|write|delete|manage|create|update)/i.test(t) },
  { id: 'boundary-definition', points: 9, message: 'Defines permission boundaries.', test: t => /(boundary|boundaries|cannot exceed|maximum permission|effective permission|guardrail|deny)/i.test(t) },
  { id: 'evaluation-order', points: 8, message: 'Explains evaluation order.', test: t => /(evaluation order|precedence|allow|deny|explicit deny|inherits|effective)/i.test(t) },
  { id: 'resource-scope', points: 8, message: 'Documents resource scope.', test: t => /(resource|tenant|workspace|organization|project|object|scope|ownership)/i.test(t) },
  { id: 'matrix', points: 9, message: 'Includes permission matrix.', test: t => /(matrix|table|\|.*role.*\||\|.*permission.*\|)/i.test(t) && /(GET|POST|read|write|delete|manage)/i.test(t) },
  { id: 'endpoint-mapping', points: 8, message: 'Maps endpoints/actions to permissions.', test: t => /(GET|POST|PATCH|DELETE|endpoint|API route|required permission|required role)/i.test(t) },
  { id: 'errors', points: 8, message: 'Shows authorization errors.', test: t => /(403|401|forbidden|permission_denied|not_authorized|insufficient_permission|error)/i.test(t) && /```json/i.test(t) },
  { id: 'examples', points: 8, message: 'Includes concrete examples.', test: t => /(curl|```bash|```json|Authorization|Bearer)/i.test(t) && /(permission|role|boundary|403)/i.test(t) },
  { id: 'least-privilege', points: 6, message: 'Mentions least privilege.', test: t => /(least privilege|minimum permission|minimal|avoid admin|narrow)/i.test(t) },
  { id: 'audit', points: 6, message: 'Mentions audit logs.', test: t => /(audit|log|actor|changed_by|granted|revoked|permission change)/i.test(t) },
  { id: 'testing', points: 5, message: 'Mentions testing.', test: t => /(test|testing|sandbox|fixture|simulate|policy test)/i.test(t) },
  { id: 'compatibility', points: 9, message: 'Mentions compatibility/versioning.', test: t => /(version|backward compatible|breaking|migration|deprecat|policy change|permission change)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') { const n = Number(argv[++i]); if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100'); options.minScore = n; }
    else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditPermissionBoundaryDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(permission|role)/i.test(text) && !/(boundary|effective|deny|scope)/i.test(text)) warnings.push('Permission docs should explain boundaries, scope, and effective permissions.');
  if (/(allow|deny)/i.test(text) && !/(precedence|evaluation order|explicit deny|effective)/i.test(text)) warnings.push('Allow/deny docs should define evaluation order and precedence.');
  if (/(403|forbidden)/i.test(text) && !/(required permission|required role|details|code)/i.test(text)) warnings.push('Authorization errors should tell clients which permission was missing.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'role-list': 'List roles/principals such as owner, admin, member, viewer, and service account.',
    'permission-list': 'List permissions/actions such as read, write, delete, and manage.',
    'boundary-definition': 'Define permission boundaries and maximum/effective permissions.',
    'evaluation-order': 'Explain allow/deny evaluation order and explicit deny precedence.',
    'resource-scope': 'Document tenant/workspace/project/resource scope and ownership.',
    matrix: 'Add a permission matrix mapping roles to actions.',
    'endpoint-mapping': 'Map endpoints/actions to required permissions or roles.',
    errors: 'Show structured 401/403 authorization errors.',
    examples: 'Add curl/JSON examples for allowed and denied requests.',
    'least-privilege': 'Include least privilege guidance and avoid-admin recommendations.',
    audit: 'Mention audit logs for grants, revokes, and policy changes.',
    testing: 'Mention testing/sandbox/policy fixtures.',
    compatibility: 'Explain compatibility for permission and policy changes.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-permission-boundary-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
