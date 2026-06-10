import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import jsQR from "jsqr";
import api from "../lib/apiClient";

export default function QRScanner() {
  const regionRef = useRef(null);
  const scannerRef = useRef(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const elId = "reader";
    try {
      const html5Qrcode = new Html5Qrcode(elId);
      scannerRef.current = html5Qrcode;
      Html5Qrcode.getCameras()
        .then((cameras) => {
          if (cameras && cameras.length)
            html5Qrcode.start(
              cameras[0].id,
              { fps: 10, qrbox: 250 },
              onScanSuccess,
            );
          else setMessage("No se detectó cámara disponible");
        })
        .catch((err) => setMessage("No se pudo acceder a la cámara"));

      return () => {
        html5Qrcode.stop().catch(() => {});
      };
      return () => {
        try {
          const p = html5Qrcode.stop();
          if (p && typeof p.then === "function") p.catch(() => {});
        } catch (e) {
          /* ignore stop errors */
        }
      };
    } catch (err) {
      console.error("QR scanner init error", err);
      setMessage("Error inicializando escáner");
      return () => {};
    }
  }, []);

  async function onScanSuccess(decodedText) {
    // accept JSON payload {id}, URL like /guest/:id, or plain id
    let id = null;
    try {
      const p = JSON.parse(decodedText);
      if (p && p.id) id = p.id;
    } catch (_) {}
    if (!id) {
      const m = String(decodedText).match(/\/guest\/(.+)$/);
      if (m) id = decodeURIComponent(m[1]);
    }
    if (!id) {
      // if it's a short id or full uuid, use as-is
      id = String(decodedText).trim();
    }

    if (!id) {
      setMessage("QR inválido");
      return;
    }

    try {
      // stop scanner to avoid duplicate events
      try {
        if (scannerRef.current) scannerRef.current.stop().catch(() => {});
      } catch (_) {}
      try {
        if (
          scannerRef.current &&
          typeof scannerRef.current.stop === "function"
        ) {
          const p = scannerRef.current.stop();
          if (p && typeof p.then === "function") await p.catch(() => {});
        }
      } catch (_) {}

      const res = await api.checkin(id);
      setMessage(`Bienvenido ${res.guest.full_name}`);
    } catch (e) {
      setMessage(e.message || "Error en check-in");
    } finally {
      // restart scanner after short delay
      setTimeout(() => {
        Html5Qrcode.getCameras()
          .then((cameras) => {
            if (cameras && cameras.length && scannerRef.current)
              scannerRef.current
                .start(cameras[0].id, { fps: 10, qrbox: 250 }, onScanSuccess)
                .catch(() => {});
          })
          .catch(() => {});
      }, 1500);
    }
  }

  return (
    <div>
      <div id="reader" ref={regionRef} style={{ width: "100%" }} />
      <div className="mt-2 flex gap-3 items-center">
        <div className="text-sm text-gray-700">{message}</div>
        <label className="bg-gray-100 px-3 py-1 rounded cursor-pointer text-sm">
          Subir imagen QR
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            style={{ display: "none" }}
          />
        </label>
      </div>
    </div>
  );
}

async function decodeImageFile(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      try {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, canvas.width, canvas.height);
        if (code && code.data) resolve(code.data);
        else reject(new Error("No se detectó un QR en la imagen"));
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = (e) => reject(new Error("No se pudo leer la imagen"));
    const reader = new FileReader();
    reader.onload = () => {
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Error leyendo el archivo"));
    reader.readAsDataURL(file);
  });
}

async function handleFile(e) {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  try {
    const decoded = await decodeImageFile(f);
    // try parse JSON payload or treat as URL
    try {
      const payload = JSON.parse(decoded);
      if (payload.id) {
        await api.checkin(payload.id);
        alert("Check-in registrado para " + payload.id);
        return;
      }
    } catch (_) {}

    // if it's a URL like /guest/:id, extract id
    const m = decoded.match(/\/guest\/(.+)$/);
    if (m) {
      const id = decodeURIComponent(m[1]);
      await api.checkin(id);
      alert("Check-in registrado para " + id);
      return;
    }

    // otherwise assume it's raw id
    await api.checkin(decoded);
    alert("Check-in registrado");
  } catch (err) {
    alert(err.message || "No se pudo procesar la imagen");
  }
}
