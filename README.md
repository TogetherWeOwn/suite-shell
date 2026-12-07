# suite-shell

Shared Svelte 5 navigation for the Riaklo suite. The package provides a top bar, an app switcher, an account menu, and the light and dark Kofra console colours. It does not manage sessions or route requests.

## Install

Pin a Git tag rather than tracking `main`. The distribution is checked in, so consumers can disable lifecycle scripts. The package is not published on npm.

```sh
npm install --ignore-scripts github:TogetherWeOwn/suite-shell#v0.1.0
```

## Use

```svelte
<script lang="ts">
  import { TopBar, createAppRegistry, defaultRegistry } from 'suite-shell';
  import 'suite-shell/styles.css';

  const apps = createAppRegistry(defaultRegistry.map((app) =>
    app.id === 'drive' ? { ...app, href: 'https://drive.example.com' } : app,
  ));
  const account = { name: 'Example Member', email: 'member@example.com' };
  let foldersOpen = $state(false);
</script>

<TopBar
  productName="Riaklo Mail"
  productHref="/inbox"
  currentAppId="mail"
  {apps}
  {account}
  settingsHref="/settings"
  menuControls="folders"
  menuExpanded={foldersOpen}
  onMenuClick={() => { foldersOpen = !foldersOpen; }}
>
  {#snippet search()}
    <form role="search" action="/search">
      <input type="search" name="q" aria-label="Search mail" placeholder="Search mail" />
    </form>
  {/snippet}
</TopBar>
<nav id="folders" aria-label="Mail folders" hidden={!foldersOpen}><a href="/inbox">Inbox</a></nav>
```

- Use `createAppRegistry` with trusted app configuration. It checks for unique IDs and absolute HTTPS links without credentials. The default includes Mail, Drive, and Account; add Docs or Sheets only when they have destinations. Pass an empty registry to hide the switcher.
- The switcher uses real links: arrows move within the three-column grid, Home and End jump to the first and last apps, and Tab and Enter work as usual. Escape closes a panel and returns focus to its trigger.
- Provide `accountHref` to override the Account registry link. Wire `onSignOut` to the host application's actual sign-out flow; absent a callback, no sign-out action is rendered. Pass `avatarUrl` on the account object to use an image instead of initials. Component URL props should come from trusted configuration.
- The `AppSwitcher` and `AccountMenu` exports can also be used separately. `AccountMenu` requires `account` and `accountHref`.
- The shell follows the system theme by default and honours the console's `data-theme` attribute on `<html>`. Add `data-suite-theme="light"`, `"dark"`, or `"system"` to an ancestor to override it without restyling host controls. Import `suite-shell/tokens.css` instead if you only need the `--suite-color-*` variables. To also let app content's native controls follow the palette, opt in with `color-scheme: var(--suite-color-scheme)`. The shell uses IBM Plex Sans when the host supplies it, with a system fallback.

## Develop

```sh
vp i
vp check
vp run build
vp run -r typecheck
vp exec playwright install chromium
vp run test
```

Use Node.js 24 for development. The browser tests run against a production Vite build and fail on serious or critical axe findings in light and dark mode. After changing `src/`, run `vp run build` and commit the updated `dist/` files; CI checks that they match the source.

## Documentation

- [Install](./docs/user/install.md)
- [Architecture](./docs/internals/01_architecture.md)
- [Development](./docs/operations/00_development.md)
- [Releases](./docs/operations/03_release.md)

[All docs](./docs/README.md) has the full list.

## Contributing

We have limited review capacity. Small, focused fixes are the most likely to be merged. Features need an approved discussion first.

- Read [CONTRIBUTING.md](./CONTRIBUTING.md) before you report a bug or open a pull request.
- Put feature requests in [Ideas](https://github.com/TogetherWeOwn/suite-shell/discussions/categories/ideas).
- Build from source with the [development runbook](./docs/operations/00_development.md#first-checkout). The [architecture overview](./docs/internals/01_architecture.md) explains how it works.

## License

The source code in this repository is licensed under the [MIT License](./LICENSE).

## Trademarks and forks

The MIT license applies **only to the source code**. It does not grant any rights to TWO Gaming LLC's trademarks, branding, or trade dress, including the **suite-shell** name, wordmark, logos, and application icons.

If you fork, redistribute, or build on suite-shell's source code:

- **Use your own branding.** Replace the suite-shell name, wordmark, logos, and application icons in any public fork, redistributed build, website, package, or app store listing.
- **Be explicitly clear that your project is unofficial.** Do not use the suite-shell name, wordmark, logo, or branding in your own projects without making it unmistakably clear that your project is unofficial and not affiliated with or endorsed by TWO Gaming LLC

Using our name, wordmark, logo, or branding in a way that suggests official status or affiliation is trademark infringement and unlawful. **Any project indicating or implying that it is an official version of suite-shell when it is not will be pursued to the full extent of the law.**

See [TRADEMARK.md](./TRADEMARK.md) for the full trademark and branding policy.
