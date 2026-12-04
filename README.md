# MixiApp — Project Structure

This archive contains the approved **folder skeleton** for MixiApp. It does not contain application implementation, dependencies, generated Android native files, or credentials.

## Project direction
- React Native CLI (Bare) + TypeScript; no Expo and no Expo Router.
- Android-first.
- Supabase backend.
- Android package ID: `com.mixistudio.smallchat`.
- Feature-Based Modular Architecture with shared layered infrastructure.
- The approved MixiApp blueprint and Preview UI #2 remain the source of truth for product behavior and visual design.

## Top-level layout

```text
src/
  app/                 # Bootstrap, navigation, lifecycle, app configuration
  features/            # Feature modules; each owns its screens and business logic
  design-system/       # Design tokens, themes, glass UI, icons, animations
  shared/              # Reusable UI, hooks, utilities, types and validators
  core/                # API, services, repositories, storage and security
  providers/           # App-wide providers
assets/                # Branding and static assets
supabase/              # Database migrations, Edge Functions and seed data
tests/                 # Unit, integration and end-to-end tests
.github/workflows/     # CI and Android build workflows
```

## Feature modules

1. authentication
2. chats
3. contacts
4. friendships
5. groups
6. story
7. calls
8. profile
9. media
10. notifications
11. app-lock
12. privacy
13. settings

Each feature has these planned internal layers:
- `screens/` — feature screens
- `components/` — feature-specific UI
- `hooks/` — feature hooks
- `domain/` — entities, repository contracts and domain rules
- `application/` — use cases
- `data/` — repository implementations, services and mappers
- `types/` — feature-specific types

## Important implementation notes
- `android/` is intentionally absent: React Native CLI generates the native Android project during app initialization.
- Root application files such as `package.json`, `App.tsx`, `index.js`, `tsconfig.json`, and Babel configuration are intentionally absent until the React Native CLI project is initialized.
- Do not put Supabase service-role/secret keys or other private credentials in this repository.
- `.gitkeep` files only preserve empty folders; they are not application code.
- Do not treat proposed subfeatures as approved requirements unless they are explicitly present in the approved blueprint.
