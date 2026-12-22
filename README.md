# C#开发工具 (csharp-devtool)

一款轻量、零依赖的 VS Code 扩展，为 `.csproj` / `.sln` / `.slnx` 文件提供资源管理器右键快捷操作，无需安装 C# Dev Kit 即可获得常用的项目构建与多解决方案切换体验。

适用于 **VS Code** 以及各类 VS Code 衍生编辑器（如 **Cursor**、**Windsurf**、**Antigravity IDE**、**Trae** 等）。

## 背景说明

微软官方的 **C# Dev Kit** 属于闭源专有扩展，受许可协议限制，仅允许在官方 Visual Studio Code 等微软产品中使用，无法在 **Cursor**、**Windsurf**、**Antigravity IDE**、**Trae** 等第三方类 VS Code 编辑器中合法启用。

在这些编辑器中，即便安装了基础的 C# 语言扩展，日常开发依然缺少 **右键 `.csproj` / `.sln` 构建与清理** 以及 **多解决方案快捷切换** 等高频能力。**C#开发工具（csharp-devtool）** 正是为解决这一痛点而设计——纯开源、零依赖、完全合规，让你在任意类 VS Code 编辑器中都能顺手完成日常 .NET 开发操作。

## 功能特性

在左侧资源管理器中右键 `.csproj`、`.sln` 或 `.slnx` 文件，可直接使用以下菜单项：

- **`.NET: 生成` (Build)**：执行 `dotnet build`
- **`.NET: 重新生成` (Rebuild)**：执行 `dotnet clean && dotnet build`
- **`.NET: 清理` (Clean)**：执行 `dotnet clean`
- **`.NET: 还原` (Restore)**：执行 `dotnet restore`
- **`.NET: 切换到此解决方案` (Switch to This Solution)**（仅 `.sln` / `.slnx` 显示）：自动更新工作区 `dotnet.defaultSolution` 并重启扩展宿主，快速切换当前加载的 C# 解决方案

## 效果预览

### 右键 `.csproj`：生成 / 重新生成 / 清理 / 还原

<img src="images/demo-csproj.png" alt="右键 .csproj 菜单效果" height="460" />

### 右键 `.sln`：一键切换到此解决方案

<img src="images/demo-sln.png" alt="右键 .sln 切换解决方案效果" height="460" />

## 细节体验

- **复用集成终端**：自动复用名为 `DotNet CLI` 的集成终端，避免反复创建多个终端窗口
- **中文与空格路径兼容**：自动对文件路径进行安全转义，兼容 macOS / Linux / Windows
- **缺失 C# 扩展友好提示**：切换解决方案时自动检测是否安装 `ms-dotnettools.csharp`、`muhammad-sammy.csharp`、`dotnetdev-kr-custom.csharp` 或 `blipk.csharp`，未安装时给出明确提示并可一键跳转扩展市场搜索
- **中英双语菜单**：自动跟随编辑器界面语言显示中文或英文菜单

## 环境要求

- 构建/清理/还原功能需要本机已安装 [.NET SDK](https://dotnet.microsoft.com/download)（命令行可执行 `dotnet`）
- 切换解决方案功能需要已安装 C# 语言扩展（`ms-dotnettools.csharp`、`muhammad-sammy.csharp`、`dotnetdev-kr-custom.csharp` 或 `blipk.csharp`）

## 许可证

MIT License
