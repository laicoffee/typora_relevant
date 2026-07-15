# Typora 飞书式代码块折叠

为 Typora 的 Markdown 代码块增加类似飞书文档的展开/收起交互，并始终显示代码行号。

## 功能

- 代码块左上角显示“代码块”标题栏和展开/收起按钮。
- 展开状态显示完整代码内容和行号。
- 收起状态完全隐藏代码内容，只保留标题栏。
- 默认收起 18 行及以上的长代码块，短代码块默认展开。
- 点击箭头或“代码块”文字可切换状态。
- 打印和导出时自动显示完整代码，不输出标题栏。
- 不依赖 `typora-community-plugin`，也不依赖特定 Typora 主题。

## 已测试环境

- Windows
- Typora 1.6.7

本扩展通过 Typora 页面入口加载本地 JavaScript。Typora 升级后，页面结构或安装路径可能发生变化，需要重新添加加载入口，必要时也需要适配新版 DOM。

## 仓库结构

建议只将以下文件提交到 GitHub：

```text
typora-code-block-fold/
├─ README.md
└─ resources/
   ├─ code-block-fold.js
   └─ code-block-fold.css
```

不要提交以下内容：

- Typora 安装目录中的其他文件。
- `Typora.exe`。
- `window.html` 或 `window.html.cbf-backup`。
- 个人 Markdown 文档和 Typora 用户配置。

`window.html` 与具体 Typora 版本绑定，不应该用某台机器上的文件覆盖其他版本。

## Windows 安装位置

首先找到 `Typora.exe` 所在目录。常见位置包括：

```text
C:\Program Files\Typora
C:\Program Files (x86)\Typora
%LOCALAPPDATA%\Programs\Typora
D:\Apps\Typora
```

本文使用 `<Typora安装目录>` 表示包含 `Typora.exe` 的目录。

以当前机器为例：

```text
Typora 安装目录：D:\Apps\Typora
资源目录：      D:\Apps\Typora\resources
页面入口：      D:\Apps\Typora\resources\window.html
```

## 安装步骤

### 1. 完全退出 Typora

保存正在编辑的文档，然后关闭所有 Typora 窗口。如果 Typora 仍在后台运行，需要从任务管理器中结束 Typora 进程。

### 2. 备份页面入口

进入：

```text
<Typora安装目录>\resources
```

复制 `window.html`，将副本命名为：

```text
window.html.cbf-backup
```

例如：

```text
D:\Apps\Typora\resources\window.html
D:\Apps\Typora\resources\window.html.cbf-backup
```

### 3. 复制扩展文件

从本仓库下载以下两个文件：

```text
resources\code-block-fold.js
resources\code-block-fold.css
```

把它们复制到新机器的：

```text
<Typora安装目录>\resources
```

安装完成后的文件位置应为：

```text
<Typora安装目录>\resources\code-block-fold.js
<Typora安装目录>\resources\code-block-fold.css
```

以当前机器为例：

```text
D:\Apps\Typora\resources\code-block-fold.js
D:\Apps\Typora\resources\code-block-fold.css
```

### 4. 添加加载入口

使用文本编辑器打开：

```text
<Typora安装目录>\resources\window.html
```

搜索文件末尾的：

```html
</body></html>
```

在 `</body>` 前加入：

```html
<script src="./code-block-fold.js"></script>
```

修改后，文件末尾应类似：

```html
<script src="./code-block-fold.js"></script></body></html>
```

如果已经安装 `typora-community-plugin`，文件末尾可能类似：

```html
<script src="typora://app/userData/plugins/loader.js" type="module"></script><script src="./code-block-fold.js"></script></body></html>
```

只添加一次 `code-block-fold.js`。重复添加会导致脚本重复执行。

保存时保持 `window.html` 为 UTF-8 编码。若 Typora 安装在 `Program Files`，修改文件可能需要管理员权限。

### 5. 启动并验证

重新启动 Typora，打开一篇包含 Markdown 围栏代码块的文档：

````markdown
```javascript
function hello() {
  console.log("hello");
}
```
````

正常情况下：

- 每个普通代码块顶部会出现“代码块”标题栏。
- 代码内容左侧会显示行号。
- 点击标题栏左侧箭头或“代码块”文字，可以完整收起或展开。
- 18 行及以上的代码块首次加载时默认收起。

## 修改默认折叠行数

打开：

```text
<Typora安装目录>\resources\code-block-fold.js
```

找到：

```javascript
var CONFIG = {
  collapseFromLines: 18
};
```

修改 `collapseFromLines`：

- `1`：所有非空代码块首次加载时默认收起。
- `18`：18 行及以上的代码块默认收起。
- `50`：50 行及以上的代码块默认收起。
- 较大的数值：绝大多数代码块默认展开。

修改后完全退出并重新启动 Typora。

## Typora 升级后的处理

Typora 升级通常会替换 `resources\window.html`，导致加载入口消失。升级后如果功能不再生效：

1. 确认 `code-block-fold.js` 和 `code-block-fold.css` 仍在新版 Typora 的 `resources` 目录。
2. 打开新版 `resources\window.html`。
3. 再次在 `</body>` 前添加：

```html
<script src="./code-block-fold.js"></script>
```

不要使用旧版 `window.html` 覆盖新版文件。

## 卸载

### 方法一：恢复备份

仅当 Typora 自备份后没有升级时，才可以：

1. 完全退出 Typora。
2. 删除当前 `resources\window.html`。
3. 将 `window.html.cbf-backup` 重命名为 `window.html`。
4. 删除 `code-block-fold.js` 和 `code-block-fold.css`。

不要把 Typora 1.6.7 的备份恢复到其他版本。

### 方法二：手动卸载

1. 完全退出 Typora。
2. 打开 `resources\window.html`。
3. 删除以下加载标签：

```html
<script src="./code-block-fold.js"></script>
```

4. 删除：

```text
resources\code-block-fold.js
resources\code-block-fold.css
```

5. 重新启动 Typora。

## 常见问题

### 启动后没有任何变化

依次检查：

1. 两个扩展文件是否放在 Typora 实际安装目录的 `resources` 中。
2. `window.html` 中是否存在且只存在一条 `code-block-fold.js` 加载标签。
3. 文件名是否完整，Windows 是否隐藏了扩展名并产生了 `.js.txt` 或 `.css.txt`。
4. 是否完全退出并重新启动了 Typora。
5. 浏览的是否为普通围栏代码块；流程图、Mermaid 等高级代码块不会应用此功能。

### 行号没有显示

扩展使用 Typora 内置的 CodeMirror 行号能力。若 Typora 新版本更换了编辑器实现，脚本可能需要针对新版适配。

### 切换主题后功能是否保留

功能不依赖主题文件，切换主题后仍会加载。标题栏颜色使用 Typora 当前主题的颜色变量，不同第三方主题下可能存在细微视觉差异。

### 可以直接覆盖整个 `window.html` 吗

不推荐。只有两台机器使用完全相同的 Typora 版本且安装结构一致时，覆盖才可能正常工作。最稳妥的方式始终是复制 JS/CSS，然后在目标机器自己的 `window.html` 中添加一条加载标签。

## 说明

Typora 没有为此功能提供稳定的官方插件 API。本扩展会在编辑器加载后增强代码块 DOM，因此 Typora 大版本更新可能导致兼容性变化。安装前保留备份，升级后不要跨版本恢复旧的 `window.html`。
