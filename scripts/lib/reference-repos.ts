export interface ReferenceRepo {
  readonly id: string;
  readonly prefix: string;
  readonly repository: string;
  readonly latestRef: string;
  readonly versionSourcePath: string;
  readonly packageVersionPath: ReadonlyArray<string>;
  readonly versionTagPrefix: string;
}

export const referenceRepos: ReadonlyArray<ReferenceRepo> = [
  {
    id: "svelte",
    prefix: ".repos/svelte",
    repository: "https://github.com/sveltejs/svelte.git",
    latestRef: "main",
    versionSourcePath: "package.json",
    packageVersionPath: ["devDependencies", "svelte"],
    versionTagPrefix: "svelte@",
  },
];
