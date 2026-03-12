@echo off
echo ========================================
echo MANUAL TESTING SCRIPT
echo Secure Notes Manager
echo ========================================
echo.

echo [1] Register User1
curl -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{\"username\":\"manual_user1\",\"password\":\"test123\"}"
echo.

echo [2] Login User1
curl -c cookies.txt -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"username\":\"manual_user1\",\"password\":\"test123\"}"
echo.

echo [3] Session Check
curl -b cookies.txt http://localhost:3000/auth/check
echo.

echo [4] Create First Note
curl -b cookies.txt -X POST http://localhost:3000/notes/create -H "Content-Type: application/json" -d "{\"title\":\"Shopping List\",\"content\":\"Milk, Eggs, Bread\"}"
echo.

echo [5] Create Second Note
curl -b cookies.txt -X POST http://localhost:3000/notes/create -H "Content-Type: application/json" -d "{\"title\":\"Meeting Notes\",\"content\":\"Discuss Q2 goals\"}"
echo.

echo [6] Get All Notes
curl -b cookies.txt http://localhost:3000/notes
echo.

echo [7] Register User2
curl -c cookies2.txt -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{\"username\":\"manual_user2\",\"password\":\"pass456\"}"
echo.

echo [8] Login User2
curl -c cookies2.txt -b cookies2.txt -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"username\":\"manual_user2\",\"password\":\"pass456\"}"
echo.

echo [9] User2 Creates Note
curl -b cookies2.txt -X POST http://localhost:3000/notes/create -H "Content-Type: application/json" -d "{\"title\":\"User2 Private\",\"content\":\"This is private to user2\"}"
echo.

echo [10] User2 Views Notes (only their own)
curl -b cookies2.txt http://localhost:3000/notes
echo.

echo [11] User1 Views Notes (should NOT see User2 notes)
curl -b cookies.txt http://localhost:3000/notes
echo.

echo [12] Unauthorized Access Test (no login)
curl http://localhost:3000/notes
echo.

echo [13] Wrong Password Test
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"username\":\"manual_user1\",\"password\":\"wrongpassword\"}"
echo.

echo [14] Duplicate Registration Test
curl -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{\"username\":\"manual_user1\",\"password\":\"newpass\"}"
echo.

echo ========================================
echo MANUAL TESTING COMPLETE
echo ========================================
pause
