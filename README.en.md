<h1 align="center">LiteLoaderCC Plugin Directory</h1>

<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>

<p align="center">
  <img src="assets/catalog.svg" width="180" height="180" alt="LiteLoaderCC Plugin Directory">
</p>

<p align="center"><strong>Find a plugin, check the exact version, or share one you built.</strong></p>

<p align="center">
  <a href="#browse-plugins">Browse</a> ·
  <a href="#install-a-plugin">Install</a> ·
  <a href="#submit-a-plugin">Submit</a> ·
  <a href="#update-a-plugin">Update</a> ·
  <a href="#run-the-checks">Check locally</a> ·
  <a href="#license">License</a>
</p>

## Browse plugins

Open **[`plugins.json`](plugins.json)** for the full list of [LiteLoaderCC](https://github.com/LiteLoaderCC/LiteloaderCC) plugins. The code stays in each author's repository. The directory points to a specific version and Git commit, so you can see exactly which files a listing refers to.

Repositories owned by the [LiteLoaderCC organization](https://github.com/LiteLoaderCC) are maintained by this project. Other plugins are maintained by their authors. “Official” here means LiteLoaderCC, not Anthropic.

> [!WARNING]
> Plugin code in the main process runs without a sandbox. It can read and write files and access conversations in Claude. Automated checks and code review cannot guarantee safety. Install only plugins you trust.

## Install a plugin

Installation is manual. With LiteLoaderCC already installed:

1. Find the plugin in [`plugins.json`](plugins.json). Use its `repo` and `commit` to download `https://github.com/<repo>/archive/<commit>.zip`. The default branch may contain newer, unreviewed changes.
2. Unzip the archive. If the entry specifies a `path`, open that subfolder. Copy the folder containing `plugin.json` into the plugins directory below. You should end up with `plugins/<plugin-folder>/plugin.json`.
3. Quit Claude completely and reopen it. Check the plugin list in the LiteLoaderCC panel.

| Platform | Default plugins directory |
| --- | --- |
| Windows | `%APPDATA%\LiteLoaderCC\plugins\` |
| macOS | `~/Library/Application Support/LiteLoaderCC/plugins/` |

## Submit a plugin

1. Follow the [plugin development guide](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/loader/plugin-host/README.en.md) and publish your plugin in a public GitHub repository. Its name must start with `LiteloaderCC-`, including that exact capitalization. See [`network-inspector`](https://github.com/LiteLoaderCC/LiteloaderCC-NetworkInspector) for an example.
2. Fork this directory and add an entry to the array in [`plugins.json`](plugins.json). Sort by `id`, use two spaces for indentation, and end the file with a single line break. Replace the example values:

   ```json
   {
     "id": "my-plugin",
     "repo": "your-name/LiteloaderCC-my-plugin",
     "version": "1.0.0",
     "commit": "0123456789abcdef0123456789abcdef01234567"
   }
   ```

3. [Run the checks](#run-the-checks) and open a pull request. Submit only your own plugin or one you have permission to list. After the checks pass, a maintainer reviews the code before merging.

### Entry fields

All values are strings. The directory reads the display name and description from `plugin.json`. Only the repository name needs the `LiteloaderCC-` prefix.

| Field | Required | What to enter |
| --- | --- | --- |
| `id` | Yes | Match `plugin.json`. Start with a lowercase letter or digit. After that, lowercase letters, digits, dots, underscores and hyphens are allowed. Avoid existing and reserved IDs. |
| `repo` | Yes | GitHub owner and repository, e.g. `your-name/LiteloaderCC-my-plugin`. |
| `version` | Yes | Match `plugin.json`, e.g. `1.2.3` or `1.2.3-beta.1`. |
| `commit` | Yes | Full 40-character lowercase commit ID from `git rev-parse HEAD` in the plugin repository. The commit must be on a branch or tag of that repository. |
| `path` | No | Relative directory containing `plugin.json`, e.g. `packages/my-plugin`. Omit for a plugin at the repository root. |

### Listing requirements

- Include a license file such as `LICENSE` and a README explaining what the plugin does and what data it reads, stores or sends.
- Give `plugin.json` a nonempty `name` and `description`. Include at least one entry point (`main` or `renderer`) and commit every referenced script inside the plugin directory.
- Keep the code readable. No obfuscation or downloading and executing extra code at runtime. If a build is required, commit both the source and the build output.
- Do not steal credentials or conversations, or impersonate Anthropic or anyone else.
- Keep each plugin within **20 MiB and 2,000 files**. No submodules or symbolic links.

Found a problem with a listed plugin? [Open an issue](https://github.com/LiteLoaderCC/plugin-list/issues). Maintainers remove confirmed problem entries.

## Update a plugin

Publish the new version in the plugin repository, then open a pull request updating **both** `version` and `commit`. A new commit requires a higher version. A branch or tag can move; the commit ID pins the listing to the code reviewed for that release.

## Run the checks

Run these commands from the root of this repository. You need Node.js and Git, but no extra packages.

```bash
# Check the entire directory
node scripts/check.mjs

# Check only plugins added or changed since origin/main
node scripts/check.mjs origin/main
```

The [checker](scripts/check.mjs) validates the list and reads plugin files through Git. It does not execute plugin code. Checking a plugin repository requires network access to GitHub.

## License

[AGPL-3.0 + No-Claude Addendum](LICENSE) covers this directory. Each plugin has its own license.

---

<p align="center"><strong>Community links</strong> · <a href="https://linux.do/">LINUX DO</a></p>
