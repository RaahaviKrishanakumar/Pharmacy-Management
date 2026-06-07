$ErrorActionPreference = "Stop"

$baseDir = "c:\Users\thawe\OneDrive\Desktop\Project"
$targetDir = "$baseDir\Integrated_System\frontend\src\modules"

New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

$modules = @{
    "IMS" = "$baseDir\IMS secod\IMS\IMS\frontend"
    "SM"  = "$baseDir\SM\SM\frontend"
    "UM"  = "$baseDir\UM\Pharmacy_Management_System\frontend"
    "IM"  = "$baseDir\im\InventoryManagement\medipredict-pro\medipredict-pro"
    "PM"  = "$baseDir\pm\Pharmacy_Management_System\frontend"
}

foreach ($mod in $modules.GetEnumerator()) {
    $modName = $mod.Name
    $modPath = $mod.Value
    
    $targetModDir = "$targetDir\$modName"
    New-Item -ItemType Directory -Force -Path $targetModDir | Out-Null
    
    # Check if there is a src or if it's placed directly
    if (Test-Path "$modPath\src") {
        Copy-Item -Path "$modPath\src\*" -Destination $targetModDir -Recurse -Force
        Write-Host "Copied $modName frontend src"
    } else {
        # IM is inside medipredict-pro root
        if (Test-Path "$modPath\src") {
             Copy-Item -Path "$modPath\src\*" -Destination $targetModDir -Recurse -Force
        }
    }
}
Write-Host "Frontend modules copying finished."
