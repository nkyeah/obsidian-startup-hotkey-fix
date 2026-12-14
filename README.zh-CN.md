# Startup Hotkey Fix · 启动快捷键修复

在 Windows 上刚打开 Obsidian 就按下 **Ctrl+T** 或 **Ctrl+P**，插件会等上次的标签页恢复好，再执行你刚才的操作。

[添加到 Obsidian](https://community.obsidian.md/plugins/startup-hotkey-fix) · [English](./README.md) · [下载最新版](https://github.com/nkyeah/obsidian-startup-hotkey-fix/releases/latest) · [反馈问题](https://github.com/nkyeah/obsidian-startup-hotkey-fix/issues)

## 适用场景

Obsidian 1.15.1 会在工作区加载完成前显示窗口。我们在关闭全部第三方插件的 Windows 测试库里发现，启动时提前按 Ctrl+T，程序收到了按键，恢复后却没有新增标签页。等布局就绪再按，第一次就能成功。插件也支持 Ctrl+P，但我们没有在纯净库里复现它单独失效的情况。

| 启动时的操作 | 工作区恢复后的结果 |
| --- | --- |
| 按一次或连续按多次 Ctrl+T | 新建一个标签页 |
| 按 Ctrl+P | 打开命令面板 |
| 两个快捷键都按过 | 先新建标签页，再打开命令面板 |
| 没按快捷键 | 保留原来的工作区 |

## 安装

适用于 **Windows 版 Obsidian 1.15.1 及以上版本**。

打开[社区插件市场页面](https://community.obsidian.md/plugins/startup-hotkey-fix)，点击 **Add to Obsidian**，或在「设置 → 第三方插件 → 浏览」里搜索 **Startup Hotkey Fix**。安装并启用后，重新打开仓库即可使用，无需设置。

### 手动安装

1. 从[最新版本](https://github.com/nkyeah/obsidian-startup-hotkey-fix/releases/latest)下载 `main.js` 和 `manifest.json`。
2. 将两个文件放到笔记库内的 `.obsidian/plugins/startup-hotkey-fix/` 文件夹中。
3. 重新加载 Obsidian，在「设置 → 第三方插件」中启用 **Startup Hotkey Fix**。
4. 下次打开仓库时，在加载期间按一次 Ctrl+T 即可测试。无需额外设置。

如果已经安装了本地开发版，请先停用旧版。卸载时停用插件并删除对应的插件文件夹即可。

## 使用边界

- 只有插件加载完成到工作区就绪之间的按键可以暂存。插件启动之前的按键无法补回，工作区恢复后由 Obsidian 正常处理按键。
- 插件尊重你的快捷键设置。更改或取消对应的按键绑定后，插件不会强行执行原命令。
- 输入法组字时和对话框打开时，插件不接管按键。执行前如果窗口失去焦点、菜单或对话框打开，或插件已被停用，待执行的操作会取消。
- 插件仅在内存中暂存命令标识，不收集输入内容，不读写笔记，不联网，不发送统计数据。

本项目使用 [MIT 许可证](./LICENSE)。编译和测试说明见[开发文档](./README.md#development)。
