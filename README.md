# api-permission-boundary-doctor

A tiny zero-dependency CLI that grades API documentation for permission boundary quality. It helps teams document roles, permissions, boundaries, evaluation order, resource scope, permission matrices, endpoint mappings, authorization errors, examples, least privilege, audit logs, testing, and compatibility.

## Why people use it

Permission docs should answer:

- Which roles/principals exist?
- Which permissions/actions exist?
- What is the maximum permission boundary?
- How are allow and deny rules evaluated?
- Are permissions scoped to tenant, workspace, project, or resource?
- Which endpoint requires which permission?
- What 403 error does a client receive?

`api-permission-boundary-doctor` turns those questions into a repeatable score.

## Run

```bash
npx api-permission-boundary-doctor docs/permissions.md
npx api-permission-boundary-doctor README.md --min-score 90
npx api-permission-boundary-doctor docs/permissions.md --json
```

No dependencies. Node.js 18+.

## What it checks

- Roles/principals
- Permissions/actions
- Permission boundary definition
- Allow/deny evaluation order
- Resource/tenant/workspace scope
- Permission matrix
- Endpoint/action mapping
- Authorization errors
- Concrete examples
- Least privilege
- Audit logs
- Testing/sandbox fixtures
- Compatibility/versioning

## CLI

```text
api-permission-boundary-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]
```

Exit codes:

- `0` passes the minimum score
- `1` fails the minimum score
- `2` invalid CLI usage or unreadable file

## Development

```bash
npm test
npm run check
```

## License

MIT
