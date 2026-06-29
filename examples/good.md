# Permission boundaries

Permissions are evaluated inside a workspace boundary. A role grants allowed actions, but the effective permission cannot exceed the user's permission boundary, resource ownership, and explicit deny policies.

## Roles and permissions

Principals can be users or service accounts. Built-in roles are `owner`, `admin`, `member`, and `viewer`.

| Role | invoices:read | invoices:write | users:manage | audit:read | api_keys:manage |
|---|---:|---:|---:|---:|---:|
| owner | yes | yes | yes | yes | yes |
| admin | yes | yes | yes | yes | no |
| member | yes | yes | no | no | no |
| viewer | yes | no | no | no | no |
| service account | custom | custom | no | custom | no |

Use least privilege: give service accounts only the minimum permission required for the integration. Avoid admin roles for automation.

## Evaluation order

Effective permission is calculated in this order:

1. Authenticate the principal.
2. Check tenant/workspace/project/resource scope and ownership.
3. Apply explicit deny policies. Explicit deny always wins.
4. Apply the principal role and custom permissions.
5. Apply the permission boundary as the maximum permission guardrail.
6. Authorize or return `403 permission_denied`.

A permission boundary can reduce access but cannot grant access by itself. For example, if a service account has `invoices:write` but the boundary allows only `invoices:read`, the effective permission is read-only.

## Endpoint mapping

| Method | Endpoint | Required permission |
|---|---|---|
| GET | `/v1/invoices` | `invoices:read` |
| POST | `/v1/invoices` | `invoices:write` |
| PATCH | `/v1/invoices/{id}` | `invoices:write` and resource ownership |
| DELETE | `/v1/users/{id}` | `users:manage` |
| GET | `/v1/audit_logs` | `audit:read` |

## Examples

```bash
curl 'https://api.example.com/v1/audit_logs' \
  -H 'Authorization: Bearer member_token'
```

```json
{
  "error": {
    "code": "permission_denied",
    "message": "Missing required permission: audit:read",
    "details": [
      { "required_permission": "audit:read", "principal_role": "member", "workspace_id": "wrk_123" }
    ]
  }
}
```

```bash
curl 'https://api.example.com/v1/invoices' \
  -H 'Authorization: Bearer viewer_token'
```

## Audit, testing, and compatibility

Role grants, permission revokes, boundary changes, and policy changes write audit log entries with `actor`, `changed_by`, previous value, new value, and timestamp. Use sandbox workspaces and policy test fixtures to simulate allowed and denied requests before deploying permission changes.

Adding a new permission is backward compatible when existing roles are unchanged. Removing a permission, changing endpoint mappings, broadening a role silently, or changing explicit deny precedence is a breaking policy change requiring migration notes and a deprecation window.
