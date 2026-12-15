# 📝 Offline Notes

**ITM 112 – Mobile Companion App** · React Native (Expo) + Laravel REST API (Sanctum)

Offline Notes is a note-taking app that keeps working **without internet**. Notes are saved on the phone first and
**automatically synchronize** with the Laravel database as soon as the connection is back.

```
┌──────────────────────┐   HTTP + JSON + Bearer token   ┌───────────────────────────┐
│ Expo React Native app│ ─────────────────────────────▶ │ Laravel  routes/api.php   │
│ (mobile/)            │ ◀───────────────────────────── │ Sanctum + MySQL/SQLite    │
│ AsyncStorage (offline)│                               └───────────────────────────┘
└──────────────────────┘
```

## ✅ Requirement checklist (ITM 112)

| Requirement | Where |
|---|---|
| Same ITM 112 group & roles | Team table below |
| Use the **existing** Laravel app (no separate backend) | `routes/api.php`, `app/Http/Controllers/Api/*` |
| Token auth (Sanctum) + persistent session | `AuthController`, `mobile/src/storage/tokenStorage.js` (SecureStore), `AuthContext.js` |
| Read & display lists + details | `NotesListScreen`, `NoteDetailScreen` |
| **CRUD** (create, update, delete, pin) | `NoteFormScreen`, `NoteDetailScreen`, `NoteController` |
| Loading indicators | Splash/boot spinner, list loader, button spinners, "Syncing…" banner |
| Pull-to-refresh | `RefreshControl` in `NotesListScreen` |
| Error & validation feedback from Laravel JSON | `utils/errors.js` → messages under each input / alerts |
| Stack + Tab navigation | `navigation/AppNavigator.js` |
| API documentation | [`docs/API.md`](docs/API.md) |
| Live demo on physical device | Expo Go / APK (see below) |

### ⭐ Extra features
- **Offline-first**: create / edit / delete / pin notes with no internet
- **Auto-sync** when the connection returns (NetInfo listener) + manual "Sync now" + pull-to-refresh
- **Idempotent sync**: each note has a `client_id` (UUID) so retries never create duplicates
- Offline/Pending banner and per-note "⏳ Pending" badge
- Instant local **search**, **pin**, **note colors**
- Secure token storage, auto-logout on expired token, per-user local cache
- Backend **PHPUnit tests**, seeder with demo account, request throttling on login

## 🚀 Setup – Laravel API

```bash
git clone https://github.com/martelnexeil-collab/offline-notes.git
cd offline-notes

composer install
copy .env.example .env            # Mac/Linux: cp .env.example .env
php artisan key:generate
php artisan install:api           # Laravel 11/12 (Sanctum). Laravel 10: composer require laravel/sanctum
php artisan migrate
php artisan db:seed --class=NoteSeeder     # demo@offlinenotes.test / password123
php artisan test                  # optional: run the API tests
php artisan serve --host=0.0.0.0 --port=8000
```

> `app/Models/User.php` must use `Laravel\Sanctum\HasApiTokens`.
> Full step-by-step (including how the Laravel project was converted to a mobile backend): [`docs/LARAVEL_TO_REACT_NATIVE.md`](docs/LARAVEL_TO_REACT_NATIVE.md)

## 📱 Setup – React Native (Expo) app

```bash
cd mobile
npm install
copy .env.example .env            # then edit the IP address
npx expo start -c
```

1. `ipconfig` → copy your PC's **IPv4 address**.
2. In `mobile/.env`: `EXPO_PUBLIC_API_URL=http://<YOUR-IP>:8000/api`
3. Install **Expo Go** on your phone (same Wi-Fi as the PC) and scan the QR code.
4. Login with `demo@offlinenotes.test` / `password123` or register a new account.

### How to create the Expo app from scratch (commands used)

```bash
npx create-expo-app@latest mobile --template blank
cd mobile
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context
npx expo install @react-native-async-storage/async-storage expo-secure-store @react-native-community/netinfo axios
```

### Build an APK (optional)

```bash
npm install -g eas-cli
eas login
eas build:configure                 # add "android": { "buildType": "apk" } to the "preview" profile in eas.json
eas build -p android --profile preview
```

## 🎬 Demo script (for the teacher)
1. Register / login → close the app → reopen: still logged in (persistent token).
2. Show the notes list loaded from Laravel; **pull down to refresh**.
3. Create, edit, pin, delete a note; try an empty title to show **Laravel validation errors**.
4. Turn on **Airplane mode** → add / edit notes → banner says *Offline mode*, notes show ⏳ Pending.
5. Turn Wi-Fi back on → banner shows *Syncing…* → changes appear in the Laravel database.

## 🗂 Project structure

```
offline-notes/
├─ app/Http/Controllers/Api/   AuthController, NoteController
├─ app/Http/Resources/         NoteResource
├─ app/Models/                 Note
├─ database/migrations|seeders notes table, NoteSeeder
├─ routes/api.php              REST routes
├─ tests/Feature/              AuthApiTest, NoteApiTest
├─ docs/                       API.md, LARAVEL_TO_REACT_NATIVE.md
└─ mobile/                     Expo React Native app
   ├─ App.js
   └─ src/
      ├─ api/          axios client, auth + notes endpoints
      ├─ context/      AuthContext, NotesContext (offline sync engine)
      ├─ offline/      AsyncStorage store + merge logic
      ├─ navigation/   Stack + Tab navigators
      ├─ screens/      Login, Register, NotesList, NoteDetail, NoteForm, Profile
      ├─ components/   Input, Button, NoteCard, EmptyState, SyncBanner
      └─ storage/ utils/ theme.js config.js
```

## 👥 Team – ITM 112

| Member | GitHub e-mail | Contribution |
|---|---|---|
| Jasfer Medillo | jazkie11@gmail.com | Laravel Sanctum authentication, API routes, CORS, auth tests, Laravel→React Native guide |
| Adrian Carl Castro | castroadriancarl12@gmail.com | Notes database (migration, model, seeder), Notes CRUD API, API resource, feature tests |
| Rhea Jean Valdez | rheajeanvaldez59@gmail.com | Expo project setup, API client (Axios), secure token storage, AuthContext, navigation |
| John Pritz Gomez | Johnpritz.gomez19@gmail.com | UI components, Login / Register / Notes list / Detail / Profile screens |
| Andrei Nexeil Martel | martenexeil@gmail.com | Offline storage & auto-sync engine, Notes API module, Note form, SyncBanner, documentation |

## 🛠 Troubleshooting

| Problem | Fix |
|---|---|
| "Cannot reach the server" | Phone and PC on the same Wi-Fi? Correct IP in `mobile/.env`? Laravel started with `--host=0.0.0.0`? Allow port 8000 in Windows Firewall. Restart Expo with `npx expo start -c` after editing `.env`. |
| `Call to undefined method createToken()` | Add `use HasApiTokens;` to `app/Models/User.php`. |
| 401 on every request | Missing `Accept: application/json` / `Authorization: Bearer` header. |
| Expo Go version mismatch | Run `npx expo install --fix` inside `mobile/`. |
