# LiteLoaderCC 插件列表

收集 [LiteLoaderCC](https://github.com/LiteLoaderCC/LiteloaderCC) 的插件。插件代码留在作者自己的仓库里，这里只用 [`plugins.json`](plugins.json) 记录它们的位置和版本。

> [!WARNING]
> 插件的主进程代码没有沙箱，能读写你的文件，也能看到 Claude 里的对话。收录前会检查格式和代码，但不能保证安全。请只安装你信任的插件。

## 官方插件

仓库在 [LiteLoaderCC](https://github.com/LiteLoaderCC) 组织下的是官方插件，由本项目维护；其他插件由各自的作者维护。这里的“官方”指 LiteLoaderCC，与 Anthropic 无关。

## 安装插件

目前需要手动安装：在 `plugins.json` 里找到插件的 `repo` 和 `commit`，下载那次提交的代码，放进插件目录，然后重启 Claude。

- macOS：`~/Library/Application Support/LiteLoaderCC/plugins/`
- Windows：`%APPDATA%\LiteLoaderCC\plugins\`

下载地址是 `https://github.com/<repo>/archive/<commit>.zip`。

## 提交插件

1. 按照[插件开发文档](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/loader/plugin-host/README.md)写好插件，推送到 GitHub 的公开仓库。仓库名要以 `LiteloaderCC-` 开头，让人一眼看出是插件。可以参考 [`network-inspector`](https://github.com/LiteLoaderCC/LiteloaderCC-network-inspector)。
2. Fork 本仓库，在 `plugins.json` 里按 `id` 的字母顺序加上你的插件：

   ```json
   {
     "id": "my-plugin",
     "repo": "your-name/LiteloaderCC-my-plugin",
     "version": "1.0.0",
     "commit": "0123456789abcdef0123456789abcdef01234567"
   }
   ```

3. 提交 PR。自动检查通过后，由维护者看过代码再合并。

| 字段 | 必需 | 说明 |
| --- | --- | --- |
| `id` | 是 | 与 `plugin.json` 相同，只用小写字母、数字、`.`、`_`、`-`，不能与已有插件或内置插件重复 |
| `repo` | 是 | GitHub 仓库，格式为 `作者/LiteloaderCC-插件名` |
| `version` | 是 | 与 `plugin.json` 相同，格式为 `1.2.3` |
| `commit` | 是 | 要发布的那次提交的完整 40 位编号，可用 `git rev-parse HEAD` 查看 |
| `path` | 否 | 插件不在仓库根目录时，填它所在的文件夹 |

插件的 `id` 和显示名称不需要这个前缀。名称和简介直接取自插件的 `plugin.json`，不用在这里填写。

### 为什么要写提交编号

分支和标签随时可以指向别的代码，提交编号不能。这样用户装到的，就是合并时检查过的那一份。

### 更新插件

推送新版本后，再提一个 PR，同时修改 `version` 和 `commit`。新版本号必须比原来的高。

### 收录要求

- 仓库是公开的，名称以 `LiteloaderCC-` 开头，并且有许可证文件（`LICENSE`）。
- README 写明插件的用途，以及会读取、保存或发送哪些数据。
- 代码可读，没有混淆；不在运行时下载并执行其他代码。需要构建的插件，请把构建结果提交到仓库，并保留源代码。
- 不窃取凭据或对话内容，不冒充 Anthropic 或其他人。
- 单个插件不超过 20 MB、2000 个文件，不包含子模块和符号链接。

发现有问题的插件，请提 issue。确认后会从列表中移除。

## 本地检查

需要 Node.js 和 git，不用安装依赖：

```bash
node scripts/check.mjs
```

加上 `origin/main` 时，只检查相对它有改动的插件。检查只读取插件文件，不会运行插件代码。

## 许可证

本仓库以 [AGPL-3.0](LICENSE) 发布。各插件使用它们自己的许可证。
