# UPI Mesh Mobile

React Native frontend for the offline UPI mesh demo. This app creates encrypted fake-payment packets on-device, stores them locally, and uploads them to the Spring Boot backend when acting as a bridge node.

## Stack

- React Native + TypeScript
- Expo dev build
- react-native-mmkv for local packet storage
- react-native-ble-plx for Bluetooth transport work
- node-forge + expo-crypto for Java-compatible packet encryption
- axios for backend API calls
- react-native-qrcode-svg for packet export/debugging

## Run

Install dependencies:

```powershell
npm install
```

Start the backend from the repo root:

```powershell
$env:JAVA_HOME='C:\Program Files\Java\jdk-23'
$env:Path="$env:JAVA_HOME\bin;$env:Path"
mvn "-Dmaven.repo.local=D:\Java Projects\UPI_Without_Internet-main\.m2\repository" spring-boot:run
```

Start Android:

```powershell
npm run android
```

The default API URL is:

```text
http://10.0.2.2:8080/api
```

Use your laptop LAN IP instead when testing on a physical phone, for example:

```text
http://192.168.1.12:8080/api
```

## Demo Flow

1. Open `Home` and choose a demo user.
2. Open `Send`, choose receiver, amount, and PIN.
3. Tap `Create Offline Packet`.
4. Open `Packets` to see the local encrypted packet queue.
5. Open `Bridge` and tap `Upload Pending Packets` when the backend is reachable.
6. Return to `Home` and refresh balances.

## Bluetooth Note

The BLE module is scaffolded as a transport adapter. `react-native-ble-plx` supports scanning and connecting as a BLE central. Full phone-to-phone packet exchange also needs a peripheral/GATT-server side on at least one Android device, which usually means adding a small native Android module or using a transport fallback such as QR export while the BLE peripheral module is built.
