# Script completo para probar el backend
Write-Host "🧪 Probando backend completo..." -ForegroundColor Cyan

try {
    # 1. Registrar usuario
    Write-Host "`n1. 📝 Registrando usuario..." -ForegroundColor Yellow
    $registerBody = @{
        name = "Test User PowerShell"
        email = "powershell@example.com"
        password = "Password123!"
    } | ConvertTo-Json

    $registerResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $registerBody -ContentType "application/json"
    Write-Host "   ✅ Usuario registrado: $($registerResponse.user.name)" -ForegroundColor Green

    # 2. Login
    Write-Host "`n2. 🔐 Iniciando sesión..." -ForegroundColor Yellow
    $loginBody = @{
        email = "powershell@example.com"
        password = "Password123!"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.token
    Write-Host "   ✅ Login exitoso. Token: $($token.Substring(0, 30))..." -ForegroundColor Green

    # 3. Crear receta
    Write-Host "`n3. 🍳 Creando receta..." -ForegroundColor Yellow
    $recipeBody = @{
        title = "Receta desde PowerShell"
        description = "Esta receta fue creada desde PowerShell"
        ingredients = @("Tomate", "Cebolla", "Ajo", "Aceite de oliva")
        steps = @("Picar los vegetales", "Saltear en aceite", "Servir caliente")
        cooking_time = 20
    } | ConvertTo-Json

    $recipeResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/recipes" -Method Post -Body $recipeBody -ContentType "application/json" -Headers @{"Authorization" = "Bearer $token"}
    Write-Host "   ✅ Receta creada: $($recipeResponse.recipe.title)" -ForegroundColor Green
    Write-Host "   ID: $($recipeResponse.recipe.id)" -ForegroundColor Gray

    # 4. Crear grupo
    Write-Host "`n4. 📁 Creando grupo..." -ForegroundColor Yellow
    $groupBody = @{
        name = "Recetas Rápidas"
        description = "Recetas que se preparan en menos de 30 minutos"
    } | ConvertTo-Json

    $groupResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/groups" -Method Post -Body $groupBody -ContentType "application/json" -Headers @{"Authorization" = "Bearer $token"}
    Write-Host "   ✅ Grupo creado: $($groupResponse.group.name)" -ForegroundColor Green

    # 5. Listar recetas
    Write-Host "`n5. 📋 Listando recetas..." -ForegroundColor Yellow
    $recipesResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/recipes/my-recipes" -Method Get -Headers @{"Authorization" = "Bearer $token"}
    Write-Host "   ✅ Recetas encontradas: $($recipesResponse.Length)" -ForegroundColor Green
    foreach ($recipe in $recipesResponse) {
        Write-Host "      - $($recipe.title) ($($recipe.cooking_time) min)" -ForegroundColor Gray
    }

    # 6. Listar grupos
    Write-Host "`n6. 📂 Listando grupos..." -ForegroundColor Yellow
    $groupsResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/groups" -Method Get -Headers @{"Authorization" = "Bearer $token"}
    Write-Host "   ✅ Grupos encontrados: $($groupsResponse.Length)" -ForegroundColor Green
    foreach ($group in $groupsResponse) {
        Write-Host "      - $($group.name): $($group.description)" -ForegroundColor Gray
    }

    Write-Host "`n🎉 ¡Todas las pruebas pasaron! El backend funciona correctamente." -ForegroundColor Green

} catch {
    Write-Host "`n❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "   Detalles: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
}