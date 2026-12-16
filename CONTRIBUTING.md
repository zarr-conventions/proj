# Contributing to the `proj` convention

Thanks for helping improve the `proj` Zarr convention. This repository holds the
normative specification, its JSON Schema, and worked examples. It is part of the
[Zarr Conventions Framework](https://github.com/zarr-conventions/.github/blob/main/profile/README.md).

Maintainers: @emmanuelmathot, @maxrjones

## What lives here

| File / dir | Role |
|------------|------|
| `README.md` | The normative specification (RFC 2119 wording). |
| `schema.json` | JSON Schema (Draft-07) for the convention's attributes. |
| `examples/` | Example `zarr_conventions` metadata, all of which must validate. |
| `validate.js` | AJV-based validator: `node validate.js <schema.json> <data.json>`. |
| `tests/invalid/` | Documents that must fail validation. |
| `test.js` | Validates every file in `examples/` against `schema.json`, checks that every file in `tests/invalid/` fails, and checks that no schema constraint is next to a `$ref` (draft-07 ignores it). |

## Running validation locally

This repo uses [pnpm](https://pnpm.io). Install dependencies and validate the examples:

```bash
pnpm install
pnpm test        # validates schema.json against every example
```

`pnpm install` also wires up a [husky](https://typicode.github.io/husky/) pre-commit
hook (`.husky/pre-commit`) that runs `pnpm test` before each commit. The same check
runs in CI (`.github/workflows/validate.yml`) on every PR.

Dependencies carry a 7-day release-age cooldown (`minimumReleaseAge` in
`pnpm-workspace.yaml`): a newly published version is not installed until it is at least
a week old, as a supply-chain safeguard.

## Making a change

The spec, schema, and examples are a single contract — change them together so they
stay consistent:

1. Edit `README.md` for the normative wording.
2. Update `schema.json` to match.
3. Add or update an example in `examples/` and confirm `pnpm test` passes.

Two framework invariants every change must respect:

- **Conventions are safely ignorable.** A convention may change only how data is
  *interpreted*, never how it is *encoded or stored*. An implementation that ignores
  `proj` must still read the underlying Zarr arrays correctly.
- **The UUID is permanent.** `f17cb550-5864-4468-aeb7-f3180cfb622f` identifies the
  convention, not a version. It MUST NOT change across versions; a different UUID
  means a different convention.

See the [Versioning and Compatibility](README.md#versioning-and-compatibility)
section of the README for the pre-stability policy.

## Releasing a version

A version is expressed by the git tag referenced in the convention's `schema_url`
and `spec_url` (for example, `v1.0`); there is no separate `version` attribute.
To cut a release:

1. Ensure `schema.json` `$id` and the example URLs reference the tag you are about
   to create (e.g. `https://zarr-conventions.github.io/proj/v1.0/schema.json` and
   `https://zarr-conventions.github.io/proj/v1.0/`).
2. Confirm `pnpm test` passes.
3. Tag and push: `git tag v1.0 && git push origin v1.0`.

`v0.x` releases were pre-stable. `v1.0` is the first stable release.
