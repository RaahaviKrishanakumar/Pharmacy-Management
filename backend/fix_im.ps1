$ErrorActionPreference = "Stop"
$imDir = "c:\Users\thawe\OneDrive\Desktop\Project\Integrated_System\backend\src\modules\IM"

Get-ChildItem -Path $imDir -Filter *.js -Recurse | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    
    # 1. import A from 'B'; -> const A = require('B');
    $content = [System.Text.RegularExpressions.Regex]::Replace($content, "import\s+([a-zA-Z0-9_{}\s,]+)\s+from\s+(['`"][^'`"]+['`"]);?", "const `$1 = require(`$2);")
    
    # 2. export default A; -> module.exports = A;
    $content = [System.Text.RegularExpressions.Regex]::Replace($content, "export\s+default\s+([a-zA-Z0-9_]+);?", "module.exports = `$1;")
    
    # 3. export const A = -> exports.A = 
    $content = [System.Text.RegularExpressions.Regex]::Replace($content, "export\s+const\s+([a-zA-Z0-9_]+)\s*=", "exports.`$1 =")
    
    Set-Content -Path $_.FullName -Value $content
    Write-Host "Converted IM module: $($_.Name)"
}
Write-Host "Done converting IM."
