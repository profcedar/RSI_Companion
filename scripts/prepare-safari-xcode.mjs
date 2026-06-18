import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const projectDir = join(
  process.cwd(),
  'packages',
  'extension',
  'dist',
  'RSI Companion Safari',
  'RSI Companion Safari.xcodeproj',
);
const pbxprojPath = join(projectDir, 'project.pbxproj');
const sharedSchemesDir = join(projectDir, 'xcshareddata', 'xcschemes');
const schemePath = join(sharedSchemesDir, 'RSI Companion Safari.xcscheme');

let pbxproj = readFileSync(pbxprojPath, 'utf8');
const appTargetId = pbxproj.match(
  /([A-F0-9]+) \/\* RSI Companion Safari \*\/ = \{\n\t\t\tisa = PBXNativeTarget;/,
)?.[1];

if (!appTargetId) {
  throw new Error('Could not find RSI Companion Safari app target in generated Xcode project.');
}

pbxproj = pbxproj.replaceAll(
  'PRODUCT_BUNDLE_IDENTIFIER = "com.abiezerfraga.RSI-Companion-Safari";',
  'PRODUCT_BUNDLE_IDENTIFIER = "com.abiezerfraga.rsi-companion-safari";',
);
pbxproj = pbxproj.replaceAll(
  'PRODUCT_BUNDLE_IDENTIFIER = "com.abiezerfraga.RSI-Companion-Safari.Extension";',
  'PRODUCT_BUNDLE_IDENTIFIER = "com.abiezerfraga.rsi-companion-safari.Extension";',
);

// The Safari converter defaults to Automatic signing. In Xcode, that can
// require a personal/team provisioning setup even for local macOS testing.
// Force ad-hoc signing so the Run button behaves like `xcodebuild`'s
// "Sign to Run Locally" path.
pbxproj = pbxproj.replaceAll('CODE_SIGN_STYLE = Automatic;', [
  'CODE_SIGN_IDENTITY = "-";',
  'CODE_SIGN_STYLE = Manual;',
  'DEVELOPMENT_TEAM = "";',
  'PROVISIONING_PROFILE_SPECIFIER = "";',
].join('\n\t\t\t\t'));

// Keep the generated project tied to macOS. This is redundant with
// --macos-only, but harmless and useful if converter defaults change.
pbxproj = pbxproj.replaceAll('SDKROOT = iphoneos;', 'SDKROOT = macosx;');
pbxproj = pbxproj.replaceAll('TARGETED_DEVICE_FAMILY = "1,2";', 'TARGETED_DEVICE_FAMILY = 1;');
pbxproj = pbxproj.replaceAll(/MACOSX_DEPLOYMENT_TARGET = [^;]+;/g, 'MACOSX_DEPLOYMENT_TARGET = 12.0;');

writeFileSync(pbxprojPath, pbxproj);

mkdirSync(sharedSchemesDir, { recursive: true });
writeFileSync(schemePath, `<?xml version="1.0" encoding="UTF-8"?>
<Scheme
   LastUpgradeVersion = "2700"
   version = "1.7">
   <BuildAction
      parallelizeBuildables = "YES"
      buildImplicitDependencies = "YES"
      buildArchitectures = "Automatic">
      <BuildActionEntries>
         <BuildActionEntry
            buildForTesting = "YES"
            buildForRunning = "YES"
            buildForProfiling = "YES"
            buildForArchiving = "YES"
            buildForAnalyzing = "YES">
            <BuildableReference
               BuildableIdentifier = "primary"
               BlueprintIdentifier = "${appTargetId}"
               BuildableName = "RSI Companion Safari.app"
               BlueprintName = "RSI Companion Safari"
               ReferencedContainer = "container:RSI Companion Safari.xcodeproj">
            </BuildableReference>
         </BuildActionEntry>
      </BuildActionEntries>
   </BuildAction>
   <TestAction
      buildConfiguration = "Debug"
      selectedDebuggerIdentifier = ""
      selectedLauncherIdentifier = "Xcode.IDEFoundation.Launcher.PosixSpawn"
      shouldUseLaunchSchemeArgsEnv = "YES"
      shouldAutocreateTestPlan = "YES">
   </TestAction>
   <LaunchAction
      buildConfiguration = "Debug"
      selectedDebuggerIdentifier = ""
      selectedLauncherIdentifier = "Xcode.IDEFoundation.Launcher.PosixSpawn"
      launchStyle = "0"
      useCustomWorkingDirectory = "NO"
      ignoresPersistentStateOnLaunch = "NO"
      debugDocumentVersioning = "YES"
      debugServiceExtension = "internal"
      allowLocationSimulation = "YES">
      <BuildableProductRunnable
         runnableDebuggingMode = "0">
         <BuildableReference
            BuildableIdentifier = "primary"
            BlueprintIdentifier = "${appTargetId}"
            BuildableName = "RSI Companion Safari.app"
            BlueprintName = "RSI Companion Safari"
            ReferencedContainer = "container:RSI Companion Safari.xcodeproj">
         </BuildableReference>
      </BuildableProductRunnable>
   </LaunchAction>
   <ProfileAction
      buildConfiguration = "Release"
      shouldUseLaunchSchemeArgsEnv = "YES"
      savedToolIdentifier = ""
      useCustomWorkingDirectory = "NO"
      debugDocumentVersioning = "YES">
      <BuildableProductRunnable
         runnableDebuggingMode = "0">
         <BuildableReference
            BuildableIdentifier = "primary"
            BlueprintIdentifier = "${appTargetId}"
            BuildableName = "RSI Companion Safari.app"
            BlueprintName = "RSI Companion Safari"
            ReferencedContainer = "container:RSI Companion Safari.xcodeproj">
         </BuildableReference>
      </BuildableProductRunnable>
   </ProfileAction>
   <AnalyzeAction
      buildConfiguration = "Debug">
   </AnalyzeAction>
   <ArchiveAction
      buildConfiguration = "Release"
      revealArchiveInOrganizer = "YES">
   </ArchiveAction>
</Scheme>
`);
console.log(`Prepared Safari Xcode project for local macOS testing: ${projectDir}`);
