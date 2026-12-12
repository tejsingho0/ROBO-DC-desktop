
import { app, BrowserWindow, ipcMain, shell } from 'electron'
import path from 'node:path'
import net from 'node:net'

const DEFAULT_ROBOT_ADDRESS = '192.168.4.1'
const ROBOT_PORT = 8080

let activeRobotSocket: net.Socket | null = null

function validateAddress(address: string): string {
  const ip = address?.trim() || DEFAULT_ROBOT_ADDRESS

  const ipv4 =
    /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/

  if (!ipv4.test(ip)) {
    throw new Error('Invalid robot IP address')
  }

  return ip
}

// Establish a TCP connection to ESP8266.
function createRobotConnection(
  address: string,
  timeout = 3000
): Promise<net.Socket> {
  return new Promise((resolve, reject) => {
    let settled = false
    const ip = validateAddress(address)
    const socket = new net.Socket()

    const timer = setTimeout(() => {
      socket.destroy()
      if (!settled) {
        settled = true
        reject(new Error('Robot connection timed out'))
      }
    }, timeout)

    socket.connect(ROBOT_PORT, ip, () => {
      if (settled) return

      settled = true
      clearTimeout(timer)
      resolve(socket)
    })

    socket.once('error', (error) => {
      clearTimeout(timer)

      if (!settled) {
        settled = true
        reject(error)
      }
    })
  })
}

// Check whether ESP8266 TCP server is reachable.
ipcMain.handle(
  'robot:connect',
  async (_event, address: string = DEFAULT_ROBOT_ADDRESS) => {
    try {
      activeRobotSocket?.destroy()
      activeRobotSocket = null

      const socket = await createRobotConnection(address)

      activeRobotSocket = socket

      socket.on('close', () => {
        if (activeRobotSocket === socket) {
          activeRobotSocket = null
        }
      })

      socket.on('error', () => {
        if (activeRobotSocket === socket) {
          activeRobotSocket = null
        }
      })

      return {
        connected: true,
        message: 'ROBO-DC connected successfully'
      }
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error
          ? error.message
          : 'Unable to connect to robot'
      }
    }
  }
)

// Send one command character to Arduino through ESP8266.
ipcMain.handle(
  'robot:send-command',
  async (_event, command: string) => {
    try {
      if (typeof command !== 'string' || !/^[A-Za-z]$/.test(command)) {
        throw new Error('Command must be exactly one letter')
      }

      if (!activeRobotSocket || activeRobotSocket.destroyed) {
        throw new Error('Robot is disconnected')
      }

      await new Promise<void>((resolve, reject) => {
        activeRobotSocket!.write(command, (error) => {
          if (error) reject(error)
          else resolve()
        })
      })

      return {
        success: true,
        message: `Command ${command} sent successfully`
      }
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error
          ? error.message
          : 'Unable to send command'
      }
    }
  }
)

// TCP firmware does not currently expose a status API.
// This checks connectivity only.
ipcMain.handle(
  'robot:get-status',
  async (_event, address: string = DEFAULT_ROBOT_ADDRESS) => {
    try {
      const socket = await createRobotConnection(address)
      socket.destroy()

      return {
        success: true,
        connected: true,
        lastCommand: '',
        message: 'Robot is online'
      }
    } catch (error) {
      return {
        success: false,
        connected: false,
        lastCommand: '',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to get robot status'
      }
    }
  }
)

ipcMain.handle('robot:disconnect', async () => {
  if (activeRobotSocket) {
    activeRobotSocket.destroy()
    activeRobotSocket = null
  }

  return {
    success: true,
    message: 'Robot disconnected successfully'
  }
})

// Open operating system Wi-Fi settings.
ipcMain.handle('system:open-wifi-settings', async () => {
  const platform = process.platform

  try {
    if (platform === 'darwin') {
      await shell.openExternal(
        'x-apple.systempreferences:com.apple.wifi-settings-extension'
      )
    } else if (platform === 'win32') {
      await shell.openExternal('ms-settings:network-wifi')
    } else {
      await shell.openExternal('settings://network')
    }

    return { success: true }
  } catch {
    return {
      success: false,
      message: 'Please open Wi-Fi settings manually'
    }
  }
})

// Create application window.
function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    void mainWindow.loadFile(
      path.join(__dirname, '../renderer/index.html')
    )
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
