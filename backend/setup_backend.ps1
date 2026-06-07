$ErrorActionPreference = "Stop"

$baseDir = "c:\Users\thawe\OneDrive\Desktop\Project"
$targetDir = "$baseDir\Integrated_System\backend\src\modules"

New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

$modules = @{
    "IMS" = "$baseDir\IMS secod\IMS\IMS\backend"
    "SM"  = "$baseDir\SM\SM"
    "UM"  = "$baseDir\UM\Pharmacy_Management_System\backend"
    "IM"  = "$baseDir\im\InventoryManagement\medipredict-pro\medipredict-pro\backend"
    "PM"  = "$baseDir\pm\Pharmacy_Management_System\backend"
}

$foldersToCopy = @("models", "controllers", "routes", "middleware", "config")

foreach ($mod in $modules.GetEnumerator()) {
    $modName = $mod.Name
    $modPath = $mod.Value
    
    $targetModDir = "$targetDir\$modName"
    New-Item -ItemType Directory -Force -Path $targetModDir | Out-Null
    
    foreach ($folder in $foldersToCopy) {
        $sourcePath = "$modPath\$folder"
        if (Test-Path $sourcePath) {
            Copy-Item -Path $sourcePath -Destination $targetModDir -Recurse -Force
            Write-Host "Copied $folder from $modName"
        }
    }
}
Write-Host "Backend modules copying finished."
