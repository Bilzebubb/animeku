; Aplikasi ini dulu bernama WiBilzebub. Nama baru membuat installer memasang aplikasi kedua,
; jadi setelah memasang, uninstaller lama dijalankan diam-diam. Data pengguna tidak ikut terhapus
; (hanya terhapus dengan /DELETEAPPDATA), karena tersimpan menurut identifier, bukan nama.
!macro NSIS_HOOK_POSTINSTALL
  Push $R0
  ReadRegStr $R0 SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\WiBilzebub" "UninstallString"
  ${If} $R0 != ""
    ExecWait '$R0 /S'
  ${EndIf}
  Pop $R0
!macroend
