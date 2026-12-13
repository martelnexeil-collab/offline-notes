# Paano gawing React Native (Expo) mobile app ang existing Laravel project

Step-by-step commands na ginamit ng grupo. Laravel ang **backend**, Expo React Native ang **mobile frontend**.

```
Expo Go / APK  --HTTP JSON + Bearer token-->  Laravel (routes/api.php + Sanctum)  -->  Database
```

## A. Ihanda ang Laravel backend

```bash
# 0. Siguraduhing gumagana ang Laravel project
composer install
copy .env.example .env          # (Mac/Linux: cp .env.example .env)
php artisan key:generate
php artisan migrate

# 1. I-install ang API + Sanctum
php artisan install:api         # Laravel 11/12  (gumagawa ng routes/api.php at Sanctum migration)
#   Laravel 10 lang:
#   composer require laravel/sanctum
#   php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

# 2. Idagdag sa app/Models/User.php
#    use Laravel\Sanctum\HasApiTokens;
#    class User extends Authenticatable { use HasApiTokens, HasFactory, Notifiable; ... }

# 3. Gumawa ng API files
php artisan make:controller Api/AuthController
php artisan make:model Note -m
php artisan make:resource NoteResource
php artisan make:controller Api/NoteController --api
php artisan make:seeder NoteSeeder
php artisan make:test NoteApiTest

# 4. I-define ang routes sa routes/api.php, tapos:
php artisan migrate
php artisan db:seed --class=NoteSeeder
php artisan route:list --path=api
php artisan test
```

## B. I-test ang API bago mag-mobile

```bash
php artisan serve --host=0.0.0.0 --port=8000
curl.exe http://127.0.0.1:8000/api/ping
curl.exe -X POST http://127.0.0.1:8000/api/login -H "Accept: application/json" -H "Content-Type: application/json" -d "{\"email\":\"demo@offlinenotes.test\",\"password\":\"password123\"}"
```

> `--host=0.0.0.0` ang nagpapahintulot na ma-access ng phone ang Laravel sa parehong Wi-Fi.
> Hanapin ang IP ng PC gamit ang `ipconfig` (IPv4 Address), hal. `192.168.1.10`.
> Kung hindi maka-connect, payagan ang port 8000 sa Windows Firewall.

## C. Gumawa ng React Native (Expo) app sa loob ng Laravel repo

```bash
# nasa root ng Laravel project
npx create-expo-app@latest mobile --template blank
cd mobile

npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context
npx expo install @react-native-async-storage/async-storage expo-secure-store @react-native-community/netinfo
npx expo install axios
```

Gumawa ng `mobile/.env`:

```
EXPO_PUBLIC_API_URL=http://192.168.1.10:8000/api
```

## D. I-run sa totoong phone

```bash
cd mobile
npx expo start -c
```

1. I-install ang **Expo Go** (Play Store / App Store).
2. Parehong Wi-Fi ang phone at PC.
3. I-scan ang QR code.

## E. APK build (para sa live demo kung gusto)

```bash
npm install -g eas-cli
eas login
eas build:configure
# sa eas.json, sa "preview" profile ilagay: "android": { "buildType": "apk" }
eas build -p android --profile preview
```

Ang APK ay nangangailangan ng API na naka-host online (hal. Render/Railway) o ng PC na naka-on sa parehong network.
