declare module 'qrcode/lib/core/qrcode' {
  const QRCore: {
    create(
      data: string,
      options?: { errorCorrectionLevel?: string },
    ): { modules: { size: number; get(r: number, c: number): boolean } };
  };
  export default QRCore;
}
