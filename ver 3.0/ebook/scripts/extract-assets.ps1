# 〈게임 기획자, 보드게임을 출시하다〉 v9 6단계 원본 시각 리소스 추출·경량화 스크립트
# 실행: powershell.exe -NoProfile -ExecutionPolicy Bypass -File "ver 3.0\ebook\scripts\extract-assets.ps1"
# 원본 파일(d:\개인자료\..., scratch\Ver*.pptx)은 절대 수정하지 않고 읽기 전용으로만 참조한다.

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Runtime.WindowsRuntime

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]
$asTaskAction = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'
})[0]

function Await-Op($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    return $netTask.Result
}
function Await-Act($WinRtTask) {
    $netTask = $asTaskAction.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
}

[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.StorageFolder,Windows.Storage,ContentType=WindowsRuntime] | Out-Null
[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime] | Out-Null
[Windows.Data.Pdf.PdfPageRenderOptions,Windows.Data.Pdf,ContentType=WindowsRuntime] | Out-Null

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$EbookDir = Split-Path -Parent $ScriptDir
$OutDir = Join-Path $EbookDir "assets"
$TmpDir = "C:\Users\74242\.gemini\antigravity\brain\2cbc9157-e2ed-4f7b-af49-144a4a4afd4f\scratch\extracted_tmp"
$ScratchDir = "C:\Users\74242\.gemini\antigravity\brain\2cbc9157-e2ed-4f7b-af49-144a4a4afd4f\scratch"
$ResRoot = "d:\개인자료\보드게임\개인작\도그파이트\리소스"

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
New-Item -ItemType Directory -Force -Path $TmpDir | Out-Null

$JpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
function Save-Jpeg([System.Drawing.Bitmap]$bmp, [string]$destPath, [int]$maxW = 1100, [long]$quality = 85) {
    $targetBmp = $bmp
    $created = $false
    if ($bmp.Width -gt $maxW) {
        $newW = $maxW
        $newH = [int][Math]::Round($bmp.Height * ($maxW / [double]$bmp.Width))
        $resized = New-Object System.Drawing.Bitmap($newW, $newH)
        $g = [System.Drawing.Graphics]::FromImage($resized)
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $g.Clear([System.Drawing.Color]::White)
        $g.DrawImage($bmp, 0, 0, $newW, $newH)
        $g.Dispose()
        $targetBmp = $resized
        $created = $true
    }
    $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $quality)
    $targetBmp.Save($destPath, $JpegCodec, $encParams)
    if ($created) { $targetBmp.Dispose() }
}

function Crop-Rel([System.Drawing.Image]$img, [double]$x, [double]$y, [double]$w, [double]$h) {
    $rx = [int][Math]::Round($img.Width * $x)
    $ry = [int][Math]::Round($img.Height * $y)
    $rw = [int][Math]::Round($img.Width * $w)
    $rh = [int][Math]::Round($img.Height * $h)
    $dst = New-Object System.Drawing.Bitmap($rw, $rh)
    $g = [System.Drawing.Graphics]::FromImage($dst)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.Clear([System.Drawing.Color]::White)
    $g.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $rw, $rh)), (New-Object System.Drawing.Rectangle($rx, $ry, $rw, $rh)), [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    return $dst
}

function Combine-H([System.Drawing.Bitmap]$left, [System.Drawing.Bitmap]$right, [int]$targetH = 620, [int]$gap = 18) {
    $lw = [int][Math]::Round($left.Width * ($targetH / [double]$left.Height))
    $rw = [int][Math]::Round($right.Width * ($targetH / [double]$right.Height))
    $pad = 14
    $totalW = $pad * 2 + $lw + $gap + $rw
    $totalH = $pad * 2 + $targetH
    $dst = New-Object System.Drawing.Bitmap($totalW, $totalH)
    $g = [System.Drawing.Graphics]::FromImage($dst)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.Clear([System.Drawing.Color]::FromArgb(250, 249, 246))
    $g.DrawImage($left, $pad, $pad, $lw, $targetH)
    $g.DrawImage($right, $pad + $lw + $gap, $pad, $rw, $targetH)
    $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(38, 30, 35, 45), 1)
    $g.DrawRectangle($pen, $pad, $pad, $lw, $targetH)
    $g.DrawRectangle($pen, $pad + $lw + $gap, $pad, $rw, $targetH)
    $pen.Dispose()
    $g.Dispose()
    return $dst
}

