# robo-dc-desktop

An Electron application with React and TypeScript

## Recommended IDE Setup

- [VSCode](https://code.visualstudio.com/) + [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) + [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

## Project Setup

### Install

```bash
$ npm install
```

### Development

```bash
$ npm run dev
```

## Robot connection

The desktop app talks directly to the robot and does not require an internet
connection.

### Wi-Fi

Connect the computer and robot to the same Wi-Fi network. Enter the robot's
local IPv4 address in the app (default `192.168.4.1`; use the address assigned
by your router if the board joins your existing network), then select **Connect
Wi-Fi**. The Arduino or ESP32 firmware must run an HTTP server on port 80 and
provide:

- `GET /health` for the connection check
- `POST /command` with the command as plain-text request body
- `GET /status` for optional status information

The app creates 30 LED buttons by default. Their command values are `A`-`Z`,
then `a`-`d`. Each click sends exactly that one-letter value. You can edit a
button's name and command; command values are unique across buttons. The
Arduino or ESP32 firmware must map each letter to the LED action you want.

### Build

```bash
# For windows
$ npm run build:win

# For macOS
$ npm run build:mac

# For Linux
$ npm run build:linux
```
