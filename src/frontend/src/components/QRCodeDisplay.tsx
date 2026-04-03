import { useEffect, useRef, useState } from "react";

interface QRCodeDisplayProps {
  data: string;
  size?: number;
  className?: string;
}

export default function QRCodeDisplay({
  data,
  size = 180,
  className = "",
}: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const generateQR = async () => {
      // Load qrcode.js dynamically from CDN
      if (!(window as any).QRCode) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src =
            "https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js";
          script.onload = () => resolve();
          script.onerror = () =>
            reject(new Error("Failed to load QRCode library"));
          document.head.appendChild(script);
        });
      }
      if (canvasRef.current && (window as any).QRCode) {
        (window as any).QRCode.toCanvas(
          canvasRef.current,
          data,
          {
            width: size,
            margin: 2,
            color: { dark: "#0E1B2A", light: "#FFFFFF" },
          },
          (err: Error | null) => {
            if (!err) setLoaded(true);
          },
        );
      }
    };

    generateQR();
  }, [data, size]);

  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      {!loaded && (
        <div
          style={{ width: size, height: size }}
          className="bg-muted animate-pulse rounded"
        />
      )}
      <canvas
        ref={canvasRef}
        style={{ display: loaded ? "block" : "none" }}
        className="rounded"
      />
    </div>
  );
}
