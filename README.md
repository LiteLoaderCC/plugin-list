<h1 align="center">LiteLoaderCC 插件列表</h1>

<p align="center"><strong>简体中文</strong> · <a href="README.en.md">English</a></p>

<p align="center">
  <img src="assets/catalog.svg" width="180" height="180" alt="LiteLoaderCC 插件列表">
</p>

<p align="center"><strong>找插件、核对版本，或者分享你写的插件。</strong></p>

<p align="center">
  <a href="#浏览插件">浏览插件</a> ·
  <a href="#安装插件">安装插件</a> ·
  <a href="#提交插件">提交插件</a> ·
  <a href="#更新插件">更新插件</a> ·
  <a href="#本地检查">本地检查</a> ·
  <a href="#许可证">许可证</a>
</p>

## 浏览插件

打开 **[`plugins.json`](plugins.json)** 就能看到已收录的 [LiteLoaderCC](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/README.md) 插件。代码保留在作者自己的仓库里。列表记录了具体版本和 Git 提交编号，方便你核对下载的是哪一份代码。

仓库归 [LiteLoaderCC 组织](https://github.com/LiteLoaderCC) 所有的是官方插件，由本项目维护。其他插件由各自的作者维护。这里的“官方”指 LiteLoaderCC，与 Anthropic 无关。

> [!WARNING]
> 插件的主进程代码没有沙箱，能读写你的文件，也能看到 Claude 里的对话。自动检查和代码审核不能保证安全，请只安装你信任的插件。

## 安装插件

目前需要手动安装。装好 LiteLoaderCC 后：

1. 在 [`plugins.json`](plugins.json) 里找到插件，把它的 `repo` 和 `commit` 填进 `https://github.com/<repo>/archive/<commit>.zip`，下载对应版本。默认分支可能已经有了未经审核的新改动。
2. 解压。如果条目带有 `path`，先进入指定的子目录。把包含 `plugin.json` 的文件夹放进下表的插件目录，确认目录结构为 `plugins/<插件文件夹>/plugin.json`。
3. 完全退出 Claude 再重新打开，到 LiteLoaderCC 面板里查看插件列表。

| 系统 | 默认插件目录 |
| --- | --- |
| Windows | `%APPDATA%\LiteLoaderCC\plugins\` |
| macOS | `~/Library/Application Support/LiteLoaderCC/plugins/` |

## 提交插件

1. 按照[插件开发文档](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/loader/plugin-host/README.md)写好插件，推送到 GitHub 公开仓库。仓库名必须以 `LiteloaderCC-` 开头，注意大小写。可以参考 [`network-inspector`](https://github.com/LiteLoaderCC/LiteloaderCC-NetworkInspector/blob/main/README.md)。
2. Fork 本仓库，在 [`plugins.json`](plugins.json) 数组里加一项。按 `id` 排序，用两个空格缩进，文件末尾保留一个换行。把示例中的值替换为你自己的信息：

   ```json
   {
     "id": "my-plugin",
     "repo": "your-name/LiteloaderCC-my-plugin",
     "version": "1.0.0",
     "commit": "0123456789abcdef0123456789abcdef01234567"
   }
   ```

3. [在本地检查](#本地检查)后提交 PR。请只提交自己的插件或已获作者授权的插件。自动检查通过后，维护者会在合并前审核代码。

### 字段说明

所有字段的值都是字符串。名称和简介直接取自 `plugin.json`，不用在列表里填写。只有仓库名需要 `LiteloaderCC-` 前缀。

| 字段 | 必需 | 说明 |
| --- | --- | --- |
| `id` | 是 | 与 `plugin.json` 一致。首字符为小写字母或数字，其余字符可用小写字母、数字、点、下划线和连字符。不能与已有插件或保留 ID 重复。 |
| `repo` | 是 | GitHub 仓库，格式为 `作者/LiteloaderCC-插件名`。 |
| `version` | 是 | 与 `plugin.json` 一致，例如 `1.2.3` 或 `1.2.3-beta.1`。 |
| `commit` | 是 | 在插件仓库运行 `git rev-parse HEAD` 得到的完整 40 位小写提交编号。该提交须属于仓库的某个分支或标签。 |
| `path` | 否 | 包含 `plugin.json` 的相对目录，例如 `packages/my-plugin`。插件位于仓库根目录时省略。 |

### 收录要求

- 提供许可证文件（如 `LICENSE`），在 README 中说明插件的用途，以及会读取、保存或发送哪些数据。
- `plugin.json` 里的 `name` 和 `description` 不能为空。至少声明一个入口（`main` 或 `renderer`），并将引用的脚本提交到插件目录内。
- 代码可读，不混淆，不在运行时下载并执行其他代码。需要构建的插件，请同时提交源代码和构建产物。
- 不窃取凭据或对话内容，不冒充 Anthropic 或其他人。
- 每个插件不超过 **20 MiB、2,000 个文件**，不含子模块或符号链接。

发现有问题的插件，请[提交 issue](https://github.com/LiteLoaderCC/plugin-list/issues)。确认后，维护者会将其从列表中移除。

## 更新插件

先发布新版，再提一个 PR，同时修改 **`version` 和 `commit`**。换用新的提交编号时，版本号也要提高。分支和标签可以改指其他代码，而提交编号能把收录版本固定在审核过的那份代码上。

## 本地检查

在插件列表仓库根目录运行以下命令。需要 Node.js 和 Git，不用安装依赖。

```bash
# 检查全部插件
node scripts/check.mjs

# 只检查相对 origin/main 新增或变更的插件
node scripts/check.mjs origin/main
```

[检查脚本](scripts/check.mjs)会校验列表格式，并通过 Git 读取插件文件，不会执行插件代码。检查插件仓库时需要能访问 GitHub。

## 许可证

本仓库以 [AGPL-3.0 + No-Claude Addendum](LICENSE) 发布。各插件使用自己的许可证。

---

<p align="center"><strong>友情链接</strong> · <a href="https://linux.do/">LINUX DO</a></p>
