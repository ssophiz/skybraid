param([string] $KotlinHome = $env:KOTLIN_HOME)
$ErrorActionPreference = 'Stop'
if (-not $KotlinHome) {
    $studio = Join-Path $PSScriptRoot '../skybraid-tools/ideaIC'
    $KotlinHome = Join-Path $studio 'plugins/Kotlin/kotlinc'
    $env:JAVA_HOME = Join-Path $studio 'jbr'
}
$compiler = Join-Path $KotlinHome 'bin/kotlinc-js.bat'
$stdlib = Join-Path $KotlinHome 'lib/kotlin-stdlib-js.klib'
$stage = Join-Path $PSScriptRoot 'build'
$js = Join-Path $PSScriptRoot 'js'
New-Item -ItemType Directory -Path $stage,$js -Force | Out-Null
Get-Content -LiteralPath (Join-Path $KotlinHome 'build.txt')
& $compiler (Join-Path $PSScriptRoot 'Flight.kt') (Join-Path $PSScriptRoot 'src/FlightPlan.kt') -Wextra -Werror -libraries $stdlib -Xir-produce-klib-file -ir-output-dir $stage -ir-output-name flight
if ($LASTEXITCODE) { throw "Could not compile the engine" }
$inputFile = Join-Path $stage 'flight.klib'
$argsFile = Join-Path $stage 'link.args'
[System.IO.File]::WriteAllText($argsFile, '-Xinclude="' + $inputFile.Replace('\','/') + '"', [System.Text.UTF8Encoding]::new($false))
& $compiler ("@" + $argsFile) -libraries $stdlib -Xir-produce-js -Xir-dce -module-kind plain -target es2015 -ir-output-dir $js -ir-output-name flight
if ($LASTEXITCODE) { throw "Could not link the game" }
Get-FileHash -Algorithm SHA256 (Join-Path $js 'flight.js')
$jvm = Join-Path $KotlinHome 'bin/kotlinc.bat'
$jar = Join-Path $stage 'replay.jar'
& $jvm -Wextra -Werror (Join-Path $PSScriptRoot 'src/FlightPlan.kt') (Join-Path $PSScriptRoot 'check/Replay.kt') -include-runtime -d $jar
if ($LASTEXITCODE) {throw 'K2 verification build failed'}
$trace = Join-Path $stage 'JVM-trace.csv'
& (Join-Path $env:JAVA_HOME 'bin/java.exe') -jar $jar | Set-Content -Encoding ascii -LiteralPath $trace
if ($LASTEXITCODE) {throw 'JVM simulation failed'}
& node (Join-Path $PSScriptRoot 'check/compare.cjs') $trace
if ($LASTEXITCODE) {throw 'JVM and JS disagree'}
