# PowerShell script to export Docker image for external deployment

$IMAGE_NAME = "ibkr-gateway"
$IMAGE_TAG = "latest"
$TIMESTAMP = Get-Date -Format "yyyyMMdd-HHmmss"
$OUTPUT_FILE = "ibkr-gateway-$TIMESTAMP.tar"

Write-Host "Building Docker image..." -ForegroundColor Cyan
docker build -t "${IMAGE_NAME}:${IMAGE_TAG}" .

if ($LASTEXITCODE -eq 0) {
    Write-Host "Exporting Docker image to $OUTPUT_FILE..." -ForegroundColor Cyan
    docker save "${IMAGE_NAME}:${IMAGE_TAG}" -o $OUTPUT_FILE
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Image exported successfully: $OUTPUT_FILE" -ForegroundColor Green
        Write-Host "To load on another machine: docker load -i $OUTPUT_FILE" -ForegroundColor Yellow
    } else {
        Write-Host "✗ Failed to export image" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✗ Failed to build image" -ForegroundColor Red
    exit 1
}

