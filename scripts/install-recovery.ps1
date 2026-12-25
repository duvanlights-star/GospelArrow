# Run once as the Windows user who will be able to decrypt the recovery copy.
# No password, service key, or credentials are registered with Task Scheduler.
$ErrorActionPreference = 'Stop'
$taskName = 'GospelArrow - encrypted recovery'
$runner = Join-Path $PSScriptRoot 'recovery.mjs'
$environment = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\.env.local')).Path
$node = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
$directory = Join-Path $env:LOCALAPPDATA 'GospelArrow'
$installed = Join-Path $directory 'recovery-v1.mjs'
if (Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue) {
  throw 'This backup task is already installed. No files or tasks were changed.'
}
if (-not (Test-Path -LiteralPath $directory)) {
  New-Item -ItemType Directory -Path $directory | Out-Null
}
if ((Get-Item -LiteralPath $directory).Attributes -band [IO.FileAttributes]::ReparsePoint) {
  throw 'Choose a local recovery folder.'
}
if (-not (Test-Path -LiteralPath $installed)) {
  Copy-Item -LiteralPath $runner -Destination $installed
}
if ((Get-FileHash -LiteralPath $installed).Hash -ne (Get-FileHash -LiteralPath $runner).Hash) {
  throw 'A different backup runner is already installed. No task was registered.'
}
# Take the first copy or validate an existing copy before enabling the task.
& $node $installed backup $environment
if ($LASTEXITCODE -ne 0) { throw 'Initial backup verification failed.' }
$action = New-ScheduledTaskAction -Execute $node -Argument ('"{0}" backup "{1}"' -f $installed, $environment) -WorkingDirectory $directory
$principal = New-ScheduledTaskPrincipal -UserId ([Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
$trigger = New-ScheduledTaskTrigger -Daily -At '09:15'
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 15) -RestartCount 2 -RestartInterval (New-TimeSpan -Minutes 30) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Verify an encrypted local copy of GospelArrow application records and image uploads. Keep seven successful daily copies.' | Select-Object TaskName,State
Get-ScheduledTaskInfo -TaskName $taskName | Select-Object TaskName,NextRunTime
