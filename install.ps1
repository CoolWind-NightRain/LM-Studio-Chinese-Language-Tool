# LM Studio 简体中文汉化层 —— 安装 / 卸载 / 校验（无需 Node.js）
#
# 用法：
#   powershell -ExecutionPolicy Bypass -File install.ps1                 # 安装或更新补丁
#   powershell -ExecutionPolicy Bypass -File install.ps1 -Uninstall      # 卸载
#   powershell -ExecutionPolicy Bypass -File install.ps1 -Verify         # 仅校验
#
# 可选参数：
#   -InstallDir "D:\Apps\LM Studio"   指定 LM Studio 安装目录（默认自动探测）
#   -ToolDir    "E:\lmstudio-zh-cn"   指定本工具目录（默认脚本所在目录）
param(
  [switch]$Uninstall,
  [switch]$Verify,
  [string]$InstallDir = "",
  [string]$ToolDir = ""
)

$ErrorActionPreference = 'Stop'
$Start = '<!-- lmstudio-zh-cn:start -->'
$End   = '<!-- lmstudio-zh-cn:end -->'
$Anchor = '<script defer="defer" src="main_window.js"></script>'

if (-not $ToolDir) { $ToolDir = $PSScriptRoot }
if (-not $InstallDir) {
  # 脚本位于 <安装目录>\tool\ 下时自动推导，否则回退到默认安装路径
  $parent = Split-Path -Parent $ToolDir
  if (Test-Path (Join-Path $parent 'LM Studio.exe')) { $InstallDir = $parent }
  elseif (Test-Path 'C:\Program Files\LM Studio\LM Studio.exe') { $InstallDir = 'C:\Program Files\LM Studio' }
  else { throw '未找到 LM Studio 安装目录，请用 -InstallDir 指定' }
}

$rendererDir = Join-Path $InstallDir 'resources\app\.webpack\renderer'
$indexPath   = Join-Path $rendererDir 'index.html'
$jsPath      = Join-Path $ToolDir 'zh-cn\zh-cn.js'
$backupDir   = Join-Path $ToolDir 'backup'
$backupPath  = Join-Path $backupDir 'index.html'

if (-not (Test-Path $indexPath)) { throw "找不到 $indexPath" }

# ---------- 托盘菜单（主进程）补丁 ----------
$appDir    = Join-Path $InstallDir 'resources\app'
$pkgPath   = Join-Path $appDir 'package.json'
$pkgBackup = $pkgPath + '.zh-cn.bak'
$bootSrc   = Join-Path $ToolDir 'tray-shim.js'
$bootDst   = Join-Path $appDir 'lmstudio-zh-cn-boot.js'
$bootMain  = './lmstudio-zh-cn-boot.js'
$origMain  = './.webpack/main/index.js'

function Get-PkgMain {
  if (-not (Test-Path $pkgPath)) { return '' }
  $m = [regex]::Match((Get-Content -LiteralPath $pkgPath -Raw), '"main"\s*:\s*"([^"]*)"')
  if ($m.Success) { return $m.Groups[1].Value } else { return '' }
}

function Install-TrayPatch {
  if (-not (Test-Path $bootSrc)) { Write-Output '跳过托盘补丁：缺少 tray-shim.js'; return }
  if ((Get-PkgMain) -eq $bootMain) {
    Copy-Item -LiteralPath $bootSrc -Destination $bootDst -Force
    Write-Output '托盘菜单汉化：已是最新'
    return
  }
  if (-not (Test-Path $pkgBackup)) { Copy-Item -LiteralPath $pkgPath -Destination $pkgBackup -Force }
  Copy-Item -LiteralPath $bootSrc -Destination $bootDst -Force
  $json = Get-Content -LiteralPath $pkgPath -Raw
  $json = [regex]::Replace($json, '"main"\s*:\s*"[^"]*"', '"main": "' + $bootMain + '"', 1)
  [System.IO.File]::WriteAllText($pkgPath, $json, (New-Object System.Text.UTF8Encoding($false)))
  Write-Output "托盘菜单汉化：已安装（main -> $bootMain，备份 $pkgBackup）"
}

