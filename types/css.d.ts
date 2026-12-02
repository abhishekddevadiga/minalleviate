// Ambient declaration for stylesheet imports.
//
// `app/layout.tsx` does `import "./globals.css"`, which the bundler handles but
// TypeScript cannot resolve on its own: Next 15 no longer ships a `*.css`
// declaration, and `next-env.d.ts` is generated so it must not be edited. This
// project-owned file is the supported place for it.
//
// Side-effect form only — the project uses Tailwind and has no CSS Modules. If
// `*.module.css` imports are ever added, declare them separately so they return
// the class-name map instead of `any`.
declare module "*.css";
