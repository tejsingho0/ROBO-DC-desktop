
export {}

declare global {
  interface Window {
    api: {
      connectWifi: (
        address: string
      ) => Promise<{
        connected: boolean
        message: string
      }>

      sendWifiCommand: (
        command: string,
        address: string
      ) => Promise<{
        success: boolean
        message: string
      }>

      getStatus: (
        address: string
      ) => Promise<{
        success: boolean
        connected: boolean
        lastCommand: string
        message?: string
      }>

      openWifiSettings: () => Promise<{
        success: boolean
        message?: string
      }>
      disconnectWifi: () => Promise<{
  success: boolean
  message: string
}>
    }
  }
}
