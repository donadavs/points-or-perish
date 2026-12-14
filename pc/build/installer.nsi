; Points or Perish for Windows: per-user installer (no admin needed).
; Build: makensis -DSRC=<win-unpacked dir> -DVER=1.10.0 -DOUT=<setup.exe> installer.nsi
Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
Name "Points or Perish"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Points or Perish"
RequestExecutionLevel user
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Points or Perish.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Play Points or Perish now"
!define MUI_FINISHPAGE_TEXT "Points or Perish is installed. There is a shortcut on the desktop and in the Start menu.$\r$\n$\r$\nSaved games are kept in Documents\Points or Perish."
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "Points or Perish"
VIAddVersionKey "FileDescription" "Points or Perish installer"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "ProductVersion" "${VER}"
VIAddVersionKey "LegalCopyright" " "
!define UK "Software\Microsoft\Windows\CurrentVersion\Uninstall\PointsOrPerish"

Section "Install"
  ; close a running copy so files can be replaced on update
  nsExec::Exec 'taskkill /IM "Points or Perish.exe" /F'
  Sleep 500
  RMDir /r "$INSTDIR"
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\Uninstall Points or Perish.exe"
  CreateShortCut "$DESKTOP\Points or Perish.lnk" "$INSTDIR\Points or Perish.exe"
  CreateShortCut "$SMPROGRAMS\Points or Perish.lnk" "$INSTDIR\Points or Perish.exe"
  WriteRegStr HKCU "${UK}" "DisplayName" "Points or Perish"
  WriteRegStr HKCU "${UK}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UK}" "Publisher" "Points or Perish"
  WriteRegStr HKCU "${UK}" "DisplayIcon" "$INSTDIR\Points or Perish.exe"
  WriteRegStr HKCU "${UK}" "UninstallString" '"$INSTDIR\Uninstall Points or Perish.exe"'
  WriteRegDWORD HKCU "${UK}" "NoModify" 1
  WriteRegDWORD HKCU "${UK}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  ; saved games in Documents\Points or Perish are left alone on purpose
  nsExec::Exec 'taskkill /IM "Points or Perish.exe" /F'
  Delete "$DESKTOP\Points or Perish.lnk"
  Delete "$SMPROGRAMS\Points or Perish.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UK}"
SectionEnd
