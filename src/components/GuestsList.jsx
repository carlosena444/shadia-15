import React, { useEffect, useState } from "react";
import api from "../lib/apiClient";
import QRCode from "qrcode";
import JSZip from "jszip";
import { jsPDF } from "jspdf";

export default function GuestsList() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrCache, setQrCache] = useState({});
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchGuests();
  }, []);

  async function fetchGuests() {
    setLoading(true);
    let data = null;
    try {
      data = await api.getGuests();
      setGuests(data || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
    // pre-generate QRs
    data?.forEach(async (g) => {
      if (!g.qr_code) return;
      if (qrCache[g.id]) return;
      try {
        const dataUrl = await QRCode.toDataURL(g.qr_code);
        setQrCache((prev) => ({ ...prev, [g.id]: dataUrl }));
      } catch (e) {
        console.error("QR gen error", e);
      }
    });
  }

  async function exportAll() {
    if (!guests || guests.length === 0) return;
    setExporting(true);
    try {
      const zip = new JSZip();
      for (const g of guests) {
        if (!g.qr_code) continue;
        let dataUrl = qrCache[g.id];
        if (!dataUrl) {
          try {
            dataUrl = await QRCode.toDataURL(g.qr_code);
            setQrCache((prev) => ({ ...prev, [g.id]: dataUrl }));
          } catch (e) {
            console.error("QR generation failed for", g.id);
            continue;
          }
        }

        // convert dataURL to arrayBuffer
        try {
          const res = await fetch(dataUrl);
          const ab = await res.arrayBuffer();
          const safeName = (g.full_name || g.id).replace(
            /[^a-z0-9\-_. ]/gi,
            "_",
          );
          zip.file(`${safeName}.png`, ab);
        } catch (e) {
          console.error("Failed to add to zip", e);
        }
      }

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "invitados_qr.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  function handleDownload(id, filename) {
    const dataUrl = qrCache[id];
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename || `${id}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function handleDownloadPdf(g) {
    let dataUrl = qrCache[g.id];
    if (!dataUrl) {
      try {
        dataUrl = await QRCode.toDataURL(g.qr_code);
        setQrCache((prev) => ({ ...prev, [g.id]: dataUrl }));
      } catch (e) {
        console.error(e);
        return;
      }
    }
    const doc = new jsPDF({ unit: "pt", format: "A6" });
    const margin = 20;
    const pageW = doc.internal.pageSize.getWidth();
    doc.setFontSize(14);
    doc.text(`Invitado: ${g.full_name}`, margin, 40);
    doc.text(`Mesa: ${g.table_number}`, margin, 60);
    // add QR image
    const imgProps = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.width, h: img.height });
      img.src = dataUrl;
    });
    const imgSize = 140;
    doc.addImage(dataUrl, "PNG", (pageW - imgSize) / 2, 80, imgSize, imgSize);
    const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(g.full_name || g.id).replace(/[^a-z0-9\-_. ]/gi, "_")}_ticket.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handlePrint(id, guestName) {
    const dataUrl = qrCache[id];
    if (!dataUrl) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(
      `<html><head><title>QR - ${guestName}</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="display:flex;align-items:center;justify-content:center;height:100vh;margin:0;"><div style="text-align:center;"><img src='${dataUrl}' style='max-width:80vw;max-height:80vh' /><div style='font-family:Arial;margin-top:12px'>${guestName}</div></div></body></html>`,
    );
    w.document.close();
    setTimeout(() => {
      w.print(); /* optionally close after print */
    }, 500);
  }

  return (
    <div>
      <h5 className="font-semibold mb-2">QR — Descargar / Imprimir</h5>
      <div className="flex items-center justify-between mb-3">
        <div />
        <div className="flex gap-2">
          <button
            onClick={exportAll}
            disabled={exporting || guests.length === 0}
            className="text-xs px-3 py-1 bg-indigo-600 text-white rounded"
          >
            {exporting ? "Exportando..." : "Exportar todos (ZIP)"}
          </button>
        </div>
      </div>
      <div className="max-h-64 overflow-auto">
        {loading && <div className="text-sm text-gray-500">Cargando...</div>}
        {!loading && guests.length === 0 && (
          <div className="text-xs text-gray-400">No hay invitados aún</div>
        )}
        <ul className="space-y-2">
          {guests.map((g) => (
            <li
              key={g.id}
              className="flex items-center justify-between bg-gray-50 p-2 rounded"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white rounded flex items-center justify-center border">
                  {qrCache[g.id] ? (
                    <img src={qrCache[g.id]} alt="qr" className="w-10 h-10" />
                  ) : (
                    <div className="text-xs text-gray-400">QR</div>
                  )}
                </div>
                <div className="text-sm">
                  <div
                    className="font-medium truncate"
                    style={{ maxWidth: 160 }}
                  >
                    {g.full_name}
                  </div>
                  <div className="text-xs text-gray-500">
                    Mesa {g.table_number}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleDownload(g.id, `${g.full_name || g.id}.png`)
                  }
                  className="text-xs px-2 py-1 bg-indigo-600 text-white rounded"
                >
                  Descargar
                </button>
                <button
                  onClick={() => handlePrint(g.id, g.full_name)}
                  className="text-xs px-2 py-1 bg-gray-200 rounded"
                >
                  Imprimir
                </button>
                <button
                  onClick={() => handleDownloadPdf(g)}
                  className="text-xs px-2 py-1 bg-green-600 text-white rounded"
                >
                  Descargar ticket (PDF)
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
