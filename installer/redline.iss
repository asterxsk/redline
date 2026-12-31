; Redline Windows Installer (Inno Setup 6)
; Build via: pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-installer.ps1

#ifndef AppVersion
  #define AppVersion "0.1.0"
#endif

#define AppName "Redline"
#define AppPublisher "Redline Contributors"
#define AppExeName "redline.exe"
#define AppIdGuid "{{E9C4B2A1-5F87-4D3E-9A12-8C6F4D2B7E31}"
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
SetupIconFile={#RepoRoot}\redline.ico
UninstallDisplayIcon={app}\redline.ico
UninstallDisplayName={#AppName}
OutputDir={#RepoRoot}\dist
OutputBaseFilename=Redline-Setup-{#AppVersion}-x64
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
ChangesEnvironment=yes
ChangesAssociations=yes
CloseApplications=yes
RestartApplications=yes

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "startmenu"; Description: "Create a Start Menu shortcut"; GroupDescription: "Shortcuts:"
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Shortcuts:"; Flags: unchecked
Name: "addtopath"; Description: "Add Redline to user PATH (enables 'redline' from any shell)"; GroupDescription: "Shell Integration:"
Name: "contextmenu"; Description: "Add ""Open in Redline"" to folder context menus"; GroupDescription: "Shell Integration:"

[Files]
Source: "{#RepoRoot}\{#AppExeName}"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#RepoRoot}\redline.ico"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#RepoRoot}\LICENSE"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#RepoRoot}\README.md"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExeName}"; IconFilename: "{app}\redline.ico"; WorkingDir: "{%USERPROFILE}"; AppUserModelID: "dev.redline.Terminal"; Tasks: startmenu
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExeName}"; IconFilename: "{app}\redline.ico"; WorkingDir: "{%USERPROFILE}"; AppUserModelID: "dev.redline.Terminal"; Tasks: desktopicon

[Registry]
; User PATH registration (cleanly removed on uninstall via [Code])
Root: HKCU; Subkey: "Environment"; ValueType: expandsz; ValueName: "Path"; ValueData: "{olddata};{app}"; Tasks: addtopath; Check: NeedsAddPath(ExpandConstant('{app}'))

; Windows Explorer "Open in Redline" context menu (background & folder)
Root: HKCU; Subkey: "Software\Classes\Directory\Background\shell\Redline"; ValueType: string; ValueName: ""; ValueData: "Open in Redline"; Tasks: contextmenu; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\Directory\Background\shell\Redline"; ValueType: string; ValueName: "Icon"; ValueData: """{app}\redline.ico"""; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Directory\Background\shell\Redline\command"; ValueType: string; ValueName: ""; ValueData: """{app}\{#AppExeName}"" --cwd ""%V"""; Tasks: contextmenu

Root: HKCU; Subkey: "Software\Classes\Directory\shell\Redline"; ValueType: string; ValueName: ""; ValueData: "Open in Redline"; Tasks: contextmenu; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\Directory\shell\Redline"; ValueType: string; ValueName: "Icon"; ValueData: """{app}\redline.ico"""; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Directory\shell\Redline\command"; ValueType: string; ValueName: ""; ValueData: """{app}\{#AppExeName}"" --cwd ""%V"""; Tasks: contextmenu

[Run]
Filename: "{app}\{#AppExeName}"; Description: "Launch {#AppName}"; Flags: nowait postinstall skipifsilent
Filename: "{app}\{#AppExeName}"; Flags: nowait skipifnotsilent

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
