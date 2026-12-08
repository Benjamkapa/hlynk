import { Printer, Share2, Download } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import { providersApi } from "../../lib/api/providers";

export interface ThermalReceiptProps {
  sale: any;
  autoPrint?: boolean;
  businessName?: string;
  logoUrl?: string;
}

const getStatusLabel = (status: any) => {
  const value = Number(status);
  if (value === 0) return "Paid";
  if (value === 1) return "Pay on delivery";
  if (value === 2) return "Awaiting STK PIN";
  if (value === 3) return "Cancelled";
  if (value === 4) return "Payment failed";
  return "Paid";
};

const formatMoney = (value: number, currency = "KES") =>
  `${currency} ${Number(value || 0).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const thermalReceiptStyles = `
  @media print {
    @page { size: 80mm auto; margin: 5mm; }
    body * { visibility: hidden !important; }
    #thermal-receipt, #thermal-receipt * { visibility: visible !important; }
    #thermal-receipt {
      position: absolute !important;
      left: 0 !important;
      top: 0 !important;
      width: 70mm !important;
      max-width: 70mm !important;
      margin: 0 !important;
      padding: 0 !important;
      box-shadow: none !important;
      border: 0 !important;
      color: #000 !important;
      background: #fff !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .receipt-actions { display: none !important; }
  }
