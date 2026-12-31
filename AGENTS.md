# Project: Robusta Playground

## Commands

### Development

```bash
pnpm dev        # Start Vite dev server
```

### Build

```bash
pnpm build      # Build with Vite
```

### Preview

```bash
pnpm preview    # Preview production build locally
```

### Code Quality

```bash
pnpm lint                    # Run TypeScript checks and oxlint
pnpm fmt                     # Run oxfmt formatter
node --test tests/*.test.ts  # Run the tests
```

## Project Info

- `pnpm dev`, `pnpm build` and `pnpm lint` need robusta's binding, as README.md says
- Uses git hooks for pre-commit formatting and linting