function Render-PdfPage([string]$pdfPath, [uint32]$pageIdx, [string]$outPng, [uint32]$destW = 1400) {
    $file = Await-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($pdfPath)) ([Windows.Storage.StorageFile])
    $pdf = Await-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
    $page = $pdf.GetPage($pageIdx)
    $folder = Await-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync((Split-Path $outPng))) ([Windows.Storage.StorageFolder])
    $outFile = Await-Op ($folder.CreateFileAsync((Split-Path $outPng -Leaf), [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
    $stream = Await-Op ($outFile.OpenAsync([Windows.Storage.FileAccessMode]::ReadWrite)) ([Windows.Storage.Streams.IRandomAccessStream])
    $opts = New-Object Windows.Data.Pdf.PdfPageRenderOptions
    $opts.DestinationWidth = $destW
    Await-Act ($page.RenderToStreamAsync($stream, $opts))
    $stream.Dispose()
    $page.Dispose()
}

# 1. Export needed PPTX slides via PowerPoint COM (ReadOnly, WithWindow=$false)
Write-Host "[1/4] Exporting Ver 1.0, Ver 2.0, Ver 3.0 PPTX slides..."
$ppt = New-Object -ComObject PowerPoint.Application
try {
    $exports = @(
        @{ file = (Join-Path $ScratchDir "Ver1.0.pptx"); slides = @(1, 2, 11, 12); prefix = "v1" },
        @{ file = (Join-Path $ScratchDir "Ver2.0.pptx"); slides = @(12, 13, 15); prefix = "v2" },
        @{ file = (Join-Path $ScratchDir "Ver3.0.pptx"); slides = @(1, 2, 3, 4, 5, 6, 7, 8); prefix = "v3" }
    )
    foreach ($ex in $exports) {
        $pres = $ppt.Presentations.Open($ex.file, [Microsoft.Office.Core.MsoTriState]::msoTrue, [Microsoft.Office.Core.MsoTriState]::msoFalse, [Microsoft.Office.Core.MsoTriState]::msoFalse)
        foreach ($sn in $ex.slides) {
            $outPng = Join-Path $TmpDir "$($ex.prefix)_s$($sn).png"
            $pres.Slides.Item($sn).Export($outPng, "PNG", 1600, 1066)
        }
        $pres.Close()
    }
} finally {
    $ppt.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
}

# 2. Render 4 single PDF pages natively via WinRT Windows.Data.Pdf
Write-Host "[2/4] Rendering 4 single PDF pages (NFG & Retail)..."
Render-PdfPage (Join-Path $ResRoot "NFG판\【PN003】Game Board\PN003_GameBoard_BattleArea_Front_x1-ok.pdf") 0 (Join-Path $TmpDir "nfg_board.png") 1400
Render-PdfPage (Join-Path $ResRoot "NFG판\【PN008】+【PN009】Tokens#1#2\飞机大战-筹码-改拼(1).pdf") 0 (Join-Path $TmpDir "nfg_tokens.png") 1400
Render-PdfPage (Join-Path $ResRoot "코보게판\Dogfight_Playerboard_front.pdf") 0 (Join-Path $TmpDir "retail_pboard.png") 1000
Render-PdfPage (Join-Path $ResRoot "코보게판\Dogfight_card_front.pdf") 0 (Join-Path $TmpDir "retail_card.png") 600

# 3. Compose & save web JPEGs (Ver 1.0~3.0 + 자가출판 + NFG)
Write-Host "[3/4] Composing web-optimized assets..."

# 3.1 v1-cards-sample.jpg (S1 top-left flavor card + S2 top-left Spandau gun attack card)
$v1s1 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v1_s1.png"))
$v1s2 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v1_s2.png"))
$c1 = Crop-Rel $v1s1 0.04 0.01 0.42 0.48
$c2 = Crop-Rel $v1s2 0.04 0.01 0.42 0.48
$m1 = Combine-H $c1 $c2 560 18
Save-Jpeg $m1 (Join-Path $OutDir "v1-cards-sample.jpg") 1080 85
$v1s1.Dispose(); $v1s2.Dispose(); $c1.Dispose(); $c2.Dispose(); $m1.Dispose()

# 3.2 v1-sky-hex-memo.jpg (S11 sky hex map + S12 98% scale raw memo)
$v1s11 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v1_s11.png"))
$v1s12 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v1_s12.png"))
$c11 = Crop-Rel $v1s11 0.14 0.02 0.72 0.96
$c12 = Crop-Rel $v1s12 0.08 0.16 0.58 0.34
$m2 = Combine-H $c11 $c12 460 18
Save-Jpeg $m2 (Join-Path $OutDir "v1-sky-hex-memo.jpg") 1080 85
$v1s11.Dispose(); $v1s12.Dispose(); $c11.Dispose(); $c12.Dispose(); $m2.Dispose()

# 3.3 v2-icon-cards-board.jpg (S12 top Fokker board+ref + S13 top-left icon card)
$v2s12 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v2_s12.png"))
$v2s13 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v2_s13.png"))
$c21 = Crop-Rel $v2s12 0.02 0.02 0.90 0.47
$c22 = Crop-Rel $v2s13 0.09 0.01 0.37 0.48
$m3 = Combine-H $c21 $c22 460 16
Save-Jpeg $m3 (Join-Path $OutDir "v2-icon-cards-board.jpg") 1100 85
$v2s12.Dispose(); $v2s13.Dispose(); $c21.Dispose(); $c22.Dispose(); $m3.Dispose()

# 3.4 v3-festa-map-setup.jpg (Ver3 S1/S3 top + S2/S4 bottom: authentic 2023 Festa A4 4-split ASL + old map board)
$v3s1 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v3_s1.png"))
$v3s2 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v3_s2.png"))
$v3s3 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v3_s3.png"))
$v3s4 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v3_s4.png"))
$tileW = 540
$tileH = [int][Math]::Round($tileW * ($v3s1.Height / [double]$v3s1.Width))
$seam = 4
$pad = 12
$gridBmp = New-Object System.Drawing.Bitmap(($pad * 2 + $tileW * 2 + $seam), ($pad * 2 + $tileH * 2 + $seam))
$gg = [System.Drawing.Graphics]::FromImage($gridBmp)
$gg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gg.Clear([System.Drawing.Color]::FromArgb(248, 246, 241))
$gg.DrawImage($v3s1, $pad, $pad, $tileW, $tileH)
$gg.DrawImage($v3s3, $pad + $tileW + $seam, $pad, $tileW, $tileH)
$gg.DrawImage($v3s2, $pad, $pad + $tileH + $seam, $tileW, $tileH)
$gg.DrawImage($v3s4, $pad + $tileW + $seam, $pad + $tileH + $seam, $tileW, $tileH)
$gg.Dispose()
Save-Jpeg $gridBmp (Join-Path $OutDir "v3-festa-map-setup.jpg") 1100 85
$v3s1.Dispose(); $v3s2.Dispose(); $v3s3.Dispose(); $v3s4.Dispose(); $gridBmp.Dispose()
$v4back = [System.Drawing.Image]::FromFile((Join-Path $ResRoot "자가출판\PN001_LaBBox_0000_Back_x1.png"))

# 3.5 v3-festa-summary.jpg (Ver3 S6 4-plane topview & 4P markers + S7 summary sheet)
$v3s6 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v3_s6.png"))
$v3s7 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v3_s7.png"))
$c33 = Crop-Rel $v3s6 0.01 0.01 0.97 0.95
$c34 = Crop-Rel $v3s7 0.01 0.01 0.48 0.49
$m5 = Combine-H $c33 $c34 500 18
Save-Jpeg $m5 (Join-Path $OutDir "v3-festa-summary.jpg") 1100 85
$v3s6.Dispose(); $v3s7.Dispose(); $c33.Dispose(); $c34.Dispose(); $m5.Dispose()

# 3.6 v3-playerboard-4thbox.jpg (Ver3 S8 top-left Fokker board with confusing 4th box)
$v3s8 = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "v3_s8.png"))
$c35 = Crop-Rel $v3s8 0.01 0.01 0.49 0.49
Save-Jpeg $c35 (Join-Path $OutDir "v3-playerboard-4thbox.jpg") 900 86
$v3s8.Dispose(); $c35.Dispose()

