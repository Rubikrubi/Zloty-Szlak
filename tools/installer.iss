; Kompilacja przez npm run installer. Instalacja dla bieżącego użytkownika.
[Setup]
AppId=pl.zlotyszlak.game
AppName=Złoty Szlak
AppVersion={#GameVersion}
AppPublisher=Rubikrubi
AppPublisherURL=https://github.com/Rubikrubi/Zloty-Szlak
VersionInfoVersion={#GameVersion}.0
VersionInfoDescription=Instalator gry Złoty Szlak
VersionInfoCopyright=© 2026 Rubikrubi
VersionInfoProductName=Złoty Szlak
MinVersion=10.0
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=lowest
DefaultDirName={localappdata}\Programs\ZlotySzlak
DisableProgramGroupPage=yes
DisableWelcomePage=no
WizardStyle=modern
SetupIconFile={#Stage}\game.ico
UninstallDisplayIcon={app}\ZlotySzlak.exe
Compression=lzma2/fast
SolidCompression=yes
CloseApplications=yes
RestartApplications=no
OutputBaseFilename=Zloty-Szlak-{#GameVersion}-Setup-Windows-x64

[Languages]
Name: "pl"; MessagesFile: "compiler:Languages\Polish.isl"

[Messages]
WelcomeLabel2=Kreator zainstaluje grę Złoty Szlak na Twoim koncie Windows.%n%nPo instalacji możesz grać bez połączenia z internetem. Zapisy i własne plansze pozostaną na komputerze również po odinstalowaniu gry.%n%nZamknij grę przed rozpoczęciem instalacji.

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
Source: "{#Stage}\game\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\LICENCJE.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\LICENSE"; DestDir: "{app}"; DestName: "LICENSE-Zloty-Szlak.txt"; Flags: ignoreversion
Source: "..\przyklady\*.json"; DestDir: "{app}\przyklady"; Flags: ignoreversion

[Icons]
Name: "{userprograms}\Złoty Szlak"; Filename: "{app}\ZlotySzlak.exe"; WorkingDir: "{app}"; AppUserModelID: "pl.zlotyszlak.game"
Name: "{userdesktop}\Złoty Szlak"; Filename: "{app}\ZlotySzlak.exe"; WorkingDir: "{app}"; AppUserModelID: "pl.zlotyszlak.game"; Tasks: desktopicon

[Run]
Filename: "{app}\ZlotySzlak.exe"; WorkingDir: "{app}"; Description: "{cm:LaunchProgram,Złoty Szlak}"; Flags: nowait postinstall skipifsilent
