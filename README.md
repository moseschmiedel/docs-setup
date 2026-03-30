# Portable Docs Setup

This folder packages the docs setup from this repository so you can copy the
same approach into another Bun monorepo.

It includes two pieces:

- a minimal Astro Starlight docs app under `docs-setup/docs/`
- the custom TSDoc-to-Markdown generation scripts under
  `docs-setup/scripts/`

The generated API reference flow stays the same:

1. each workspace package runs `bun run tsdoc`
2. that package writes `.tsdoc/manifest.json` and `.tsdoc/symbols.json`
3. the repo-level generator writes Markdown pages into
   `docs/src/content/docs/source-code/`

## What To Copy

Copy these folders into the root of the other repository:

- `docs-setup/docs/` -> `docs/`
- `docs-setup/scripts/` -> `scripts/`

Then merge the example snippets from `docs-setup/snippets/` into the target
repository:

- `root-package.json`
- `turbo.json`
- `workspace-package.json`
- `deploy-docs.yml`

These snippets are merge examples, not full-file replacements.

## Required Renames

Before publishing the docs site, update the template values that are specific to
this bundle:

- docs site title in `docs/astro.config.mjs`
- GitHub repository URL in `docs/astro.config.mjs`
- favicon and any optional logo asset in `docs/public/`
- landing page copy in `docs/src/content/docs/`
- any colors in `docs/src/styles/global.css`

The docs config keeps the same GitHub Pages behavior as this repository:

- `site` is derived from `GITHUB_REPOSITORY`
- `base` is set to `/<repo-name>` when running in GitHub Actions

That is the right default for project sites on GitHub Pages. If the target
repository uses a custom domain or a different hosting setup, adjust
`docs/astro.config.mjs`.

## Workspace Discovery

The template `scripts/generate-source-reference.mjs` no longer hard-codes only
`apps/*` and `packages/*`.

Instead it reads the target repo's root `package.json` `workspaces` value and
supports:

- direct workspace directories like `packages/core`
- one-level globs like `packages/*` or `services/*`

If the target repository uses more complex workspace patterns, extend the
`expandWorkspacePattern()` helper in `scripts/generate-source-reference.mjs`.

## Install And Wire It Up

### 1. Copy the folders

From the source repository:

```sh
cp -R docs-setup/docs /path/to/other-repo/docs
cp -R docs-setup/scripts /path/to/other-repo/scripts
```

### 2. Merge the root scripts and dev dependencies

Use `docs-setup/snippets/root-package.json` as the merge reference for the
target repo's root `package.json`.

You need:

- root scripts:
  - `tsdoc`
  - `docs:reference`
  - `docs:build`
- root dev dependencies:
  - `@microsoft/tsdoc`
  - `turbo`
  - `typescript`

The portable contract is:

- root: `bun run tsdoc`
- root: `bun run docs:reference`
- root: `bun run docs:build`

### 3. Merge the Turborepo task

Use `docs-setup/snippets/turbo.json` as the merge reference for the root
`turbo.json`.

The important task is:

```json
{
	"tsdoc": {
		"inputs": ["$TURBO_DEFAULT$", ".env*"],
		"outputs": [".tsdoc/**"]
	}
}
```

### 4. Add `tsdoc` to each workspace package

Use `docs-setup/snippets/workspace-package.json` as the merge reference.

For packages directly under `apps/*` or `packages/*`, the script can stay:

```json
{
	"scripts": {
		"tsdoc": "bun ../../scripts/generate-package-tsdoc.mjs"
	}
}
```

If the target package lives deeper in the tree, adjust the relative path to
`scripts/generate-package-tsdoc.mjs`.

Each package that participates in source-code reference generation must expose a
`tsdoc` script.

### 5. Install dependencies

Run these commands in the target repository:

```sh
bun install
cd docs
bun install
```

### 6. Generate the source-code reference

From the target repo root:

```sh
bun run docs:reference
```

This does two things:

- runs `turbo run tsdoc`
- generates Markdown pages into `docs/src/content/docs/source-code/`

Generated outputs:

- per package: `.tsdoc/manifest.json`
- per package: `.tsdoc/symbols.json`
- docs site pages: `docs/src/content/docs/source-code/`

Do not hand-edit the generated `source-code/` pages. Re-run the generator
instead.

### 7. Run or build the docs site

Use package-local commands from `docs/`:

```sh
cd docs
bun run dev
bun run build
```

Or from the repo root:

```sh
bun run docs:build
```

## File Guide

### `docs/`

- `package.json`: Astro/Starlight dependencies and local docs commands
- `astro.config.mjs`: Starlight config, title, GitHub link, GitHub Pages base
- `src/content.config.ts`: Starlight docs collection setup
- `src/styles/global.css`: shared docs theme
- `src/content/docs/`: authored pages and generated source-code pages

### `scripts/`

- `generate-package-tsdoc.mjs`: scans a workspace package's `src/` tree and
  writes `.tsdoc/manifest.json` plus `.tsdoc/symbols.json`
- `generate-source-reference.mjs`: reads all emitted `.tsdoc/` outputs and
  writes Markdown reference pages for the docs site

### `snippets/`

- merge-ready examples for root package scripts, Turbo config, workspace package
  scripts, and optional GitHub Pages deployment

## Notes On The TSDoc Generator

The package generator intentionally skips:

- `__test__` and `__tests__` directories
- `*.spec.*` files
- `*.test.*` files

That keeps the generated reference focused on public source files.

If the target repository also has generated source trees that should be omitted,
add that exclusion logic near `shouldIncludeFile()` in
`scripts/generate-package-tsdoc.mjs`.

## Optional GitHub Pages Workflow

If the target repository also publishes the docs to GitHub Pages, start from
`docs-setup/snippets/deploy-docs.yml` and adjust:

- workflow trigger paths
- Bun version
- branch names
- any extra install or build steps needed by the target repo

## Local Verification Checklist

After copying the setup into another repository, verify:

1. `bun run docs:reference` regenerates `docs/src/content/docs/source-code/`
2. at least one workspace package emits `.tsdoc/manifest.json`
3. at least one workspace package emits `.tsdoc/symbols.json`
4. `cd docs && bun run build` succeeds
5. the docs front page, reference index, and generated source-code pages all
   render correctly