`;

export default function ThermalReceipt({
  sale,
  autoPrint = false,
  businessName,
  logoUrl,
}: ThermalReceiptProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [sharing, setSharing] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: providersApi.getMyProfile,
    staleTime: 300_000,
    enabled: !sale?.logoUrl && !logoUrl,
  });

  const resolvedBusinessName =
    businessName ||
    sale?.businessName ||
    profile?.data?.businessName ||
    "Official Receipt";

  const resolvedLogoUrl =
    logoUrl ||
    sale?.logoUrl ||
    profile?.data?.operationalSettings?.logoUrl ||
    profile?.data?.photoUrl ||
    null;

  const items = sale?.items || [];
  const subtotal = items.reduce(
    (sum: number, item: any) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );
  const total = Number(sale?.totalAmount ?? subtotal);
  const receiptNumber = sale?.id?.slice(-8).toUpperCase() || "PENDING";
  const createdAt = new Date(sale?.createdAt || Date.now());
  const currency = sale?.currency || sale?.businessCurrency || "KES";
  const paymentMethod = sale?.paymentMethod || "Not specified";
  const paymentStatus = getStatusLabel(sale?.status);

  // Plain-text receipt formatted like a compact POS/thermal receipt.
  // QR scanners display this as readable text rather than a JSON object.
  const qrValue = useMemo(() => {
    const width = 46;
    const rule = "=".repeat(width);
    const dash = "-".repeat(width);
    const center = (value: string) => {
      const text = String(value);
      const left = Math.max(0, Math.floor((width - text.length) / 2));
      return `${" ".repeat(left)}${text}`;
    };
    const pair = (label: string, value: string) =>
      `${label.padEnd(15, " ")}${value}`;

    const itemHeader = `${"ITEM".padEnd(22, " ")}${"QTY".padStart(5, " ")}${"PRICE".padStart(9, " ")}${"TOTAL".padStart(10, " ")}`;
    const itemRows = items.length
      ? items.map((item: any, index: number) => {
          const name = `${index + 1}. ${item.name || "Item"}`
            .slice(0, 21)
            .padEnd(22, " ");
          const quantity = String(Number(item.quantity || 0)).padStart(5, " ");
          const price = Number(item.price || 0)
            .toFixed(2)
            .padStart(9, " ");
          const lineTotal = (
            Number(item.price || 0) * Number(item.quantity || 0)
          )
            .toFixed(2)
            .padStart(10, " ");
          return `${name}${quantity}${price}${lineTotal}`;
        })
      : ["No items recorded"];

    const amountLine = (label: string, amount: number) =>
      `${label.padEnd(15, " ")}${formatMoney(amount, currency).padStart(width - 15, " ")}`;

    return [
      rule,
      center(resolvedBusinessName),
      center("SALES RECEIPT"),
      rule,
      pair("Receipt No:", receiptNumber),
      pair("Date:", createdAt.toLocaleDateString("en-GB")),
      pair(
        "Time:",
        createdAt.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      ),
      "",
      pair("Customer:", sale?.customerName || "Walk-in"),
      pair("Served by:", sale?.user?.name || "Staff"),
      dash,
      itemHeader,
      dash,
      ...itemRows,
      dash,
      amountLine("Subtotal:", subtotal),
      ...(total !== subtotal
        ? [amountLine("Adjustments:", total - subtotal)]
        : []),
      amountLine("TOTAL:", total),
      dash,
      `Payment Method: ${paymentMethod}`,
      pair("Status:", paymentStatus),
      "",
      center("Thank you for your business!"),
      center("Receipt generated by hlynk"),
      rule,
    ].join("\n");
  }, [
    items,
    resolvedBusinessName,
    receiptNumber,
    createdAt,
    sale?.customerName,
    sale?.user?.name,
    subtotal,
    total,
    currency,
    paymentMethod,
    paymentStatus,
  ]);

  useEffect(() => {
    if (!autoPrint) return;
    const timer = window.setTimeout(() => window.print(), 700);
    return () => window.clearTimeout(timer);
  }, [autoPrint]);

  const handlePrint = () => window.print();

  const createPdf = async () => {
    const receipt = receiptRef.current;
    if (!receipt) throw new Error("Receipt is not ready");

    // Wait for fonts and images to finish loading.
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    await Promise.all(
      Array.from(receipt.querySelectorAll("img")).map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete) {
              resolve();
              return;
            }
            img.onload = () => resolve();
            img.onerror = () => resolve();
          }),
      ),
    );

    const canvas = await html2canvas(receipt, {
      scale: 3,
      backgroundColor: "#ffffff",
      useCORS: true,
      allowTaint: false,
      logging: false,
      width: receipt.scrollWidth,
      height: receipt.scrollHeight,
      windowWidth: Math.max(
        document.documentElement.clientWidth,
        receipt.scrollWidth,
      ),
      windowHeight: Math.max(window.innerHeight, receipt.scrollHeight),
      scrollX: 0,
      scrollY: 0,
    });

    const image = canvas.toDataURL("image/png");

    const margin = 10;
    const pageWidth = 190;
    const imageHeight = (canvas.height * pageWidth) / canvas.width;

    // Dynamically sized PDF page: no A4 height restriction.
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [pageWidth + margin * 2, imageHeight + margin * 2],
      compress: true,
    });

    pdf.addImage(
      image,
      "PNG",
      margin,
      margin,
      pageWidth,
      imageHeight,
      undefined,
      "FAST",
    );

    return pdf;
  };

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const pdf = await createPdf();
      const blob = pdf.output("blob");
      const file = new File([blob], `Receipt-${receiptNumber}.pdf`, {
        type: "application/pdf",
      });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `${resolvedBusinessName} — Receipt ${receiptNumber}`,
          files: [file],
        });
        return;
      }

      pdf.save(`Receipt-${receiptNumber}.pdf`);
      toast.success("PDF receipt downloaded. You can attach it to any app.");
    } catch (error: any) {
      if (error?.name !== "AbortError") {
        toast.error("Could not create or share the PDF receipt");
      }
    } finally {
      setSharing(false);
    }
  };

  const handleDownload = async () => {
    try {
      const pdf = await createPdf();
      pdf.save(`Receipt-${receiptNumber}.pdf`);
      toast.success("PDF receipt downloaded");
    } catch {
      toast.error("Could not download the PDF receipt");
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <style>{thermalReceiptStyles}</style>

      <div
        ref={receiptRef}
        id="thermal-receipt"
        className="w-full max-w-[420px] border border-slate-200 bg-white px-7 py-8 text-slate-900 shadow-xl shadow-slate-900/10"
        style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
      >
        <header className="border-b-2 border-slate-900 pb-5 text-center">
          {resolvedLogoUrl && (
            <img
              src={resolvedLogoUrl}
              alt={`${resolvedBusinessName} logo`}
              crossOrigin="anonymous"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
              className="mx-auto mb-3 max-h-16 max-w-36 object-contain"
              style={{
                filter: "grayscale(1) brightness(0) contrast(1)",
              }}
            />
          )}
          <h1 className="text-xl font-extrabold tracking-wide">
            {resolvedBusinessName}
          </h1>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Sales receipt
          </p>
        </header>

        <section className="grid grid-cols-2 gap-3 border-b border-dashed border-slate-300 py-4 text-xs">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Receipt no.
            </p>
            <p className="mt-1 font-bold">#{receiptNumber}</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Date issued
            </p>
            <p className="mt-1 font-semibold">
              {createdAt.toLocaleDateString()}
            </p>
            <p className="text-slate-500">
              {createdAt.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Customer
            </p>
            <p className="mt-1 font-semibold">
              {sale?.customerName || "Walk-in customer"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Served by
            </p>
            <p className="mt-1 font-semibold">{sale?.user?.name || "Staff"}</p>
          </div>
        </section>

        <section className="py-4">
          <div className="grid grid-cols-[minmax(0,1fr)_42px_78px] gap-2 border-b border-slate-900 pb-2 text-[9px] font-bold uppercase tracking-wider text-slate-500">
            <span>Item</span>
            <span className="text-center">Qty</span>
            <span className="text-right">Amount</span>
          </div>
          <div className="divide-y divide-slate-100">
            {items.map((item: any, index: number) => (
              <div
                key={item.id || `${item.name}-${index}`}
                className="grid grid-cols-[minmax(0,1fr)_42px_78px] gap-2 py-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="break-words font-semibold">{item.name}</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {currency} {Number(item.price || 0).toLocaleString()} each
                  </p>
                </div>
                <span className="pt-0.5 text-center text-slate-600">
                  {item.quantity}
                </span>
                <span className="pt-0.5 text-right font-semibold">
                  {(
                    Number(item.price || 0) * Number(item.quantity || 0)
                  ).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-slate-200 pt-3">
          <div className="flex justify-between py-1 text-xs text-slate-500">
            <span>Subtotal</span>
            <span>{formatMoney(subtotal, currency)}</span>
          </div>
          {total !== subtotal && (
            <div className="flex justify-between py-1 text-xs text-slate-500">
              <span>Adjustments</span>
              <span>{formatMoney(total - subtotal, currency)}</span>
            </div>
          )}
          <div className="mt-2 flex items-end justify-between border-t-2 border-slate-900 pt-3">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total paid
            </span>
            <span className="text-xl font-extrabold">
              {formatMoney(total, currency)}
            </span>
          </div>
        </section>

        <section className="mt-4 flex items-center justify-between border-y border-dashed border-slate-300 py-3 text-xs">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Payment method
            </p>
            <p className="mt-1 font-bold uppercase">{paymentMethod}</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Payment status
            </p>
            <p className="mt-1 font-bold">{paymentStatus}</p>
          </div>
        </section>

        <section className="flex flex-col items-center pt-5 text-center">
          <div className="mt-5 flex flex-col items-center text-center">
            <div className="inline-flex items-center justify-center bg-white p-3">
              <QRCodeSVG
                value={qrValue}
                size={280}
                level="L"
                includeMargin
                bgColor="#FFFFFF"
                fgColor="#000000"
                style={{
                  display: "block",
                  width: "280px",
                  height: "280px",
                  shapeRendering: "crispEdges",
                  imageRendering: "pixelated",
                }}
              />
            </div>

            <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Scan for receipt details
            </p>
          </div>
          <p className="mt-2 text-[9px] font-bold uppercase tracking-widest text-slate-500">
            Scan for receipt details
          </p>
          <p className="mt-4 text-xs font-bold">Thank you for your business.</p>
          <p className="mt-1 max-w-[260px] text-[10px] leading-relaxed text-slate-500">
            Please retain this receipt for your records.
          </p>
          <p className="mt-3 text-[9px] text-slate-400">
            {createdAt.toLocaleString()}
          </p>
        </section>
      </div>

      <div className="receipt-actions grid w-full max-w-[420px] grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handlePrint}
          className="flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <Printer size={15} /> Print
        </button>
        <button
          type="button"
          onClick={handleShare}
          disabled={sharing}
          className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#17372C] px-3 text-xs font-semibold text-white transition hover:bg-[#10291F] disabled:cursor-wait disabled:opacity-60"
        >
          <Share2 size={15} /> {sharing ? "Preparing…" : "Share PDF"}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <Download size={15} /> PDF
        </button>
      </div>
    </div>
  );
}
