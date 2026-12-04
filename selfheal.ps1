# 自愈：LM Studio 更新后 index.html 会被官方文件覆盖，本脚本在每次登录/启动前把汉化层补回去。
#
# 用法：
#   powershell -ExecutionPolicy Bypass -File selfheal.ps1                  # 立即检查并修复
#   powershell -ExecutionPolicy Bypass -File selfheal.ps1 -Log             # 写日志到 tool\selfheal.log
#   powershell -ExecutionPolicy Bypass -File selfheal.ps1 -Register        # 注册“登录时自动修复”计划任务
#   powershell -ExecutionPolicy Bypass -File selfheal.ps1 -Unregister      # 取消计划任务
param(
  [switch]$Log,
  [switch]$Register,
  [switch]$Unregister
)
$ErrorActionPreference = 'Continue'
$ToolDir = $PSScriptRoot
$InstallDir = Split-Path -Parent $ToolDir
$TaskName = 'LMStudioZhCnSelfHeal'

if ($Unregister) {
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
  Write-Output '已取消登录自愈任务'
  exit 0
}

if ($Register) {
  $ps = Join-Path $ToolDir 'selfheal.ps1'
  $action = New-ScheduledTaskAction -Execute 'powershell.exe' `
    -Argument ('-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "{0}"' -f $ps)
  $trigger = New-ScheduledTaskTrigger -AtLogOn
  $principal = New-ScheduledTaskPrincipal -UserId ("{0}\{1}" -f $env:USERDOMAIN, $env:USERNAME) -LogonType Interactive -RunLevel Highest
  $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit ([TimeSpan]::FromMinutes(5)) -MultipleInstances IgnoreNew
  Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
  Write-Output "已注册登录自愈任务：$TaskName"
  exit 0
}

$indexPath = Join-Path $InstallDir 'resources\app\.webpack\renderer\index.html'
$marker = 'lmstudio-zh-cn:start'
$msg = ''
if (-not (Test-Path $indexPath)) {
  $msg = "未找到 $indexPath"
} else {
  $html = Get-Content -LiteralPath $indexPath -Raw -Encoding UTF8
  if ($html.Contains($marker)) {
    $msg = '汉化层在线，无需修复'
  } else {
    try {
      & (Join-Path $ToolDir 'install.ps1') | Out-Null
      $msg = '检测到补丁缺失（多半是应用更新），已自动重新安装'
    } catch {
      $msg = "重新安装失败：$($_.Exception.Message)"
    }
  }
}
if ($Log) {
  $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
  Add-Content -LiteralPath (Join-Path $ToolDir 'selfheal.log') -Value $line -Encoding UTF8
}
Write-Output $msg
