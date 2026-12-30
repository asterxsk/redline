; Vein Windows Installer (Inno Setup 6)
; Build via: pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-installer.ps1

#ifndef AppVersion
  #define AppVersion "0.1.0"
#endif

#define AppName "Vein"
#define AppPublisher "Vein Contributors"
#define AppExeName "vein.exe"
#define AppIdGuid "{{7B4E3C9A-6D21-4F8E-9C1B-3A8D5E2F1047}"
#define RepoRoot ".."

[Setup]
AppId={#AppIdGuid}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher={#AppPublisher}
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
LicenseFile={#RepoRoot}\LICENSE
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.18362
SetupIconFile={#RepoRoot}\vein.ico
UninstallDisplayIcon={app}\{#AppExeName}
UninstallDisplayName={#AppName}
OutputDir={#RepoRoot}\dist
OutputBaseFilename=Vein-Setup-{#AppVersion}-x64
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
ChangesEnvironment=yes

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "startmenu"; Description: "Create a Start Menu shortcut"; GroupDescription: "Shortcuts:"
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Shortcuts:"; Flags: unchecked
Name: "addtopath"; Description: "Add Vein to user PATH (enables 'vein' from any shell)"; GroupDescription: "Shell Integration:"
Name: "contextmenu"; Description: "Add ""Open in Vein"" to folder context menus"; GroupDescription: "Shell Integration:"

[Files]
Source: "{#RepoRoot}\{#AppExeName}"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#RepoRoot}\LICENSE"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#RepoRoot}\README.md"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExeName}"; WorkingDir: "{%USERPROFILE}"; AppUserModelID: "dev.vein.Terminal"; Tasks: startmenu
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExeName}"; WorkingDir: "{%USERPROFILE}"; AppUserModelID: "dev.vein.Terminal"; Tasks: desktopicon

[Registry]
; User PATH registration (cleanly removed on uninstall via [Code])
Root: HKCU; Subkey: "Environment"; ValueType: expandsz; ValueName: "Path"; ValueData: "{olddata};{app}"; Tasks: addtopath; Check: NeedsAddPath(ExpandConstant('{app}'))

; Windows Explorer "Open in Vein" context menu (background & folder)
Root: HKCU; Subkey: "Software\Classes\Directory\Background\shell\Vein"; ValueType: string; ValueName: ""; ValueData: "Open in Vein"; Tasks: contextmenu; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\Directory\Background\shell\Vein"; ValueType: string; ValueName: "Icon"; ValueData: """{app}\{#AppExeName}"",0"; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Directory\Background\shell\Vein\command"; ValueType: string; ValueName: ""; ValueData: """{app}\{#AppExeName}"" --cwd ""%V"""; Tasks: contextmenu

Root: HKCU; Subkey: "Software\Classes\Directory\shell\Vein"; ValueType: string; ValueName: ""; ValueData: "Open in Vein"; Tasks: contextmenu; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\Directory\shell\Vein"; ValueType: string; ValueName: "Icon"; ValueData: """{app}\{#AppExeName}"",0"; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Directory\shell\Vein\command"; ValueType: string; ValueName: ""; ValueData: """{app}\{#AppExeName}"" --cwd ""%V"""; Tasks: contextmenu

[Run]
Filename: "{app}\{#AppExeName}"; Description: "Launch {#AppName}"; Flags: nowait postinstall skipifsilent

[Code]
function NeedsAddPath(Param: string): boolean;
var
  OrigPath: string;
begin
  if not RegQueryStringValue(HKEY_CURRENT_USER, 'Environment', 'Path', OrigPath) then
  begin
    Result := True;
    exit;
  end;
  Result := Pos(';' + Uppercase(Param) + ';', ';' + Uppercase(OrigPath) + ';') = 0;
end;

procedure RemoveFromUserPath(DirToRemove: string);
var
  OrigPath, NewPath, Segment, UpperTarget: string;
  SepPos: Integer;
begin
  if not RegQueryStringValue(HKEY_CURRENT_USER, 'Environment', 'Path', OrigPath) then
    exit;
  UpperTarget := Uppercase(DirToRemove);
  NewPath := '';
  while OrigPath <> '' do
  begin
    SepPos := Pos(';', OrigPath);
    if SepPos > 0 then
    begin
      Segment := Copy(OrigPath, 1, SepPos - 1);
      Delete(OrigPath, 1, SepPos);
    end
    else
    begin
      Segment := OrigPath;
      OrigPath := '';
    end;
    if (Segment <> '') and (Uppercase(Segment) <> UpperTarget) then
    begin
      if NewPath <> '' then
        NewPath := NewPath + ';';
      NewPath := NewPath + Segment;
    end;
  end;
  RegWriteExpandStringValue(HKEY_CURRENT_USER, 'Environment', 'Path', NewPath);
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usPostUninstall then
    RemoveFromUserPath(ExpandConstant('{app}'));
end;
