declare module 'qrcode' {
  export function toCanvas(canvas: HTMLCanvasElement, text: string, options?: any): Promise<void>
  const qr: {
    toCanvas: typeof toCanvas
  }
  export default qr
}