# 3.7 v4-ppt-playerboard.jpg (자가출판 Fokker PPT playerboard)
$v4pb = [System.Drawing.Image]::FromFile((Join-Path $ResRoot "자가출판\PN005_PlayerBoards_FokkerDr1_Front_x1.png"))
Save-Jpeg $v4pb (Join-Path $OutDir "v4-ppt-playerboard.jpg") 1000 85
$v4pb.Dispose()

# 3.8 v4-ppt-board-card.jpg (자가출판 Verdun monotone board + 1st-person Fokker card)
$v4bd = [System.Drawing.Image]::FromFile((Join-Path $ResRoot "자가출판\PN003_GameBoard_BattleArea_Front_x1.png"))
$v4cd = [System.Drawing.Image]::FromFile((Join-Path $ResRoot "자가출판\PN004_PlayingCards_FokkerDr1_0001_Front_x8.png"))
$v4mf = [System.Drawing.Image]::FromFile((Join-Path $ResRoot "자가출판\PN004_PlayingCards_FokkerDr1_Manfred_0001_Front_x1.png"))
$m6a = Combine-H $v4cd $v4mf 560 14
$m6 = Combine-H $v4bd $m6a 520 18
Save-Jpeg $m6 (Join-Path $OutDir "v4-ppt-board-card.jpg") 1100 85
$v4bd.Dispose(); $v4cd.Dispose(); $v4mf.Dispose(); $m6a.Dispose(); $m6.Dispose()

