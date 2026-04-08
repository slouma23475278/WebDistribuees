@echo off
echo ========================================
echo MEDILINK COMPLETE TEST SUITE - Windows
echo ========================================
echo.

REM PARTIE 1: Eureka Server ^(8761^)
echo [1] Testing Eureka Server...
curl -s -w "%%{http_code}\n" http://localhost:8761/eureka/home > nul 2>&1 ^&^& echo OK ^|^| echo FAIL - Service non disponible
echo.

REM PARTIE 2: Config Server ^(8888^)
echo [2] Testing Config Server...
curl -s -w "%%{http_code}\n" http://localhost:8888/actuator/health > nul 2>&1 ^&^& echo OK ^|^| echo FAIL
echo.

REM PARTIE 3: API Gateway ^(8560^)
echo [3] Testing Gateway...
curl -s -w "%%{http_code}\n" http://localhost:8560/actuator/health > nul 2>&1 ^&^& echo OK ^|^| echo FAIL
echo.

REM Health checks rapides
echo [ALL] Quick Health Check:
for %%p in ^(8888 8761 8080 8050 8030 8560 8090 8180^) do ^
  ^(curl -s -w "%%p:%%{http_code}\n" http://localhost:%%p/actuator/health 2^>nul ^|^| echo %%p:DOWN^)
echo ========================================
echo Copiez ce script dans medilink-RendezVous/ et relancez apres docker-compose up -d
pause
