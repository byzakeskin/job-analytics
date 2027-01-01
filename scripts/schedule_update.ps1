# Creates a Windows task that updates the open jobs every day.
param([string]$Time = "10:00")

$ErrorActionPreference = "Stop"
$project = Split-Path $PSScriptRoot -Parent

$action = New-ScheduledTaskAction `
    -Execute "$project\.venv\Scripts\pythonw.exe" `
    -Argument "-m backend.update --log" `
    -WorkingDirectory $project
$trigger = New-ScheduledTaskTrigger -Daily -At $Time

# A missed update runs as soon as the computer is on again.
$settings = New-ScheduledTaskSettingsSet `
    -StartWhenAvailable `
    -RunOnlyIfNetworkAvailable `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -ExecutionTimeLimit (New-TimeSpan -Minutes 30)

Register-ScheduledTask -TaskName "JobAnalytics update" `
    -Description "Updates the open jobs in JobAnalytics." `
    -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null

Write-Output "Open jobs will be updated every day at $Time."
