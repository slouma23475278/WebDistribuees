# 🔍 DIAGNOSTIC & CORRECTION SÉCURITÉ GATEWAY Keycloak

## ✅ Statut Actuel
- Keycloak: http://localhost:8180 ✓
- Gateway: http://localhost:8560/actuator/health → 200 ✓
- RDV Service: http://localhost:8030/rendezvous → 200 ✓

## ❌ Problèmes
1. **permitAll** → APIs ouvertes
2. **Missing OAuth2 dep** → No JWT decoder
3. **Custom prop** → Ignorée
4. **Deprecated config** → Conflit

## 🔧 CORRECTIONS (Plan approuvé → Apply)

### 1. pom.xml (add OAuth2)
```
microservices/gateway/getway/pom.xml +ligne 50:
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
</dependency>
```
*Rôle*: Active `ReactiveJwtDecoder` pour valider Keycloak JWT.

### 2. SecurityConfig.java (secure APIs)
```
microservices/gateway/getway/src/main/java/com/example/getway/security/SecurityConfig.java ligne 25-34:
.authorizeExchange(exchanges -> exchanges
  .pathMatchers("/api/auth/**", "/").permitAll()
  .pathMatchers("/api/rendezvous/**").hasRole("doctor")
  .pathMatchers("/api/**").authenticated()
  .anyExchange().authenticated()
);
```
*Rôle*: 401 sans token, 403 sans rôle.

### 3. application.properties (clean)
```
microservices/gateway/getway/src/main/resources/application.properties ligne 71:
Supprimer: security.keycloak.enabled=true
Garder JWK URI
```
*Rôle*: Spring Boot standard props only.

### 4. Delete deprecated
```
rm microservices/gateway/getway/src/main/java/com/example/getway/GatewaySecurityConfig.java
```
*Rôle*: Single SecurityConfig.

## 📋 Étapes Exécution
```
1. cd medilink-RendezVous/microservices/gateway/getway
2. mvn clean package
3. cd ../..
4. docker-compose up -d --build gateway
5. Test:
   curl http://localhost:8560/api/rendezvous → 401
   curl -H "Authorization: Bearer [keycloak token]" → 200
```

**Plan confirmed → Ready to edit.**

