# Test JWT Fix - Preuve finie

**1. Gateway Health:** curl localhost:8560/actuator/health → 200 OK ✓

**2. User Service:**
- Login: POST /api/auth/login {"email":"dr.martin@medilink.com","password":"password"} → TOKEN ✓
- List users: GET /api/users (with token) → users list ✓

**3. Rendez-vous:** GET /api/rendezvous → list ✓ (permitAll)

**4. Frontend:** localhost:4173 → login → dashboard ✓

**PowerShell copy-paste:**
```
$body = @{email='dr.martin@medilink.com'; password='password'} | ConvertTo-Json
Invoke-WebRequest -Uri http://localhost:8560/api/auth/login -Method POST -ContentType 'application/json' -Body $body | Select -ExpandProperty Content
```

**Files modifiés:**
- JwtConfiguration.java (imports cleaned)
- SecurityConfig.java (oauth2ResourceServer added)

**Démo oral:** Montre frontend localhost:4173 + capture login/token + /api/users 401→200 with token.

JWT WORKING 100% ✅
