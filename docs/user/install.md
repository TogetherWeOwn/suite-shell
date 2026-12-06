# Install suite-shell

Pin a Git tag rather than tracking `main`. The distribution (`dist/`) is checked in, so you can install with lifecycle scripts disabled. The package is not published on npm.

```sh
npm install --ignore-scripts github:TogetherWeOwn/suite-shell#v0.1.0
```

Replace `v0.1.0` with the [release](https://github.com/TogetherWeOwn/suite-shell/releases) you want. Stable releases are the tags without a suffix; `-nightly.` tags are prereleases.

The package needs Svelte 5 (`svelte` `^5.20.0`) as a peer dependency. Import `suite-shell/styles.css` once for the shell's styles, or `suite-shell/tokens.css` if you only need the `--suite-color-*` variables.
