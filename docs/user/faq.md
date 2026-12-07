# FAQ

## How do I install it?

Install a Git tag with lifecycle scripts disabled; the package is not on npm. See [install](install.md).

## Does the shell sign people out or check sessions?

No. It shows the account menu and calls your `onSignOut`. Sessions, routing and sign-out stay in your app.

## Can I restyle it for my app?

Set `data-suite-theme` for light or dark. Colours come from the `--suite-color-*` tokens so every suite app looks the same; app-specific restyles are not supported.
