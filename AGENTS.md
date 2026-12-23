# suite-shell

- Every Riaklo suite app shows the same navigation. The shell presents and the host app acts. Sessions, routing and sign-out stay in the host.
- Accessibility is a gate: keyboard behaviour and axe, in light and dark. Colours come from the `--suite-color-*` tokens.
- Consumers install a Git tag with scripts disabled, so nothing builds at install. A `src/` change ships only with a rebuilt, committed `dist/` (`vp run build`).
- Destinations are absolute HTTPS URLs without credentials, from trusted configuration.
