# Joy Game

A lightweight browser runner controlled by keyboard, touch, or an ESP8266 NodeMCU joystick.

## Features
- Automatic forward running on a clean open track.
- Joystick X-axis steers left and right.
- Joystick push switch (SW) makes the character jump.
- Keyboard and touchscreen controls are available.
- GitHub Pages demo and local ESP8266 Wi-Fi mode.

## Online demo
After GitHub Pages is enabled and the workflow completes, the site will be:
https://ixrs5.github.io/joy_game/

The online demo uses keyboard and touch controls. For the physical joystick, use the local NodeMCU-hosted version below.

## ESP8266 wiring

| Joystick module | NodeMCU ESP8266 |
|---|---|
| VCC | 3V3 |
| GND | GND |
| VRx | A0 |
| SW | D5 (GPIO14) |
| VRy | Not connected |

Use 3.3 V for the joystick. Check your specific NodeMCU board's A0 input range before connecting VRx. Do not apply 5 V to an ESP8266 GPIO.

## Run with NodeMCU
1. Install the ESP8266 board package in Arduino IDE.
2. Install the **WebSockets** library by Markus Sattler.
3. Open `firmware/JoyGameController.ino` and select your NodeMCU board and port.
4. Upload the sketch.
5. Upload the contents of the `web/` folder to the board's LittleFS filesystem, preserving the root filenames: `index.html`, `style.css`, and `game.js`.
6. Restart the board and connect your phone or computer to Wi-Fi:
   - SSID: `Joy-Game`
   - Password: `joygame123`
7. Open http://192.168.4.1

The ESP8266 sends joystick state to the browser over a local WebSocket connection. The game page is served directly by the board, avoiding browser mixed-content restrictions.

## Controls
- Keyboard: A/D or Left/Right arrows to steer; Space or Up to jump.
- Touch: use the on-screen left, right, and jump buttons.
- Joystick: move VRx left/right; press SW to jump.

## Notes
The game is a small Canvas-based 2D runner with a perspective-style open track, not a heavy 3D engine. The ESP8266 uses its single analog input for steering; the character runs forward automatically, so the joystick's Y axis is not required.
