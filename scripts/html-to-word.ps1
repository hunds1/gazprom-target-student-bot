# Converts every docs/*.html file into Word documents (.docx and .doc) via Word COM.
# ASCII-only script on purpose: avoids PowerShell misreading non-ASCII file names.
$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Split-Path -Parent $scriptDir
Set-Location $root

$docsDir = Join-Path $root 'docs'
$htmlFiles = Get-ChildItem -Path $docsDir -Filter '*.html'
if ($null -eq $htmlFiles -or $htmlFiles.Count -eq 0) {
    Write-Output 'NO_HTML_FOUND'
    exit 1
}

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
    foreach ($f in $htmlFiles) {
        $docx = [System.IO.Path]::ChangeExtension($f.FullName, '.docx')
        $doc  = [System.IO.Path]::ChangeExtension($f.FullName, '.doc')

        $document = $word.Documents.Open($f.FullName)
        # 16 = wdFormatDocumentDefault (.docx), 0 = wdFormatDocument (.doc)
        $document.SaveAs2($docx, 16)
        $document.SaveAs2($doc, 0)
        $document.Close($false)

        Write-Output ('SAVED ' + [System.IO.Path]::GetFileName($docx) + ' ; ' + [System.IO.Path]::GetFileName($doc))
    }
}
finally {
    $word.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
}
