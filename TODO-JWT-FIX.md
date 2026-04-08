# JWT Configuration Fix Plan - medilink-RendezVous Gateway

## Steps:
- [ ] 1. Verify/update pom.xml with spring-boot-starter-oauth2-resource-server
- [x] 2. Update JwtConfiguration.java (clean imports) ✓
- [x] 3. Update SecurityConfig.java (add oauth2ResourceServer.jwt.decoder) ✓
- [x] 4. Verify application.properties (jwk-set-uri exists) ✓
- [ ] 5. mvn clean compile & test
- [ ] 6. docker-compose up & test endpoints with JWT
- [ ] 7. Migrate user service to Keycloak tokens (future)

Current: Starting step 1-2
