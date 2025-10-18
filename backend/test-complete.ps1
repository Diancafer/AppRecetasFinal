Write-Host "🧪 TEST COMPLETO DEL BACKEND" -ForegroundColor Cyan

# 1. Limpiar puerto
Write-Host "1. 🧹 Limpiando puerto 5000..." -ForegroundColor Yellow
try {
    $process = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
    if ($process) {
        Stop-Process -Id $process.OwningProcess -Force
        Write-Host "   ✅ Proceso eliminado" -ForegroundColor Green
        Start-Sleep -Seconds 3
    }
} catch {
    Write-Host "   ✅ Puerto limpio" -ForegroundColor Green
}

# 2. Iniciar backend en segundo plano
Write-Host "2. 🚀 Iniciando backend..." -ForegroundColor Yellow
$backendProcess = Start-Process -FilePath "node" -ArgumentList "server.js" -WorkingDirectory "C:\Users\Diana\AppRecetasFinal\backend" -PassThru
Start-Sleep -Seconds 5

# 3. Probar conexión
Write-Host "3. 🔗 Probando conexión..." -ForegroundColor Yellow
try {
    $testResponse = Invoke-RestMethod -Uri "http://localhost:5000/api" -Method Get -TimeoutSec 10
    Write-Host "   ✅ Backend respondiendo: $($testResponse.message)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Backend no responde: $($_.Exception.Message)" -ForegroundColor Red
    exit
}

# 4. Registrar usuario
Write-Host "4. 📝 Registrando usuario..." -ForegroundColor Yellow
$registerBody = @{
    name = "Test User"
    email = "test@example.com"
    password = "Password123!"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $registerBody -ContentType "application/json" -TimeoutSec 10
    Write-Host "   ✅ Usuario registrado: $($registerResponse.user.name)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Error en registro: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Detalles: $($_.ErrorDetails.Message)" -ForegroundColor Red
}

# 5. Login
Write-Host "5. 🔐 Probando login..." -ForegroundColor Yellow
$loginBody = @{
    email = "test@example.com"
    password = "Password123!"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json" -TimeoutSec 10
    Write-Host "   ✅ Login exitoso: $($loginResponse.user.name)" -ForegroundColor Green
    Write-Host "   🔑 Token: $($loginResponse.token.Substring(0, 30))..." -ForegroundColor Gray
} catch {
    Write-Host "   ❌ Error en login: $($_.Exception.Message)" -ForegroundColor Red
}

# 6. Limpiar
Write-Host "6. 🧹 Finalizando..." -ForegroundColor Yellow
Stop-Process -Id $backendProcess.Id -Force
Write-Host "🎉 Test completado" -ForegroundColor Green