# 3.9 v4-box-front.jpg (자가출판 Front box face tightly cropped)
$v4front = [System.Drawing.Image]::FromFile((Join-Path $ResRoot "자가출판\PN001_LaBBox_0001_Front_x1.png"))
$cf = Crop-Rel $v4front 0.215 0.165 0.545 0.675
Save-Jpeg $cf (Join-Path $OutDir "v4-box-front.jpg") 900 86
$v4front.Dispose(); $cf.Dispose()

# 3.10 v4-box-back-placeholder.jpg (자가출판 Back box face with red PLACEHOLDER IMG)
$cb = Crop-Rel $v4back 0.228 0.165 0.544 0.675
Save-Jpeg $cb (Join-Path $OutDir "v4-box-back-placeholder.jpg") 900 86
$v4back.Dispose(); $cb.Dispose()

# 3.11 nfg-board-dieline.jpg & nfg-tokens-combined.jpg
$nfgB = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "nfg_board.png"))
$nfgT = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "nfg_tokens.png"))
Save-Jpeg $nfgB (Join-Path $OutDir "nfg-board-dieline.jpg") 1100 85
Save-Jpeg $nfgT (Join-Path $OutDir "nfg-tokens-combined.jpg") 1050 85
$nfgB.Dispose(); $nfgT.Dispose()

# 4. Retail comparison thumbnails (low-res non-reproducible preview, toggleable via EBOOK_HIDE_RETAIL=1)
Write-Host "[4/4] Generating low-res retail comparison thumbnails..."
$rBox = [System.Drawing.Image]::FromFile((Join-Path $ResRoot "코보게판\KakaoTalk_20250113_151909014.png"))
$rSet = [System.Drawing.Image]::FromFile((Join-Path $ResRoot "코보게판\KakaoTalk_20250113_152021657.png"))
$rPb = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "retail_pboard.png"))
$rCd = [System.Drawing.Image]::FromFile((Join-Path $TmpDir "retail_card.png"))

Save-Jpeg $rBox (Join-Path $OutDir "retail-box-front.jpg") 760 80
Save-Jpeg $rSet (Join-Path $OutDir "retail-setup-minis.jpg") 920 82
$mRet = Combine-H $rPb $rCd 460 16
Save-Jpeg $mRet (Join-Path $OutDir "retail-fokker-board-card.jpg") 880 80
$rBox.Dispose(); $rSet.Dispose(); $rPb.Dispose(); $rCd.Dispose(); $mRet.Dispose()

Write-Host "`nDone! Generated assets:"
Get-ChildItem $OutDir | Sort-Object Name | ForEach-Object {
    "{0,-32} {1,6:N1} KB" -f $_.Name, ($_.Length / 1KB)
}
