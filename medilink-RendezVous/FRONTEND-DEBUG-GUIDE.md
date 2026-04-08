# 🔧 FRONTEND "Failed to fetch" - COMPLETE DEBUGGING GUIDE

---

# 1️⃣ FULL ROOT CAUSE ANALYSIS

## All Possible Causes - Systematic Verification:

### ❌ Backend Container Not Running
**Check:**
```
bash
docker ps --filter "status=running"
```
**Fix:** Start containers: `docker-compose up -d`

### ❌ Gateway Not Routing Correctly
**Check:**
```
bash
# Test direct gateway access
curl http://localhost:8560/api/users/hello

# Test through gateway
curl http://localhost:8560/api/rendezvous/hello
```
**Fix:** Verify gateway routes in `application.properties`

### ❌ Wrong API URL in Frontend
**Current in AuthContext.jsx:**
```
javascript
const API = 'http://localhost:8560/api';
```
**Check:** Ensure Gateway is running on port 8560

### ❌ CORS Misconfiguration
**Current in Gateway:**
```
properties
spring.web.cors.allowed-origins=*
spring.web.cors.allowed-methods=*
spring.web.cors.allowed-headers=*
```
**Issue:** This looks correct but may not be applied to all routes

### ❌ HTTP/HTTPS Mismatch
**Check:** Frontend uses `http://localhost:8560` - should match backend

### ❌ Docker Network Issue
**Check:**
```
bash
docker network ls
docker network inspect medilink-Rendezvous-medilink-network
```
**Fix:** Ensure all containers on same network

### ❌ Microservice Not Registered in Eureka
**Check:** Visit http://localhost:8761
**Issue:** Eureka may be disabled (current setup uses static routes)

### ❌ Security Blocking Request (JWT/Keycloak)
**Current:** Demo mode - no JWT validation implemented
**Check:** Network tab for 401/403 errors

### ❌ Missing Authorization Header
**Check:** After login, token should be sent with requests
```
javascript
headers: {
  'Authorization': `Bearer ${token}`
}
```

### ❌ Wrong Exposed Ports
**Check docker-compose.yml:**
- Gateway: 8560 ✅
- Frontend: 4173 ✅
- User: 8080 ✅

### ❌ Config Server Misconfiguration
**Check:** Config server at http://localhost:8888
**Issue:** Currently optional (`optional:configserver:`)

---

# 2️⃣ STEP-BY-STEP DEBUG PLAN

## Terminal Commands:

### Step 1: Check Running Containers
```
bash
docker ps
```
**Expected Output:**
```
CONTAINER ID   IMAGE                    STATUS          PORTS
abc123        medilink-frontend        Up 2 minutes    0.0.0.0:4173->4173/tcp
def456        medilink-gateway         Up 2 minutes    0.0.0.0:8560->8560/tcp
ghi789        medilink-user            Up 2 minutes    0.0.0.0:8080->8080/tcp
...
```

### Step 2: Check Container Logs
```
bash
# Gateway logs
docker logs medilink-rendezvous-gateway-1

# Frontend logs
docker logs medilink-rendezvous-frontend-1

# User service logs
docker logs medilink-rendezvous-user-1
```

### Step 3: Test Gateway Routes
```
bash
# Test user service
curl -v http://localhost:8560/api/users/hello

# Test rendezvous service  
curl -v http://localhost:8560/api/rendezvous/hello

# Test auth endpoint
curl -X POST http://localhost:8560/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jean.dupont@example.com","password":"password"}'
```

### Step 4: Verify Eureka Dashboard
```
bash
# Visit in browser
http://localhost:8761

# Or via curl
curl http://localhost:8761/eureka/apps
```

### Step 5: Network Inspection
```
bash
# Check Docker networks
docker network inspect medilink-Rendezvous-medilink-network

# Test connectivity from frontend to gateway
docker exec medilink-rendezvous-frontend-1 curl http://gateway:8560/api/users/hello
```

---

# 3️⃣ CORS FIX

## Spring Cloud Gateway CORS Configuration

### Option A: Properties File (application.properties)
```
properties
# Global CORS configuration
spring.cloud.gateway.httpclient.response-timeout=30s
spring.web.cors.allowed-origins=http://localhost:4173,http://localhost:5173
spring.web.cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
spring.web.cors.allowed-headers=*
spring.web.cors.exposed-headers=Authorization,Content-Type
spring.web.cors.allow-credentials=true
spring.web.cors.max-age=3600
```

### Option B: Java Configuration (WebFluxConfig)
```
java
package com.example.getway;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {

    @Bean
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration corsConfig = new CorsConfiguration();
        corsConfig.setAllowedOrigins(java.util.List.of("*"));
        corsConfig.setAllowedMethods(java.util.List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        corsConfig.setAllowedHeaders(java.util.List.of("*"));
        corsConfig.setExposedHeaders(java.util.List.of("Authorization", "Content-Type"));
        corsConfig.setAllowCredentials(false);
        corsConfig.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfig);

        return new CorsWebFilter(source);
    }
}
```

---

# 4️⃣ DOCKER FIX

## Complete Clean & Rebuild Commands:

