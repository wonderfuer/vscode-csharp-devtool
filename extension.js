'use strict';

const path = require('path');
const vscode = require('vscode');

const TERMINAL_NAME = 'DotNet CLI';
const SUPPORTED_CSHARP_EXTENSION_IDS = [
    'ms-dotnettools.csharp',
    'muhammad-sammy.csharp',
    'dotnetdev-kr-custom.csharp',
    'blipk.csharp',
];

function quoteShellPath(filePath) {
    if (process.platform === 'win32') {
        return `"${filePath.replace(/"/g, '\\"')}"`;
    }
    return `'${filePath.replace(/'/g, "'\\''")}'`;
}

function runDotnetCommand(targetUri, buildCommand) {
    const targetPath = targetUri
        ? targetUri.fsPath
        : vscode.window.activeTextEditor?.document.fileName;

    if (!targetPath) {
        vscode.window.showWarningMessage('未找到目标 .csproj 或 .sln 文件。');
        return;
    }

    let terminal = vscode.window.terminals.find(
        (existingTerminal) => existingTerminal.name === TERMINAL_NAME && existingTerminal.exitStatus === undefined
    );
    if (!terminal) {
        terminal = vscode.window.createTerminal(TERMINAL_NAME);
    }

    terminal.show(true);
    terminal.sendText(buildCommand(quoteShellPath(targetPath)));
}

async function switchSolution(targetUri) {
    const installedCSharpExtension = SUPPORTED_CSHARP_EXTENSION_IDS
        .map((extensionId) => vscode.extensions.getExtension(extensionId))
        .find((extension) => extension !== undefined);

    if (!installedCSharpExtension) {
        const searchButtonLabel = '去扩展市场搜索 C#';
        const selectedAction = await vscode.window.showWarningMessage(
            '未检测到已安装的 C# 语言扩展（如 ms-dotnettools.csharp、muhammad-sammy.csharp、dotnetdev-kr-custom.csharp 或 blipk.csharp），无法切换解决方案。请先安装 C# 扩展后再试。',
            searchButtonLabel
        );
        if (selectedAction === searchButtonLabel) {
            await vscode.commands.executeCommand('workbench.extensions.search', 'csharp');
        }
        return;
    }

    const solutionUri = targetUri || vscode.window.activeTextEditor?.document.uri;
    const solutionPath = solutionUri?.fsPath;
    if (!solutionPath || !/\.slnx?$/i.test(solutionPath)) {
        vscode.window.showWarningMessage('请在 .sln 或 .slnx 解决方案文件上使用此功能。');
        return;
    }

    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
        vscode.window.showWarningMessage('当前未打开工作区文件夹，无法保存并切换默认解决方案。请先打开项目文件夹。');
        return;
    }

    const ownerFolder = vscode.workspace.getWorkspaceFolder(solutionUri);
    let solutionSettingValue = solutionPath;
    if (workspaceFolders.length === 1 && ownerFolder) {
        solutionSettingValue = path.relative(ownerFolder.uri.fsPath, solutionPath).split(path.sep).join('/');
    }

    const solutionName = path.basename(solutionPath);
    try {
        await vscode.workspace
            .getConfiguration('dotnet')
            .update('defaultSolution', solutionSettingValue, vscode.ConfigurationTarget.Workspace);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        vscode.window.showErrorMessage(`写入工作区 dotnet.defaultSolution 配置失败：${errorMessage}`);
        return;
    }

    vscode.window.setStatusBarMessage(`正在切换到解决方案：${solutionName}...`, 4000);

    try {
        await vscode.commands.executeCommand('workbench.action.restartExtensionHost');
    } catch {
        const reloadButtonLabel = '立即重载窗口';
        const selectedAction = await vscode.window.showInformationMessage(
            `已将默认解决方案设置为 ${solutionName}，重载窗口后生效。`,
            reloadButtonLabel
        );
        if (selectedAction === reloadButtonLabel) {
            await vscode.commands.executeCommand('workbench.action.reloadWindow');
        }
    }
}

function activate(context) {
    const commandDefinitions = [
        ['csharpDevtool.build', (quotedPath) => `dotnet build ${quotedPath}`],
        ['csharpDevtool.rebuild', (quotedPath) => `dotnet clean ${quotedPath} && dotnet build ${quotedPath}`],
        ['csharpDevtool.clean', (quotedPath) => `dotnet clean ${quotedPath}`],
        ['csharpDevtool.restore', (quotedPath) => `dotnet restore ${quotedPath}`],
    ];

    for (const [commandId, buildCommand] of commandDefinitions) {
        context.subscriptions.push(
            vscode.commands.registerCommand(commandId, (targetUri) => runDotnetCommand(targetUri, buildCommand))
        );
    }

    context.subscriptions.push(
        vscode.commands.registerCommand('csharpDevtool.switchSolution', switchSolution)
    );
}

function deactivate() {}

module.exports = { activate, deactivate };