function Uninstall-TrayPatch {
  $cur = Get-PkgMain
  if (Test-Path $pkgBackup) {
    Copy-Item -LiteralPath $pkgBackup -Destination $pkgPath -Force
    Remove-Item -LiteralPath $pkgBackup -Force
    Write-Output "托盘菜单汉化：已还原 package.json（main -> $(Get-PkgMain)）"
  } elseif ($cur -eq $bootMain) {
    $json = Get-Content -LiteralPath $pkgPath -Raw
    $json = [regex]::Replace($json, '"main"\s*:\s*"[^"]*"', '"main": "' + $origMain + '"', 1)
    [System.IO.File]::WriteAllText($pkgPath, $json, (New-Object System.Text.UTF8Encoding($false)))
    Write-Output '托盘菜单汉化：已还原 main'
  }
  if (Test-Path $bootDst) { Remove-Item -LiteralPath $bootDst -Force }
}

function Get-ScriptUrl([string]$fromDir, [string]$toFile) {
  $fromFull = [System.IO.Path]::GetFullPath($fromDir.TrimEnd('\') + '\')
  $toFull = [System.IO.Path]::GetFullPath($toFile)
  $fromUri = New-Object System.Uri($fromFull)
  $toUri = New-Object System.Uri($toFull)
  if ($fromUri.Scheme -eq $toUri.Scheme -and $fromUri.Host -eq $toUri.Host -and
      $fromFull.Substring(0, 2) -eq $toFull.Substring(0, 2)) {
    $rel = $fromUri.MakeRelativeUri($toUri).ToString()   # 已 URL 编码（空格为 %20）
    return $rel
  }
  return $toUri.AbsoluteUri
}

$html = Get-Content -LiteralPath $indexPath -Raw -Encoding UTF8
$patched = $html.Contains($Start)

if ($Verify) {
  if ($patched) {
    $m = [regex]::Match($html, "$([regex]::Escape($Start))([\s\S]*?)$([regex]::Escape($End))")
    $src = [regex]::Match($m.Groups[1].Value, 'src="([^"]+)"').Groups[1].Value
    $resolved = if ($src -match '^[a-zA-Z]+:') { $src } else { [System.IO.Path]::GetFullPath((Join-Path $rendererDir $src)) }
    $ok = ($src -ne '') -and (Test-Path ([System.Uri]::UnescapeDataString($resolved)))
    Write-Output ("界面补丁已安装：是；脚本：{0}；文件存在：{1}" -f $src, $ok)
    $trayOk = ((Get-PkgMain) -eq $bootMain) -and (Test-Path $bootDst)
    Write-Output ("托盘补丁已安装：{0}；main = {1}" -f $trayOk, (Get-PkgMain))
    if (-not $ok) { exit 1 }
  } else { Write-Output '界面补丁已安装：否' ; exit 1 }
  exit 0
}

if ($Uninstall) {
  Uninstall-TrayPatch
  if (-not $patched) { Write-Output '界面补丁未安装，无需卸载'; exit 0 }
  $html = [regex]::Replace($html, "$([regex]::Escape($Start))[\s\S]*?$([regex]::Escape($End))", '')
  [System.IO.File]::WriteAllText($indexPath, $html, (New-Object System.Text.UTF8Encoding($false)))
  Write-Output "已卸载：$indexPath"
  exit 0
}

if (-not (Test-Path $jsPath)) { throw "缺少汉化脚本 $jsPath（请先运行 node build.mjs 或从完整发行包复制）" }

if (-not (Test-Path $backupDir)) { New-Item -ItemType Directory -Force -Path $backupDir | Out-Null }
if (-not (Test-Path $backupPath) -and -not $patched) {
  Copy-Item -LiteralPath $indexPath -Destination $backupPath -Force
  Write-Output "已备份原始 index.html -> $backupPath"
}

$url = Get-ScriptUrl $rendererDir $jsPath
$tag = "$Start<script src=""$url""></script>$End"

if ($patched) {
  $html = [regex]::Replace($html, "$([regex]::Escape($Start))[\s\S]*?$([regex]::Escape($End))", $tag)
} else {
  if (-not $html.Contains($Anchor)) { throw '未找到注入锚点（index.html 结构可能已变化）' }
  $html = $html.Replace($Anchor, $tag + $Anchor)
}
[System.IO.File]::WriteAllText($indexPath, $html, (New-Object System.Text.UTF8Encoding($false)))
Write-Output "已安装：$indexPath"
Write-Output "注入内容：$tag"
Install-TrayPatch
Write-Output '重启 LM Studio 后生效。'
