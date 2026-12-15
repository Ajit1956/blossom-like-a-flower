@echo off
setlocal enabledelayedexpansion

echo ========================================================
echo  Blossom Like A Flower - Local Standalone APK Compiler
echo ========================================================

set "JAVA_HOME=C:\Users\Ajit Reddy\jdk17\jdk-17.0.10+7"
set "ANDROID_HOME=C:\Android\sdk"
set "PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%PATH%"

set "SRC_DIR=C:\Users\Ajit Reddy\OneDrive\Documents\Blossom Like a Flower"

echo Checking Java version...
"%JAVA_HOME%\bin\java.exe" -version
if errorlevel 1 (
    echo ERROR: Java 17 not found at %JAVA_HOME%
    exit /b 1
)

echo Setting directory to %SRC_DIR%\android...
cd /d "%SRC_DIR%\android"

echo Running Gradle assembleRelease...
call gradlew.bat assembleRelease --no-daemon --project-cache-dir "C:\Users\Public\gradle_cache"
set BUILD_STATUS=%ERRORLEVEL%

if %BUILD_STATUS% equ 0 (
    echo ========================================================
    echo  BUILD SUCCESSFUL! Copying app-release.apk to root...
    echo ========================================================
    copy /y "%SRC_DIR%\android\app\build\outputs\apk\release\app-release.apk" "%SRC_DIR%\app-release.apk"
    copy /y "%SRC_DIR%\android\app\build\outputs\apk\release\app-release.apk" "%SRC_DIR%\blossom-v1.1.25.apk"
    copy /y "%SRC_DIR%\android\app\build\outputs\apk\release\app-release.apk" "%SRC_DIR%\blossom-v1.1.24.apk"
    copy /y "%SRC_DIR%\android\app\build\outputs\apk\release\app-release.apk" "%SRC_DIR%\dist\blossom-latest.apk"
    copy /y "%SRC_DIR%\android\app\build\outputs\apk\release\app-release.apk" "%SRC_DIR%\dist\blossom.apk"
    echo APK copied successfully to %SRC_DIR%\blossom-v1.1.25.apk
) else (
    echo ========================================================
    echo  BUILD FAILED with error code %BUILD_STATUS%
    echo ========================================================
)

exit /b %BUILD_STATUS%
