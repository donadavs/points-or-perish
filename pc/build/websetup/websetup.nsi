; Points or Perish web setup: a small download-and-install stub (the full installer is too
; big for one GitHub file). Build: makensis -DOUT=<exe> websetup.nsi  (icon.ico one folder up)
Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
!include "LogicLib.nsh"
Name "Points or Perish"
OutFile "${OUT}"
RequestExecutionLevel user
ShowInstDetails show
!define MUI_ICON "..\icon.ico"
!define MUI_INSTFILESPAGE_FINISHHEADER_TEXT "Points or Perish"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "Points or Perish"
VIAddVersionKey "FileDescription" "Points or Perish web setup"
VIAddVersionKey "FileVersion" "1.0.0"
VIAddVersionKey "LegalCopyright" " "


Section "Download"
  InitPluginsDir
  SetOutPath "$PLUGINSDIR"
  File "get.ps1"
  DetailPrint "Downloading Points or Perish (about 190 MB)."
  DetailPrint "This can take a few minutes. Please wait..."
  nsExec::ExecToLog 'powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$PLUGINSDIR\get.ps1"'
  Pop $0
  ${If} $0 != 0
    DetailPrint "The download didn't work (code $0). Check the internet connection and try again."
    MessageBox MB_OK|MB_ICONEXCLAMATION "The download didn't finish. Check the internet connection and run this again."
    Abort
  ${EndIf}
  DetailPrint "Download complete. Starting the installer..."
  Exec '"$TEMP\PointsOrPerish-PC-Setup.exe"'
  Quit
SectionEnd
