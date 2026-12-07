# Glossary

- **Shell**: the shared navigation chrome this package renders around a suite app: the top bar and its two panels.
- **Top bar** (`TopBar`): the bar at the top of every suite app, holding the product name, an optional menu button, a host-supplied search snippet, the app switcher, and the account menu.
- **App switcher** (`AppSwitcher`): the panel of links to the other suite apps.
- **Account menu** (`AccountMenu`): the panel that shows who is signed in, links to account settings, and calls the host's sign-out callback.
- **Registry**: the list of launched apps (ID, label, HTTPS destination) the switcher links to. `createAppRegistry` validates one; `defaultRegistry` holds Mail, Drive, and Account.
- **Console colours / tokens**: the light and dark Kofra console palette, exposed as `--suite-color-*` custom properties in `tokens.css`.
- **Host app**: the suite app that renders the shell and owns sessions, routing, and sign-out.
