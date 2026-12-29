# ReaderMarkdown · Agent plugins

[中文图文指南](https://readermarkdown.pages.dev/zh/agent/chatgpt) · [Setup guide](https://readermarkdown.pages.dev/agent/chatgpt) · [Documentation](https://readermarkdown.pages.dev/) · [Markdown demo](examples/build-report.md)

Preview local Markdown files in the ChatGPT desktop file panel with a searchable outline, themes, Mermaid diagrams, KaTeX math, highlighted code and a source view. The viewer is read-only. Its controls are in Chinese.

**Try it with a build report.** Save [the sample](examples/build-report.md) with GitHub’s **Download raw file** button and open it in a local ChatGPT project. The jobs add up to 125 seconds. The diagram and formula show why the build finishes in 100. [See the file panel and sample files](https://readermarkdown.pages.dev/agent/chatgpt#preview).

Need to edit the report or send it to someone without a Markdown viewer? The [Chrome edition](https://readermarkdown.pages.dev/guide) can [export an offline HTML file](https://readermarkdown.pages.dev/guide/export) or [save a PDF](https://readermarkdown.pages.dev/guide/pdf).

## Install in ChatGPT desktop

1. Open **Plugins → Add → Add plugin marketplace** in a desktop client that supports Git marketplaces. Enter the source below. Leave the Git ref and sparse paths empty for the default branch.
2. Choose the **ReaderMarkdown** marketplace, then install and enable **ReaderMarkdown**. Allow the connection to the remote MCP service if prompted.
3. In **Settings → Viewers**, select **ReaderMarkdown Remote** for both **.md** and **.markdown**. If either extension is missing, open a file of that type and choose **Open → ReaderMarkdown Remote**. You can also switch back to the built-in viewer there. [See screenshots and try two sample files](https://readermarkdown.pages.dev/agent/chatgpt#defaults).

```text
reader-markdown/agent-plugins
```

If your GitHub SSH key is configured, you can also use `git@github.com:reader-markdown/agent-plugins.git` as the source. To update an existing installation, use **Plugins → Marketplaces → ReaderMarkdown → Upgrade**.

The saved viewer choice and the file permission prompt are separate. ChatGPT can ask for access again when the assistant opens a file. Choose **Allow once** to authorize just that request.

This is a community marketplace. Your workspace can restrict Git sources, file access or MCP connections. Inline chat messages and code blocks use the host’s own renderer. This package targets ChatGPT desktop. Claude support is [reserved](plugins/claude/README.md).

## 中文安装指南

1. 在支持自定义市场的 ChatGPT 桌面端打开「插件 → 添加 → 添加插件市场」。来源填写 **`reader-markdown/agent-plugins`**，Git 引用和稀疏路径留空。
2. 在 ReaderMarkdown 市场中选择同名插件，安装并启用。若出现连接或文件权限提示，按需授权。无需安装 Node.js 或提供 API Key。
3. 在「设置 → 查看器」中，将 **.md** 和 **.markdown** 分别设为 **ReaderMarkdown Remote**。如果某个后缀未列出，打开该类型的文件，从右上角「打开」菜单选择 **ReaderMarkdown Remote**。切回时选择「内置」。[查看设置截图并试读示例文件](https://readermarkdown.pages.dev/zh/agent/chatgpt#defaults)。

如果 HTTPS 连接 GitHub 超时，且电脑已经配置了 GitHub SSH 密钥，可将来源改为 `git@github.com:reader-markdown/agent-plugins.git`。如已安装，可在「插件 → 市场 → ReaderMarkdown」点击「升级」。

**默认查看器和文件授权是两个设置。** 由助手打开文件时，ChatGPT 可能另行询问是否允许访问。「允许一次」只授权当前请求。

可下载 [海岛观测手记](examples/island.md) 和 [星轨观测计划](examples/night-sky.markdown) 试用。插件只读预览文件，普通对话和代码块仍由客户端显示。若安装后没有出现选项，先确认插件已启用、网络可访问服务，再新开本地窗口或重启客户端。工作区管理员可限制自定义市场或 MCP 连接。

想编辑报告或分享给没有 Markdown 查看器的同事？[Chrome 版](https://readermarkdown.pages.dev/zh/guide)可将文档[导出为离线 HTML](https://readermarkdown.pages.dev/zh/guide/export) 或[保存为 PDF](https://readermarkdown.pages.dev/zh/guide/pdf)。

## Privacy · 隐私

The plugin connects to `https://readermarkdown-mcp.pages.dev/mcp` over HTTPS. The service returns the viewer and can receive the file name and a host resource identifier. The viewer requests text from ChatGPT and renders it in the panel. ReaderMarkdown does not send the Markdown body to its MCP service. External images in the document are shown as alternative text.

远程服务提供查看器和静态资源，可能收到文件名及宿主生成的资源标识。正文由 ChatGPT 提供给预览面板，在面板内渲染，ReaderMarkdown 不把正文上传到自己的 MCP 服务。文档中的外部图片只显示替代文字。

## Maintainers

The marketplace name is `reader-markdown`. Its OpenAI catalog points to the packaged plugin in this repository. No build step is required for users.

To refresh the release from a ReaderMarkdown source checkout, build its remote configuration first. Run the following from this repository with `SOURCE` set to the absolute path of the source checkout and Node.js 22 or later.

```sh
(cd "$SOURCE/plugins/chatgpt" && npm run build:remote -- https://readermarkdown-mcp.pages.dev/mcp)
node scripts/sync-openai.mjs "$SOURCE/plugins/chatgpt"
node scripts/sync-openai.mjs "$SOURCE/plugins/chatgpt" --check
```

Set the package version in the sync script before shipping an update. It can differ from the hosted viewer version. Never include review-only authentication fields in the portable MCP configuration.

Test with the desktop CLI on your path, or set `CODEX_BIN` to its absolute path. These checks install into a temporary configuration, contact the hosted MCP service and confirm the desktop client recognizes both file extensions. They do not change your installed plugins.

```sh
node scripts/verify-openai.mjs
# After pushing, check a fresh GitHub install too
node scripts/verify-openai.mjs reader-markdown/agent-plugins
```

For the final desktop check, disable any local development copy. Choose ReaderMarkdown once for each extension, then close and reopen the files and confirm the custom toolbar and rendered diagrams appear without reselecting the viewer.

[MIT license](LICENSE)
