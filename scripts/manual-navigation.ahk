#Requires AutoHotkey v2.0
#SingleInstance Off
if A_Args.Length != 2
    ExitApp 2
SetTitleMatchMode 2
target := A_Args[1] " ahk_exe chrome.exe"
url := A_Args[2]
hwnd := WinWait(target, , 10)
if !hwnd
    ExitApp 3
window := "ahk_id " hwnd
WinActivate window
if !WinWaitActive(window, , 5)
    ExitApp 4
; Ctrl+L targets the native omnibox without guessing DPI-dependent coordinates.
Sleep 2000
if !WinActive(window)
    ExitApp 5
Send "^l"
Send "^a"
Send "{Backspace}"
Sleep 600
Loop Parse url
{
    if !WinActive(window)
        ExitApp 5
    SendText A_LoopField
    Sleep 120
}
Sleep 1500
if !WinActive(window)
    ExitApp 5
Send "{Enter}"
ExitApp 0