```
bash
# Navigate to project directory
cd medilink-RendezVous

# 1. Stop all containers
docker-compose down

# 2. Stop and remove volumes (fresh start)
docker-compose down -v

# 3. Remove unused Docker resources
docker system prune -a

# 4. Remove build cache
docker builder prune -a

# 5. Verify no containers running
docker ps -a

# 6. Build all services without cache
docker-compose build --no-cache

# 7. Start all services in detached mode
docker-compose up -d

# 8. Check status
docker-compose ps

# 9. View logs (follow mode)
docker-compose logs -f

# 10. Wait for startup (30 seconds)
sleep 30
```

## Individual Service Commands:
```
bash
# Rebuild specific service
docker-compose build --no-cache gateway
docker-compose up -d gateway

# View specific service logs
docker-compose logs -f gateway
docker-compose logs -f user
docker-compose logs -f frontend
```

## Quick Restart (without full rebuild):
```
bash
docker-compose restart
docker-compose restart gateway
docker-compose restart frontend
```

---

# 5️⃣ FRONTEND FIX

## How to Verify & Fix:

### Step 1: Verify API Base URL
Check `frontend/src/context/AuthContext.jsx`:
```
javascript
const API = 'http://localhost:8560/api';
```

**For Docker deployment, change to:**
```
javascript
// Use environment variable for flexibility
const API = import.meta.env.VITE_API_URL || 'http://localhost:8560/api';
```

### Step 2: Fix Fetch Request
Current code in AuthContext.jsx:
```
javascript
const response = await fetch(`${API}/auth/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ email, password }),
});
```

**Add error handling:**
```
javascript
try {
  const response = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  // ... handle success
} catch (error) {
  console.error('Fetch error:', error);
  // ... handle error
}
```

### Step 3: Add Authorization Header
For authenticated requests:
```
javascript
const token = localStorage.getItem('medilink_token');

const response = await fetch(`${API}/rendezvous`, {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
});
```

### Step 4: Detect Network Tab Errors
**In Browser DevTools (F12):**

1. **Network Tab:**
   - Look for red/failed requests
   - Check Status column for error codes
   - Click request to see details

2. **Console Tab:**
   - Check for CORS errors
   - Look for fetch exceptions

3. **Common Errors:**
   - `Failed to fetch` = Network error or CORS
   - `401 Unauthorized` = Not logged in
   - `403 Forbidden` = No permission
   - `404 Not Found` = Wrong endpoint
   - `503 Service Unavailable` = Backend down

---

# 6️⃣ FINAL VERIFICATION CHECKLIST

## Pre-Validation Checklist:

### Infrastructure:
- [ ] PostgreSQL running: `docker ps | grep postgres`
- [ ] Keycloak running: `docker ps | grep keycloak`
- [ ] Eureka running: `curl http://localhost:8761`

### Gateway:
- [ ] Gateway responding: `curl http://localhost:8560/actuator/health`
- [ ] Gateway routes work:
  
```
bash
  curl http://localhost:8560/api/users/hello
  curl http://localhost:8560/api/rendezvous/hello
  curl http://localhost:8560/api/paiements/hello
  
```

### Microservices:
- [ ] User service: `curl http://localhost:8080/users/hello`
- [ ] Rendez-vous service: `curl http://localhost:8030/rendezvous/hello`
- [ ] Paiement service: `curl http://localhost:8070/paiements/hello`

### Frontend:
- [ ] Frontend accessible: http://localhost:4173
- [ ] Login page loads
- [ ] No CORS errors in console

### End-to-End Test:
```bash
# 1. Test login
curl -X POST http://localhost:8560/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jean.dupont@example.com","password":"password"}'

# 2. Extract token from response
# TOKEN="jwt_token_xxxxx"

# 3. Test authenticated endpoint
curl http://localhost:8560/api/rendezvous \
  -H "Authorization: Bearer $TOKEN"

# 4. Test Feign communication
curl http://localhost:8560/api/users/1/paiements \
  -H "Authorization: Bearer $TOKEN"
```

---

## Quick Test Script (smoke-test.sh):
```
bash
#!/bin/bash

echo "=== Medilink Smoke Test ==="

echo -e "\n1. Testing Gateway..."
curl -s http://localhost:8560/api/users/hello || echo "❌ Gateway failed"

echo -e "\n2. Testing User Service..."
curl -s http://localhost:8080/users/hello || echo "❌ User service failed"

echo -e "\n3. Testing Auth..."
curl -s -X POST http://localhost:8560/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jean.dupont@example.com","password":"password"}' || echo "❌ Auth failed"

echo -e "\n=== Smoke Test Complete ==="
```

---

# 🎯 MOST LIKELY FIX (Based on Your Setup):

Given that you have:
1. Gateway on port 8560 ✅
2. Frontend on port 4173 ✅
3. Demo mode (no real security) ✅

**The most likely issue is:**

1. **Gateway not rebuilt** after code changes
2. **Services not restarted** after configuration changes

**Execute:**
```
bash
cd medilink-RendezVous
docker-compose down
docker-compose build --no-cache
docker-compose up -d
sleep 30
docker-compose logs -f gateway
```

Then test:
```
bash
curl -X POST http://localhost:8560/api/auth/login \
  -H "Content-Type: application/json" \
