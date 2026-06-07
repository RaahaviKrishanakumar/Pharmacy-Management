$ErrorActionPreference = "Stop"
$targetDir = "c:\Users\thawe\OneDrive\Desktop\Project\Integrated_System\backend\src\modules"

Get-ChildItem -Path $targetDir -Filter *.js -Recurse | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    
    # Replace mongoose.model('Name', schema) with mongoose.models.Name || mongoose.model('Name', schema)
    # Be careful not to replace it if it's already using mongoose.models.Name
    if ($content -match "mongoose\.model\(['`"]([^'`"]+)['`"]\s*,\s*([^)]*)\)") {
        $content = [System.Text.RegularExpressions.Regex]::Replace(
            $content,
            "mongoose\.model\(['`"]([^'`"]+)['`"]\s*,\s*(.*?)\)",
            "mongoose.models.`$1 || mongoose.model('$1', `$2)",
            [System.Text.RegularExpressions.RegexOptions]::Singleline
        )
        Set-Content -Path $_.FullName -Value $content
        Write-Host "Patched (model overwrite guard) $($_.Name)"
    }
}
Write-Host "Done patching models."
