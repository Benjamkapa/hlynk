// import {
//   useEffect,
//   useId,
//   useMemo,
//   useState,
//   useRef,
//   type FormEvent,
//   type ReactNode,
// } from "react";
// import { useParams } from "react-router-dom";
// import axios from "axios";
// import {
//   BedDouble,
//   Check,
//   CheckCircle2,
//   ChevronLeft,
//   ChevronRight,
//   LayoutGrid,
//   List,
//   MapPin,
//   MessageCircle,
//   Minus,
//   Package,
//   Phone,
//   Plus,
//   Search,
//   ShoppingBag,
//   Sparkles,
//   Star,
//   Trash2,
//   X,
//   AlertTriangle,
//   Lock,
//   SlidersHorizontal,
//   Truck,
//   Smartphone,
//   Wallet,
//   Clock,
//   Clipboard,
//   Tag,
// } from "lucide-react";
// import { generatePickupCode } from "../lib/utils/pickupCode";
// import InlineLoader, { ButtonLoader } from "../components/shared/InlineLoader";
// import PaymentGuidanceCard, {
//   DirectPaymentConfig,
//   PaymentEvidence,
// } from "../components/shared/PaymentGuidanceCard";
// import { AnimatePresence, motion } from "framer-motion";
// import { toast } from "sonner";

// const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

// // Universal storefront banner. Add the image at public/store-banner.jpg.
// const UNIVERSAL_BANNER_IMAGE = "/store-banner.jpg";

// const FONT_LINK_ID = "hlynk-store-fonts";

// function useStoreFonts() {
//   useEffect(() => {
//     if (document.getElementById(FONT_LINK_ID)) return;

//     const link = document.createElement("link");
//     link.id = FONT_LINK_ID;
//     link.rel = "stylesheet";
//     link.href =
//       "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap";
//     document.head.appendChild(link);
//   }, []);
// }

// const serif = { fontFamily: "'Playfair Display', Georgia, serif" };

// /* ═══════════════════════════════════════════════════════════════
//    FESTIVE LAYER
//    Decorations and festive copy appear automatically in the December
//    season. Use FESTIVE_OVERRIDE to force them on or off, and edit
//    FESTIVE_COPY to change the wording.
//    ═══════════════════════════════════════════════════════════════ */

// // Automatic: on from 1 December to 5 January, off the rest of the year.
// // Set FESTIVE_OVERRIDE to true or false to force it on or off.
// const FESTIVE_OVERRIDE: boolean | null = null;

// function isFestiveSeason(date = new Date()): boolean {
//   const month = date.getMonth(); // 0 = January, 11 = December
//   return month === 11 || (month === 0 && date.getDate() <= 5);
// }

// const FESTIVE: boolean = FESTIVE_OVERRIDE ?? isFestiveSeason();

// const FESTIVE_COPY = {
//   banner:
//     "🎄 Order early for the festive season! Free holiday delivery on orders over KES 5,000 - Holiday hours active 🎁",
//   hero: " Celebrate the festive season with fresh ingredients and holiday treats!",
//   collection: " • Holiday Specials",
//   ordering: " • Christmas & New Year delivery open",
//   location: " • Holiday pickup ready",
//   contact: " • 24/7 Holiday support",
//   footer: " Fast festive delivery! 🎄",
// };

// type Cls = { className?: string };

// function Sparkle({ size = 14, delay = 0 }: { size?: number; delay?: number }) {
//   return (
//     <svg
//       viewBox="0 0 24 24"
//       width={size}
//       height={size}
//       className="animate-pulse"
//       style={{
//         animationDelay: `${delay}s`,
//         animationDuration: "2.8s",
//         filter: "drop-shadow(0 0 4px rgba(255,226,150,.95))",
//       }}
//       aria-hidden
//     >
//       <path
//         d="M12 0C12.8 8 16 11.2 24 12C16 12.8 12.8 16 12 24C11.2 16 8 12.8 0 12C8 11.2 11.2 8 12 0Z"
//         fill="#FFEFC2"
//       />
//     </svg>
//   );
// }

// function Snowflake({ size = 20 }: { size?: number }) {
//   return (
//     <svg
//       viewBox="0 0 24 24"
//       width={size}
//       height={size}
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="1.3"
//       strokeLinecap="round"
//       aria-hidden
//     >
//       <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
//       <path d="M12 5l-2.2-1.6M12 5l2.2-1.6M12 19l-2.2 1.6M12 19l2.2 1.6M5.5 8.6l.4 2.7M5.5 8.6l2.6-.9M18.5 15.4l-.4-2.7M18.5 15.4l-2.6.9M5.5 15.4l.4-2.7M5.5 15.4l2.6.9M18.5 8.6l-.4 2.7M18.5 8.6l-2.6-.9" />
//     </svg>
//   );
// }

// function Holly({ className = "h-full w-full" }: Cls) {
//   return (
//     <svg viewBox="0 0 64 64" className={className} aria-hidden>
//       <path d="M30 40C18 40 6 32 4 18c14-2 26 6 26 22z" fill="#1E6B3B" />
//       <path d="M34 40c12 0 24-8 26-22-14-2-26 6-26 22z" fill="#25803F" />
//       <path d="M32 36C24 28 24 14 32 4c8 10 8 24 0 32z" fill="#2E9150" />
//       <circle cx="26" cy="45" r="6" fill="#D7263D" />
//       <circle cx="38" cy="47" r="6" fill="#C21F36" />
//       <circle cx="32" cy="53" r="6" fill="#E23049" />
//       <circle cx="24.5" cy="43" r="1.6" fill="#fff" opacity=".7" />
//       <circle cx="36.5" cy="45" r="1.6" fill="#fff" opacity=".7" />
//       <circle cx="30.5" cy="51" r="1.6" fill="#fff" opacity=".7" />
//     </svg>
//   );
// }

// function Bow({ className = "h-full w-full" }: Cls) {
//   return (
//     <svg viewBox="0 0 48 44" className={className} aria-hidden>
//       <path d="M24 22C14 5 1 9 4 21c2 9 14 7 20 1z" fill="#D7263D" />
//       <path d="M24 22C34 5 47 9 44 21c-2 9-14 7-20 1z" fill="#E8344B" />
//       <path d="M22 24 11 42l9-4 5-10zM26 24l11 18-9-4-5-10z" fill="#B71C30" />
//       <path
//         d="M9 16c4-4 9-3 13 3"
//         stroke="#FF8FA0"
//         strokeWidth="1.5"
//         fill="none"
//         strokeLinecap="round"
//       />
//       <circle cx="24" cy="22" r="4.5" fill="#C2203A" />
//     </svg>
//   );
// }

// function GiftBox({ className = "h-full w-full" }: Cls) {
//   return (
//     <svg viewBox="0 0 48 48" className={className} aria-hidden>
//       <g transform="rotate(8 24 28)">
//         <rect x="7" y="21" width="34" height="23" rx="3" fill="#D7263D" />
//         <rect x="5" y="15" width="38" height="9" rx="2.5" fill="#E8344B" />
//         <rect x="21" y="15" width="6" height="29" fill="#F5C451" />
//         <path
//           d="M24 15c-7-9-14-6-11-2s9 3 11 2zM24 15c7-9 14-6 11-2s-9 3-11 2z"
//           fill="#F5C451"
//         />
//         <circle cx="24" cy="15" r="3" fill="#E5A421" />
//       </g>
//     </svg>
//   );
// }

// function Bells({ className = "h-full w-full" }: Cls) {
//   return (
//     <svg viewBox="0 0 48 48" className={className} aria-hidden>
//       <g transform="rotate(-14 16 22)">
//         <path d="M8 30c0-9 3-15 8-15s8 6 8 15l3 4H5z" fill="#F2B632" />
//         <circle cx="16" cy="37" r="2.6" fill="#B9801A" />
//         <path
//           d="M10 24c1-4 3-6 5-6"
//           stroke="#FFE08A"
//           strokeWidth="1.6"
//           fill="none"
//           strokeLinecap="round"
//         />
//       </g>
//       <g transform="rotate(14 32 24)">
//         <path d="M24 32c0-9 3-15 8-15s8 6 8 15l3 4H21z" fill="#E5A421" />
//         <circle cx="32" cy="39" r="2.6" fill="#B9801A" />
//       </g>
//       <path
//         d="M24 12c-6-6-12-4-10 0s8 2 10 0zM24 12c6-6 12-4 10 0s-8 2-10 0z"
//         fill="#E23049"
//       />
//       <circle cx="24" cy="12" r="3.2" fill="#C2203A" />
//     </svg>
//   );
// }

// function HollyBell({ className = "h-full w-full" }: Cls) {
//   return (
//     <div className={`relative ${className}`}>
//       <Holly className="absolute inset-0 h-full w-full" />
//       <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full bg-gradient-to-br from-amber-100 via-amber-300 to-amber-500 shadow" />
//     </div>
//   );
// }

// function Lights({
//   width = 180,
//   y0 = 4,
//   y1 = 26,
//   className = "",
// }: {
//   width?: number;
//   y0?: number;
//   y1?: number;
//   className?: string;
// }) {
//   const uid = useId().replace(/:/g, "");
//   const segs = 4;
//   const sag = 12;
//   const segW = width / segs;
//   const colors = ["#FFE9A8", "#FFD36B", "#FFF6DD", "#FFC857"];
//   const bulbs: { x: number; y: number; c: string }[] = [];
//   let d = `M0,${y0}`;

//   for (let i = 0; i < segs; i++) {
//     const x0 = i * segW;
//     const x1 = x0 + segW;
//     const ya = y0 + ((y1 - y0) * i) / segs;
//     const yb = y0 + ((y1 - y0) * (i + 1)) / segs;
//     const cx = (x0 + x1) / 2;
//     const cy = (ya + yb) / 2 + sag * 2;
//     d += ` Q${cx},${cy} ${x1},${yb}`;
//     [0.18, 0.5, 0.82].forEach((t, k) => {
//       bulbs.push({
//         x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1,
//         y: (1 - t) ** 2 * ya + 2 * (1 - t) * t * cy + t * t * yb,
//         c: colors[(i * 3 + k) % colors.length],
//       });
//     });
//   }

//   const h = Math.max(y0, y1) + sag + 18;

//   return (
//     <svg
//       viewBox={`0 0 ${width} ${h}`}
//       width={width}
//       height={h}
//       className={className}
//       aria-hidden
//     >
//       <defs>
//         <radialGradient id={`glow${uid}`}>
//           <stop offset="0" stopColor="#FFE9A8" stopOpacity=".9" />
//           <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
//         </radialGradient>
//       </defs>
//       <path d={d} fill="none" stroke="#2b2b2b" strokeWidth="1.2" opacity=".85" />
//       {bulbs.map((b, i) => (
//         <g key={i}>
//           <circle
//             cx={b.x}
//             cy={b.y + 6}
//             r="7"
//             fill={`url(#glow${uid})`}
//             className="animate-pulse"
//             style={{
//               animationDelay: `${(i % 5) * 0.35}s`,
//               animationDuration: "2.4s",
//             }}
//           />
//           <rect x={b.x - 1} y={b.y} width="2" height="2" fill="#3a3a3a" />
//           <ellipse cx={b.x} cy={b.y + 5.5} rx="2.2" ry="3.2" fill={b.c} />
//         </g>
//       ))}
//     </svg>
//   );
// }

// function FestiveBadge() {
//   return (
//     <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-200 backdrop-blur">
//       <Sparkles size={11} /> Festive Edition
//     </span>
//   );
// }

// function FestiveBanner({ onClose }: { onClose: () => void }) {
//   const flakes: [string, string, number][] = [
//     ["1%", "45%", 14],
//     ["6%", "5%", 20],
//     ["13%", "40%", 26],
//     ["88%", "5%", 24],
//     ["92%", "45%", 22],
//     ["96%", "10%", 16],
//   ];
//   return (
//     <div
//       role="region"
//       aria-label="Festive announcement"
//       className="relative overflow-hidden bg-gradient-to-r from-[#8F1D33] via-[#A3223A] to-[#8F1D33] text-white"
//     >
//       <div
//         aria-hidden
//         className="pointer-events-none absolute inset-0 text-white/25"
//       >
//         {flakes.map(([left, top, size], i) => (
//           <span key={i} className="absolute" style={{ left, top }}>
//             <Snowflake size={size} />
//           </span>
//         ))}
//       </div>
//       <p className="relative mx-auto flex max-w-[1440px] items-center justify-center px-12 py-2 text-center text-xs font-medium sm:text-[13px]">
//         {FESTIVE_COPY.banner}
//       </p>
//       <button
//         type="button"
//         onClick={onClose}
//         aria-label="Dismiss announcement"
//         className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
//       >
//         <X size={14} />
//       </button>
//     </div>
//   );
// }

// // Lights, sparkles, bokeh, snow and holly laid over the hero banner image.
// function HeroFestive() {
//   const sparkles: [string, string, number][] = [
//     ["21%", "44%", 18],
//     ["33%", "35%", 10],
//     ["49%", "19%", 8],
//     ["54%", "47%", 10],
//     ["93%", "36%", 11],
//     ["30%", "80%", 9],
//   ];
//   const bokeh: [string, string, number, string][] = [
//     ["50%", "55%", 28, "bg-rose-200/25"],
//     ["66%", "52%", 22, "bg-white/20"],
//     ["33%", "48%", 14, "bg-rose-100/20"],
//     ["12%", "30%", 12, "bg-white/15"],
//   ];
//   const snow: [string, string, number][] = [
//     ["1%", "75%", 18],
//     ["2%", "90%", 34],
//     ["97%", "60%", 22],
//     ["95%", "74%", 16],
//     ["90%", "93%", 14],
//   ];
//   return (
//     <div
//       aria-hidden
//       className="pointer-events-none absolute inset-0 overflow-hidden"
//     >
//       <Lights className="absolute left-0 top-0" y0={26} y1={4} />
//       <Lights className="absolute right-0 top-0" y0={4} y1={26} />
//       {bokeh.map(([left, top, size, tone], i) => (
//         <span
//           key={i}
//           className={`absolute rounded-full blur-[3px] ${tone}`}
//           style={{ left, top, width: size, height: size }}
//         />
//       ))}
//       {sparkles.map(([left, top, size], i) => (
//         <span key={i} className="absolute" style={{ left, top }}>
//           <Sparkle size={size} delay={i * 0.4} />
//         </span>
//       ))}
//       {snow.map(([left, top, size], i) => (
//         <span key={i} className="absolute text-white/55" style={{ left, top }}>
//           <Snowflake size={size} />
//         </span>
//       ))}
//       <Holly className="absolute bottom-0 right-1 h-16 w-16" />
//     </div>
//   );
// }

// // Lights and sparkles for the dark "Directly connected" footer panel.
// function FooterFestive() {
//   const sparkles: [string, string, number][] = [
//     ["2%", "12%", 18],
//     ["58%", "80%", 22],
//     ["68%", "20%", 9],
//     ["97%", "45%", 14],
//     ["60%", "88%", 7],
//   ];
//   return (
//     <div
//       aria-hidden
//       className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
//     >
//       <Lights width={200} y0={2} y1={40} className="absolute right-0 top-0" />
//       {sparkles.map(([left, top, size], i) => (
//         <span key={i} className="absolute" style={{ left, top }}>
//           <Sparkle size={size} delay={i * 0.5} />
//         </span>
//       ))}
//     </div>
//   );
// }

// /* ═══════════════════════════ Types ═══════════════════════════ */

// interface Room {
//   id: string;
//   title: string;
//   type: string;
//   code?: string;
//   parentId?: string;
//   basePrice: number;
//   status: string;
//   meta: {
//     roomType?: string;
//     amenities?: string[];
//     description?: string;
//     imageUrl?: string;
//     images?: string[];
//   };
// }

// interface Product {
//   id: string;
//   name: string;
//   category: string;
//   price: number;
//   stockLevel: number;
//   trackStock?: boolean | number;
//   imageUrl?: string;
//   description?: string;
//   type?: string;
// }

// interface Property {
//   id: string;
//   title: string;
//   meta: { address?: string };
// }

// interface Listing {
//   businessName: string;
//   category?: string;
//   location?: string;
//   phone?: string;
//   slug: string;
//   businessType?: string;
//   logoUrl?: string | null;
//   bannerUrl?: string;
//   hasMpesaGateway?: boolean;
//   directPayment?: DirectPaymentConfig;
//   operationalSettings?: any;
//   properties: Property[];
//   rooms: Room[];
//   products: Product[];
// }

// interface CartItem {
//   id: string;
//   name: string;
//   price: number;
//   quantity: number;
//   type: "ROOM" | "PRODUCT";
//   imageUrl?: string;
// }

// interface GalleryState {
//   images: string[];
//   title: string;
//   description?: string;
// }

// type ViewMode = "grid" | "list";

// function formatPrice(price: number) {
//   return `KES ${Number(price || 0).toLocaleString()}`;
// }

// function formatWhatsAppNumber(phone?: string): string {
//   if (!phone) return "";
//   let cleaned = phone.replace(/[^0-9]/g, "");
//   if (
//     cleaned.startsWith("0") &&
//     (cleaned.length === 10 || cleaned.length === 9)
//   ) {
//     cleaned = "254" + cleaned.slice(1);
//   }
//   return cleaned;
// }

// function getItemImages(item: Room | Product): string[] {
//   if ("meta" in item) {
//     if (item.meta?.images?.length) return item.meta.images.filter(Boolean);
//     if (item.meta?.imageUrl) return [item.meta.imageUrl];
//     return [];
//   }
//   return item.imageUrl ? [item.imageUrl] : [];
// }

// function GalleryModal({
//   images,
//   title,
//   description,
//   onClose,
// }: {
//   images: string[];
//   title: string;
//   description?: string;
//   onClose: () => void;
// }) {
//   const [index, setIndex] = useState(0);

//   useEffect(() => {
//     setIndex(0);
//   }, [images]);

//   if (!images.length && !description) return null;

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       onClick={onClose}
//       className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
//     >
//       <div
//         onClick={(event) => event.stopPropagation()}
//         className="relative w-full max-w-5xl"
//       >
//         {images.length > 0 ? (
//           <img
//             src={images[index]}
//             alt={`${title} ${index + 1}`}
//             className="max-h-[70vh] w-full rounded-[28px] object-contain"
//           />
//         ) : (
//           <div className="flex w-full h-[30vh] items-center justify-center rounded-[28px] bg-slate-900">
//             <span className="text-slate-500">No images available</span>
//           </div>
//         )}

//         <div className="mt-3 flex items-center justify-between px-1 text-sm text-white/70">
//           <span className="truncate">{title}</span>
//           {images.length > 0 && (
//             <span>
//               {index + 1} / {images.length}
//             </span>
//           )}
//         </div>

//         {description && (
//           <div className="mt-2 px-1 pb-2 max-h-[25vh] overflow-y-auto custom-scrollbar">
//             <p className="text-sm text-white/90 whitespace-pre-wrap break-words">
//               {description}
//             </p>
//           </div>
//         )}

//         <button
//           type="button"
//           onClick={onClose}
//           className="absolute -top-3 -right-2 grid h-10 w-10 place-items-center rounded-full bg-white text-slate-900 shadow-lg"
//           aria-label="Close gallery"
//         >
//           <X size={18} />
//         </button>

//         {images.length > 1 && (
//           <>
//             <button
//               type="button"
//               onClick={() =>
//                 setIndex((value) => (value - 1 + images.length) % images.length)
//               }
//               className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60"
//               aria-label="Previous image"
//             >
//               <ChevronLeft size={22} />
//             </button>

//             <button
//               type="button"
//               onClick={() => setIndex((value) => (value + 1) % images.length)}
//               className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60"
//               aria-label="Next image"
//             >
//               <ChevronRight size={22} />
//             </button>
//           </>
//         )}
//       </div>
//     </motion.div>
//   );
// }

// function EmptyState({ query }: { query: string }) {
//   return (
//     <div className="rounded-[28px] border border-slate-200 bg-white px-6 py-16 text-center">
//       <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-500">
//         <Search size={24} />
//       </div>
//       <h3 className="mt-4 text-lg font-semibold text-slate-900">
//         Nothing found
//       </h3>
//       <p className="mt-1 text-sm text-slate-500">
//         {query
//           ? `No results match "${query}". Try another search.`
//           : "There are no items in this category yet."}
//       </p>
//     </div>
//   );
// }

// function CatalogCard({
//   item,
//   images = [],
//   image,
//   imageCount,
//   onImageClick,
//   onAdd,
//   ctaLabel,
//   isList,
// }: {
//   item: Room | Product;
//   images?: string[];
//   image?: string;
//   imageCount: number;
//   onImageClick: () => void;
//   onAdd: () => void;
//   ctaLabel: string;
//   isList: boolean;
// }) {
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const title = "title" in item ? item.title : item.name;
//   const category = "title" in item ? item.type : item.category || "General";
//   const description =
//     "title" in item ? item.meta?.description : item.description;
//   const price = "title" in item ? Number(item.basePrice) : Number(item.price);
//   const fallback =
//     "title" in item ? <BedDouble size={24} /> : <Package size={24} />;

//   const allImgs = images.length > 0 ? images : image ? [image] : [];
//   const activeImg = allImgs[currentIndex] || allImgs[0];

//   // Stock awareness:
//   // - Untracked products (trackStock: false, reseller / made-to-order) are always available.
//   // - Tracked products (trackStock: true) whose count is 0 as a result of sales are Out of stock.
//   const isTracked =
//     "trackStock" in item ? Boolean((item as any).trackStock) : false;
//   const stockLevel = "stockLevel" in item ? Number(item.stockLevel) : null;
//   const isOutOfStock = isTracked && stockLevel !== null && stockLevel <= 0;
//   const isLowStock =
//     isTracked && stockLevel !== null && stockLevel > 0 && stockLevel <= 5;

//   const prevImg = (e: React.MouseEvent) => {
//     e.stopPropagation();
//     e.preventDefault();
//     setCurrentIndex((prev) => (prev === 0 ? allImgs.length - 1 : prev - 1));
//   };

//   const nextImg = (e: React.MouseEvent) => {
//     e.stopPropagation();
//     e.preventDefault();
//     setCurrentIndex((prev) => (prev === allImgs.length - 1 ? 0 : prev + 1));
//   };

//   if (isList) {
//     return (
//       <article className="group flex min-h-[68px] w-full overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-sm">
//         <button
//           type="button"
//           disabled={!activeImg && !description}
//           onClick={onImageClick}
//           className="relative h-[68px] w-[68px] min-w-[68px] overflow-hidden bg-[#f3f1ec] text-left disabled:cursor-default sm:h-[76px] sm:w-[76px] sm:min-w-[76px]"
//           aria-label={
//             activeImg
//               ? `View photos of ${title}`
//               : description
//                 ? `View details of ${title}`
//                 : undefined
//           }
//         >
//           {activeImg ? (
//             <img
//               src={activeImg}
//               alt={title}
//               className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
//             />
//           ) : (
//             <div className="grid h-full place-items-center text-slate-400">
//               {fallback}
//             </div>
//           )}
//           {allImgs.length > 1 && (
//             <span className="absolute bottom-1 right-1 rounded-full bg-slate-950/70 px-1.5 py-0.5 text-[8px] font-semibold text-white">
//               +{allImgs.length - 1}
//             </span>
//           )}
//         </button>

//         <div className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2 sm:px-3.5">
//           <div className="min-w-0 flex-1">
//             <div className="flex min-w-0 items-center gap-2">
//               <h3 className="truncate text-[13px] font-semibold tracking-tight text-slate-950">
//                 {title}
//               </h3>
//               {category && (
//                 <span className="hidden shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:inline-flex">
//                   {category}
//                 </span>
//               )}
//             </div>
//             {description && (
//               <p className="mt-0.5 line-clamp-1 text-[10px] leading-4 text-slate-500">
//                 {description}
//               </p>
//             )}
//           </div>

//           <div className="flex shrink-0 items-center gap-2 sm:gap-3">
//             {isOutOfStock && (
//               <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-red-600">
//                 Out of stock
//               </span>
//             )}
//             {isLowStock && (
//               <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-amber-700">
//                 Only {stockLevel} left
//               </span>
//             )}
//             <span className="whitespace-nowrap text-xs font-bold tracking-tight text-slate-950 sm:text-[13px]">
//               {formatPrice(price)}
//             </span>
//             <button
//               type="button"
//               onClick={onAdd}
//               title={
//                 isOutOfStock
//                   ? "This item may be out of stock — you can still place an order"
//                   : undefined
//               }
//               className={`inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold text-white transition active:scale-95 sm:px-3 ${
//                 isOutOfStock
//                   ? "bg-slate-400 hover:bg-slate-500"
//                   : "bg-slate-950 hover:bg-slate-800"
//               }`}
//             >
//               <Plus size={12} />
//               <span className="hidden xs:inline">{ctaLabel}</span>
//             </button>
//           </div>
//         </div>
//       </article>
//     );
//   }

//   return (
//     <div className="relative h-full min-w-0">
//       {FESTIVE && (
//         <Bow className="pointer-events-none absolute -right-2.5 -top-3 z-20 h-9 w-9" />
//       )}
//       <article className="group/card flex h-full min-w-0 flex-col overflow-hidden rounded-[16px] border border-slate-200 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_14px_32px_rgba(15,23,42,0.07)]">
//         <div
//           className="relative aspect-[1.12/1] w-full overflow-hidden bg-[#f3f1ec] text-left group/slider cursor-pointer"
//           onClick={onImageClick}
//         >
//           {activeImg ? (
//             <img
//               src={activeImg}
//               alt={title}
//               className="h-full w-full object-cover transition duration-500 group-hover/card:scale-[1.035]"
//             />
//           ) : (
//             <div className="grid h-full place-items-center text-slate-400">
//               {fallback}
//             </div>
//           )}

//           {FESTIVE && (
//             <span className="absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-emerald-800 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.08em] text-amber-200 shadow-sm">
//               <Star size={8} fill="currentColor" /> Festive favorite{" "}
//               <Star size={8} fill="currentColor" />
//             </span>
//           )}
//           <span
//             className={`absolute left-2 ${FESTIVE ? "top-[30px]" : "top-2"} max-w-[calc(100%-16px)] truncate rounded-full bg-white/95 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.08em] text-slate-600 shadow-sm backdrop-blur z-10`}
//           >
//             {category}
//           </span>

//           {allImgs.length > 1 && (
//             <>
//               {/* Arrows */}
//               <button
//                 type="button"
//                 onClick={prevImg}
//                 className="absolute left-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center backdrop-blur opacity-0 group-hover/slider:opacity-100 transition-opacity z-20 shadow"
//                 title="Previous photo"
//               >
//                 <ChevronLeft size={14} />
//               </button>
//               <button
//                 type="button"
//                 onClick={nextImg}
//                 className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center backdrop-blur opacity-0 group-hover/slider:opacity-100 transition-opacity z-20 shadow"
//                 title="Next photo"
//               >
//                 <ChevronRight size={14} />
//               </button>

//               {/* Slide Dots */}
//               <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 z-20 bg-slate-950/50 px-1.5 py-0.5 rounded-full backdrop-blur">
//                 {allImgs.map((_, idx) => (
//                   <button
//                     key={idx}
//                     type="button"
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       e.preventDefault();
//                       setCurrentIndex(idx);
//                     }}
//                     className={`h-1.5 rounded-full transition-all ${
//                       idx === currentIndex
//                         ? "w-3 bg-white"
//                         : "w-1.5 bg-white/50 hover:bg-white/80"
//                     }`}
//                     title={`Photo ${idx + 1}`}
//                   />
//                 ))}
//               </div>
//             </>
//           )}

//           {allImgs.length > 0 && (
//             <span className="absolute bottom-2 right-2 rounded-full bg-slate-950/65 px-2 py-0.5 text-[8px] font-medium text-white backdrop-blur z-10">
//               {allImgs.length > 1
//                 ? `${currentIndex + 1}/${allImgs.length}`
//                 : "1 photo"}
//             </span>
//           )}

//           {/* Out-of-stock / low-stock overlay badge */}
//           {isOutOfStock && (
//             <span className="absolute top-2 right-2 z-10 rounded-full bg-red-600 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-white shadow">
//               Out of stock
//             </span>
//           )}
//           {isLowStock && !isOutOfStock && (
//             <span className="absolute top-2 right-2 z-10 rounded-full bg-amber-500 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-white shadow">
//               Only {stockLevel} left
//             </span>
//           )}
//         </div>

//         <div className="flex min-h-[108px] flex-1 flex-col p-2.5 sm:p-3">
//           <div className="min-w-0">
//             <h3 className="truncate text-[13px] font-semibold tracking-tight text-slate-950">
//               {title}
//             </h3>
//             {description && (
//               <p className="mt-0.5 line-clamp-1 text-[10px] leading-4 text-slate-500">
//                 {description}
//               </p>
//             )}
//           </div>

//           <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
//             <div className="min-w-0">
//               <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate-400">
//                 {ctaLabel === "Book" ? "From" : "Price"}
//               </p>
//               <p className="mt-0.5 truncate text-xs font-bold tracking-tight text-slate-950 sm:text-[13px]">
//                 {formatPrice(price)}
//               </p>
//             </div>

//             <button
//               type="button"
//               onClick={onAdd}
//               title={
//                 isOutOfStock
//                   ? "This item may be out of stock — you can still place an order"
//                   : undefined
//               }
//               className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold text-white transition active:scale-95 ${
//                 isOutOfStock
//                   ? "bg-slate-400 hover:bg-slate-500"
//                   : "bg-slate-950 hover:bg-slate-800"
//               }`}
//             >
//               <Plus size={12} />
//               {isOutOfStock ? "Order anyway" : ctaLabel}
//             </button>
//           </div>
//         </div>
//       </article>
//     </div>
//   );
// }

// export default function StoreFront({ isShopMode }: { isShopMode?: boolean }) {
//   useStoreFonts();

//   const { slug } = useParams<{ slug: string }>();
//   const isShopPath =
//     isShopMode ||
//     (typeof window !== "undefined" &&
//       (window.location.pathname.startsWith("/shop") ||
//         window.location.pathname.startsWith("/store")));

//   const [listing, setListing] = useState<Listing | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const [activeTab, setActiveTab] = useState<"rooms" | "products">(
//     isShopPath ? "products" : "rooms",
//   );
//   const [filter, setFilter] = useState("all");
//   const [categoryFilter, setCategoryFilter] = useState("all");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [viewMode, setViewMode] = useState<ViewMode>("grid");
//   const [bannerOpen, setBannerOpen] = useState(true);

//   const [cart, setCart] = useState<CartItem[]>([]);
//   const [isCartOpen, setIsCartOpen] = useState(false);
//   const [isOrdering, setIsOrdering] = useState(false);
//   const [orderSuccess, setOrderSuccess] = useState<any>(null);
//   const [savedOrderPass, setSavedOrderPass] = useState<any>(() => {
//     try {
//       const stored = localStorage.getItem(`hlynk_order_pass_${slug}`);
//       if (stored) {
//         const parsed = JSON.parse(stored);
//         // keep for 24 hours
//         if (Date.now() - (parsed.savedAt || 0) < 24 * 60 * 60 * 1000) {
//           return parsed;
//         }
//       }
//     } catch (_) {}
//     return null;
//   });

//   const [gallery, setGallery] = useState<GalleryState | null>(null);

//   const [customerName, setCustomerName] = useState("");
//   const [customerPhone, setCustomerPhone] = useState("");
//   const [deliveryAddress, setDeliveryAddress] = useState("");
//   const [notes, setNotes] = useState("");
//   const [submittingOrder, setSubmittingOrder] = useState(false);

//   const [paymentOption, setPaymentOption] = useState<
//     "DIRECT_PAYMENT" | "PAY_UPFRONT" | "PAY_ON_DELIVERY"
//   >("DIRECT_PAYMENT");
//   const [paymentEvidence, setPaymentEvidence] = useState<PaymentEvidence>({
//     transactionCode: "",
//   });
//   const [uploadingReceipt, setUploadingReceipt] = useState(false);
//   const [mpesaPhone, setMpesaPhone] = useState("");
//   const [stkStatus, setStkStatus] = useState<
//     "IDLE" | "SENDING" | "SENT" | "FAILED"
//   >("IDLE");
//   const [checkoutRequestId, setCheckoutRequestId] = useState<string | null>(
//     null,
//   );
//   const checkoutRef = useMemo(
//     () => `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
//     [],
//   );

//   const hasDirectPayment = Boolean(
//     listing?.directPayment &&
//     listing.directPayment.enabled !== false &&
//     listing.directPayment.businessNumber &&
//     listing.directPayment.businessNumber.trim().length > 0,
//   );

//   const effectiveDirectPayment: DirectPaymentConfig | null = useMemo(() => {
//     if (hasDirectPayment && listing?.directPayment) {
//       return listing.directPayment;
//     }
//     return null;
//   }, [listing, hasDirectPayment]);

//   useEffect(() => {
//     if (listing) {
//       if (hasDirectPayment) {
//         setPaymentOption("DIRECT_PAYMENT");
//       } else if (listing.hasMpesaGateway) {
//         setPaymentOption("PAY_UPFRONT");
//       } else {
//         setPaymentOption("PAY_ON_DELIVERY");
//       }
//     }
//   }, [listing, hasDirectPayment]);

//   const handleUploadReceipt = async (file: File): Promise<string | null> => {
//     setUploadingReceipt(true);
//     try {
//       const formData = new FormData();
//       formData.append("file", file);
//       const res = await axios.post(
//         `${API_URL}/api/v1/public/receipt`,
//         formData,
//         {
//           headers: { "Content-Type": "multipart/form-data" },
//         },
//       );
//       if (res.data.success && res.data.data?.url) {
//         toast.success("Receipt screenshot attached");
//         return res.data.data.url;
//       }
//       return null;
//     } catch (err: any) {
//       console.warn("Receipt upload fallback to local preview");
//       return null;
//     } finally {
//       setUploadingReceipt(false);
//     }
//   };

//   const handleInitiateStkPush = async (): Promise<string | null> => {
//     const phoneToUse = mpesaPhone.trim() || customerPhone.trim();
//     if (!phoneToUse) {
//       toast.error("Please enter your M-Pesa phone number");
//       return null;
//     }
//     if (!totalCartAmount || totalCartAmount <= 0) {
//       toast.error("Cart total is zero");
//       return null;
//     }

//     setStkStatus("SENDING");
//     try {
//       const res = await axios.post(`${API_URL}/api/v1/public/mpesa-push`, {
//         slug,
//         phone: phoneToUse,
//         amount: totalCartAmount,
//         customerName: customerName.trim() || "Customer",
//       });

//       if (res.data.success) {
//         const reqId = res.data.data?.CheckoutRequestID || null;
//         setCheckoutRequestId(reqId);
//         setStkStatus("SENT");
//         toast.success("M-Pesa STK Push prompt sent to your phone!");
//         return reqId;
//       } else {
//         setStkStatus("FAILED");
//         toast.error(res.data.message || "Failed to send M-Pesa prompt");
//         return null;
//       }
//     } catch (err: any) {
//       setStkStatus("FAILED");
//       toast.error(
//         err.response?.data?.message || "Failed to send M-Pesa prompt",
//       );
//       return null;
//     }
//   };

//   const handleOrderSubmit = async (event: FormEvent) => {
//     event.preventDefault();

//     if (!customerName.trim() || !customerPhone.trim()) {
//       toast.error("Please enter your name and phone number");
//       return;
//     }

//     if (!cart.length) {
//       toast.error("Your cart is empty");
//       return;
//     }

//     if (paymentOption === "PAY_UPFRONT" && listing?.hasMpesaGateway === false) {
//       toast.error("M-Pesa payment gateway is not configured by this merchant.");
//       return;
//     }

//     if (
//       paymentOption === "DIRECT_PAYMENT" &&
//       !paymentEvidence.transactionCode.trim()
//     ) {
//       toast.error(
//         "Please enter your M-Pesa transaction code from the SMS receipt to confirm order.",
//       );
//       return;
//     }

//     setSubmittingOrder(true);
//     let activeReqId = checkoutRequestId;

//     try {
//       if (paymentOption === "PAY_UPFRONT" && !activeReqId) {
//         activeReqId = await handleInitiateStkPush();
//         if (!activeReqId) {
//           setSubmittingOrder(false);
//           return;
//         }
//       }

//       const backendPaymentOption =
//         paymentOption === "DIRECT_PAYMENT" ? "PAY_DIRECT" : paymentOption;
//       const backendPaymentEvidence =
//         paymentOption === "DIRECT_PAYMENT"
//           ? {
//               ...paymentEvidence,
//               paidAmount: totalCartAmount,
//               methodType: effectiveDirectPayment?.methodType || "MPESA_PAYBILL",
//             }
//           : undefined;

//       const response = await axios.post(`${API_URL}/api/v1/public/order`, {
//         slug,
//         customerName,
//         customerPhone,
//         deliveryAddress,
//         notes,
//         items: cart,
//         paymentOption: backendPaymentOption,
//         paymentEvidence: backendPaymentEvidence,
//         checkoutRequestId: activeReqId,
//       });

//       const serverData = response.data?.data || {};
//       const isAutoVerified =
//         serverData.paymentStatus === "PAID" || serverData.verified === true;

//       const assignedPickupCode =
//         serverData.pickupCode ||
//         generatePickupCode(serverData.orderId || serverData.saleId);
//       const fullOrderData = {
//         ...serverData,
//         pickupCode: assignedPickupCode,
//         orderedByName: customerName,
//         paymentOption: backendPaymentOption,
//         paymentEvidence: backendPaymentEvidence,
//         transactionCode:
//           paymentOption === "DIRECT_PAYMENT"
//             ? paymentEvidence.transactionCode || serverData.transactionCode
//             : null,
//         paymentStatus:
//           paymentOption === "DIRECT_PAYMENT"
//             ? isAutoVerified
//               ? "PAID"
//               : "AWAITING_VERIFICATION"
//             : paymentOption === "PAY_UPFRONT"
//               ? "PENDING_STK"
//               : "PAY_ON_DELIVERY",
//         mpesaReceipt:
//           paymentEvidence.transactionCode || serverData.transactionCode || null,
//       };

//       setOrderSuccess(fullOrderData);
//       try {
//         const passToSave = {
//           ...fullOrderData,
//           savedAt: Date.now(),
//           businessName: listing?.businessName,
//         };
//         localStorage.setItem(
//           `hlynk_order_pass_${slug}`,
//           JSON.stringify(passToSave),
//         );
//         setSavedOrderPass(passToSave);
//       } catch (_) {}

//       setCart([]);
//       setCustomerName("");
//       setCustomerPhone("");
//       setDeliveryAddress("");
//       setNotes("");
//       setMpesaPhone("");
//       setPaymentEvidence({ transactionCode: "" });
//       setCheckoutRequestId(null);
//       setStkStatus("IDLE");
//       setIsOrdering(false);
//       setIsCartOpen(false);

//       // toast.success("Order submitted successfully");
//     } catch (err: any) {
//       toast.error(
//         err.response?.data?.message ||
//           "Failed to submit order. Please try again.",
//       );
//     } finally {
//       setSubmittingOrder(false);
//     }
//   };

//   useEffect(() => {
//     if (!orderSuccess?.saleId || orderSuccess.paymentOption !== "PAY_UPFRONT")
//       return;
//     if (
//       orderSuccess.paymentStatus === "PAID" ||
//       orderSuccess.paymentStatus === "CANCELLED" ||
//       orderSuccess.paymentStatus === "FAILED" ||
//       orderSuccess.paymentStatus === "TIMED_OUT"
//     )
//       return;

//     let pollAttempts = 0;
//     const maxPolls = 12; // 12 polls * 3s = 36 seconds maximum spinning

//     const interval = setInterval(async () => {
//       pollAttempts++;
//       try {
//         const res = await axios.get(
//           `${API_URL}/api/v1/public/order-status/${orderSuccess.saleId}`,
//         );
//         if (res.data.success && res.data.data) {
//           const { status, statusLabel, mpesaReceipt } = res.data.data;
//           if (status === 0 || statusLabel === "PAID") {
//             setOrderSuccess((prev: any) =>
//               prev ? { ...prev, paymentStatus: "PAID", mpesaReceipt } : null,
//             );
//             toast.success(`M-Pesa payment received! Receipt: ${mpesaReceipt}`);
//             clearInterval(interval);
//             return;
//           } else if (
//             status === 3 ||
//             statusLabel === "CANCELLED" ||
//             status === 4 ||
//             statusLabel === "FAILED"
//           ) {
//             setOrderSuccess((prev: any) =>
//               prev ? { ...prev, paymentStatus: "CANCELLED" } : null,
//             );
//             toast.error("M-Pesa payment was cancelled or failed.");
//             clearInterval(interval);
//             return;
//           }
//         }
//       } catch (e) {
//         // ignore polling errors silently
//       }

//       if (pollAttempts >= maxPolls) {
//         clearInterval(interval);
//         setOrderSuccess((prev: any) =>
//           prev && prev.paymentStatus === "PENDING_STK"
//             ? { ...prev, paymentStatus: "TIMED_OUT" }
//             : prev,
//         );
//       }
//     }, 3000);

//     return () => clearInterval(interval);
//   }, [
//     orderSuccess?.saleId,
//     orderSuccess?.paymentOption,
//     orderSuccess?.paymentStatus,
//   ]);

//   useEffect(() => {
//     if (!slug) return;

//     setLoading(true);
//     setError(null);

//     const endpoint = isShopPath
//       ? `${API_URL}/api/v1/public/shop/${slug}`
//       : `${API_URL}/api/v1/public/stay/${slug}`;

//     axios
//       .get(endpoint)
//       .then((response) => {
//         const data = response.data.data;
//         setListing(data);

//         if (
//           (isShopPath || !data.rooms || data.rooms.length === 0) &&
//           data.products?.length
//         ) {
//           setActiveTab("products");
//         }
//       })
//       .catch((err) => {
//         setError(err.response?.data?.message || "Listing not found");
//       })
//       .finally(() => setLoading(false));
//   }, [slug, isShopPath]);

//   const switchTab = (tab: "rooms" | "products") => {
//     setActiveTab(tab);
//     setSearchQuery("");
//     setFilter("all");
//     setCategoryFilter("all");
//   };

//   const addToCart = (item: {
//     id: string;
//     name: string;
//     price: number;
//     type: "ROOM" | "PRODUCT";
//     imageUrl?: string;
//   }) => {
//     setCart((current) => {
//       const existing = current.find((entry) => entry.id === item.id);

//       if (existing) {
//         return current.map((entry) =>
//           entry.id === item.id
//             ? { ...entry, quantity: entry.quantity + 1 }
//             : entry,
//         );
//       }

//       return [...current, { ...item, quantity: 1 }];
//     });

//     // toast.success(`${item.name} added to cart`);
//   };

//   const updateQuantity = (id: string, delta: number) => {
//     setCart((current) =>
//       current
//         .map((item) =>
//           item.id === id ? { ...item, quantity: item.quantity + delta } : item,
//         )
//         .filter((item) => item.quantity > 0),
//     );
//   };

//   const removeFromCart = (id: string) => {
//     setCart((current) => current.filter((item) => item.id !== id));
//   };

//   const totalCartAmount = useMemo(
//     () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
//     [cart],
//   );

//   const cartItemCount = useMemo(
//     () => cart.reduce((total, item) => total + item.quantity, 0),
//     [cart],
//   );

//   // Show floating header when scrolling upward; hide it when scrolling down.
//   const [headerVisible, setHeaderVisible] = useState(true);
//   const lastScrollYRef = useRef(0);

//   useEffect(() => {
//     let ticking = false;
//     const threshold = 6; // Low threshold so slight touchpad or wheel gestures trigger smoothly

//     const getScrollY = () =>
//       Math.max(
//         0,
//         window.scrollY ||
//           window.pageYOffset ||
//           document.documentElement.scrollTop ||
//           document.body.scrollTop ||
//           0,
//       );

//     lastScrollYRef.current = getScrollY();

//     const onScroll = () => {
//       if (ticking) return;
//       ticking = true;

//       window.requestAnimationFrame(() => {
//         const currentY = getScrollY();
//         const diff = currentY - lastScrollYRef.current;

//         // When near the top of the page, keep header pinned in view
//         if (currentY <= 40) {
//           setHeaderVisible(true);
//           lastScrollYRef.current = currentY;
//         } else if (diff > threshold) {
//           // Scrolling down: hide header (logo & cart slide upward out of sight)
//           setHeaderVisible(false);
//           lastScrollYRef.current = currentY;
//         } else if (diff < -threshold) {
//           // Scrolling up slightly: reveal header immediately
//           setHeaderVisible(true);
//           lastScrollYRef.current = currentY;
//         }

//         ticking = false;
//       });
//     };

//     window.addEventListener("scroll", onScroll, { passive: true });
//     document.addEventListener("scroll", onScroll, { passive: true });
//     return () => {
//       window.removeEventListener("scroll", onScroll);
//       document.removeEventListener("scroll", onScroll);
//     };
//   }, []);

//   if (loading) {
//     return (
//       <div className="grid min-h-screen place-items-center bg-[#f6f6f4]">
//         <InlineLoader
//           size="lg"
//           message="Loading store..."
//           color="text-slate-900"
//         />
//       </div>
//     );
//   }

//   if (error || !listing) {
//     const isLockedError =
//       error?.toLowerCase().includes("business pro") ||
//       error?.toLowerCase().includes("trial");

//     return (
//       <div className="grid min-h-screen place-items-center bg-[#f6f6f4] p-5">
//         <div className="w-full max-w-md rounded-[28px] border border-slate-200 bg-white p-7 text-center shadow-sm">
//           <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-600">
//             {isLockedError ? <Lock size={25} /> : <AlertTriangle size={25} />}
//           </div>

//           <h1 className="mt-5 text-2xl text-slate-950" style={serif}>
//             {isLockedError
//               ? "Business Pro subscription required"
//               : "Store unavailable"}
//           </h1>

//           <p className="mt-2 text-sm leading-6 text-slate-500">
//             {error || "This store or listing does not exist."}
//           </p>

//           <div className="mt-6 grid gap-2">
//             {isLockedError && (
//               <a
//                 href="/login"
//                 className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
//               >
//                 Log in & upgrade
//               </a>
//             )}

//             <a
//               href="/"
//               className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700"
//             >
//               Back to hlynk
//             </a>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const allRooms = listing.rooms || [];
//   const allProducts = listing.products || [];

//   const roomTypes = [
//     ...new Set(allRooms.map((room) => room.type).filter(Boolean)),
//   ];
//   const productCategories = [
//     ...new Set(
//       allProducts
//         .map((product) => product.category || "General")
//         .filter(Boolean),
//     ),
//   ];

//   const normalizedQuery = searchQuery.trim().toLowerCase();

//   const filteredRooms = allRooms
//     .filter((room) => filter === "all" || room.type === filter)
//     .filter(
//       (room) =>
//         !normalizedQuery ||
//         room.title.toLowerCase().includes(normalizedQuery) ||
//         room.type.toLowerCase().includes(normalizedQuery),
//     );

//   const filteredProducts = allProducts
//     .filter(
//       (product) =>
//         categoryFilter === "all" ||
//         (product.category || "General") === categoryFilter,
//     )
//     .filter(
//       (product) =>
//         !normalizedQuery ||
//         product.name.toLowerCase().includes(normalizedQuery) ||
//         (product.category || "").toLowerCase().includes(normalizedQuery),
//     );

//   const activeItems =
//     activeTab === "rooms" && allRooms.length ? allRooms : allProducts;

//   const activeCategories =
//     activeTab === "rooms" ? roomTypes : productCategories;

//   const setActiveCategory = (value: string) => {
//     if (activeTab === "rooms") setFilter(value);
//     else setCategoryFilter(value);
//   };

//   const currentFilter = activeTab === "rooms" ? filter : categoryFilter;

//   const sectionTitle =
//     activeTab === "rooms" ? "Stay your way" : "Popular picks";

//   const sectionSubtitle =
//     activeTab === "rooms"
//       ? "Choose the space that fits your visit."
//       : "Explore what is available in store.";

//   const activeLogo =
//     listing.logoUrl || listing.operationalSettings?.logoUrl || "/fav.png";

//   return (
//     <div
//       className="relative min-h-screen pb-28 text-slate-100 overflow-x-clip selection:bg-emerald-500 selection:text-white"
//       style={{ fontFamily: "'DM Sans', Inter, sans-serif" }}
//     >
//       {/* Floating glass header: slides out on downward scroll and slides back into view on upward scroll. */}
//       <motion.header
//         initial={false}
//         animate={{
//           y: headerVisible ? 0 : "-100%",
//           opacity: headerVisible ? 1 : 0,
//         }}
//         transition={{
//           duration: 0.28,
//           ease: [0.16, 1, 0.3, 1],
//         }}
//         className="sticky top-0 z-[100] border-b border-white/10 backdrop-blur-2xl shadow-xl shadow-black/30 will-change-transform"
//         style={{
//           paddingTop: "max(0.75rem, env(safe-area-inset-top, 0px))",
//           paddingLeft: "max(1rem, env(safe-area-inset-left, 1rem))",
//           paddingRight: "max(1rem, env(safe-area-inset-right, 1rem))",
//           pointerEvents: headerVisible ? "auto" : "none",
//         }}
//       >
//         <div className="mx-auto flex h-[56px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
//           <div className="flex min-w-0 items-center">
//             <a
//               // href="/"
//               className="shrink-0 flex items-center"
//               aria-label={listing.businessName || "Home"}
//             >
//               <img
//                 src={activeLogo}
//                 alt={listing.businessName || "Brand Logo"}
//                 className={`h-9 w-9 sm:h-10 sm:w-10 object-contain ${
//                   activeLogo !== "/fav.png" ? "rounded-lg" : ""
//                 }`}
//                 onError={(e) => {
//                   (e.target as HTMLImageElement).src = "/fav.png";
//                 }}
//               />
//             </a>
//           </div>

//           {/* Glass nav pills */}
//           <nav className="hidden items-center gap-1 md:flex">
//             {[
//               { href: "#catalog", label: "Shop" },
//               { href: "#featured", label: "Featured" },
//               ...(listing.phone
//                 ? [{ href: "#contact", label: "Contact" }]
//                 : []),
//             ].map(({ href, label }) => (
//               <a
//                 key={href}
//                 href={href}
//                 className="rounded-full border border-white/50 bg-white/40 px-4 py-1.5 text-xs font-semibold text-slate-700 backdrop-blur-xl transition hover:bg-white/70 hover:text-slate-950"
//               >
//                 {label}
//               </a>
//             ))}
//           </nav>

//           {/* Glass cart button */}
//           <button
//             type="button"
//             onClick={() => setIsCartOpen(true)}
//             className="relative inline-flex h-10 items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/70 hover:bg-emerald-900/80 px-3.5 text-xs font-semibold text-white shadow-lg shadow-emerald-950/40 backdrop-blur-xl transition active:scale-95"
//           >
//             <ShoppingBag size={15} />
//             <span className="hidden sm:inline">Cart</span>
//             {FESTIVE && (
//               <Holly className="pointer-events-none absolute -right-2 -top-3 h-7 w-7" />
//             )}
//             {cartItemCount > 0 && (
//               <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[10px] font-bold text-slate-950">
//                 {cartItemCount}
//               </span>
//             )}
//           </button>
//         </div>
//       </motion.header>

//       {FESTIVE && bannerOpen && (
//         <FestiveBanner onClose={() => setBannerOpen(false)} />
//       )}

//       <main className="mx-auto max-w-[1440px] px-4 pb-5 sm:px-6 lg:px-8 lg:pb-7">
//         <section className="relative mt-1 overflow-hidden rounded-[26px] bg-slate-950">
//           <img
//             src={listing.bannerUrl || UNIVERSAL_BANNER_IMAGE}
//             alt=""
//             className="absolute inset-0 h-full w-full object-cover"
//             onError={(event) => {
//               event.currentTarget.style.display = "none";
//             }}
//           />
//           <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/15" />
//           {FESTIVE && <HeroFestive />}

//           <div className="relative flex min-h-[300px] items-end p-6 sm:min-h-[350px] sm:p-9 lg:min-h-[390px]">
//             <div className="max-w-2xl">
//               {FESTIVE && <FestiveBadge />}
//               <h1
//                 className="text-4xl leading-[1.02] text-white sm:text-5xl lg:text-6xl"
//                 style={serif}
//               >
//                 {listing.businessName}
//               </h1>

//               <p className="mt-4 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
//                 Browse what is available, choose what you need and order
//                 directly from the business.
//                 {FESTIVE && FESTIVE_COPY.hero}
//               </p>

//               <div className="mt-6 flex flex-wrap gap-2.5">
//                 <a
//                   href="#catalog"
//                   className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-3 text-xs font-bold text-emerald-950 shadow-lg shadow-emerald-950/25 transition hover:bg-emerald-300"
//                 >
//                   Browse collection
//                   <ChevronRight size={15} />
//                 </a>

//                 {listing.phone && (
//                   <a
//                     href={`tel:${listing.phone}`}
//                     className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/15"
//                   >
//                     <Phone size={14} />
//                     Contact
//                   </a>
//                 )}
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* COMPACT STORE INFO — pastel stat cards */}
//         <section
//           className={
//             "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4" +
//             (FESTIVE ? " items-start" : "")
//           }
//         >
//           <InfoCell
//             icon={<ShoppingBag size={16} />}
//             label="Collection"
//             value={`${activeItems.length} item${activeItems.length === 1 ? "" : "s"} available${FESTIVE ? FESTIVE_COPY.collection : ""}`}
//             bgClass="bg-[#C8F3DC]"
//             ornament={FESTIVE ? <GiftBox /> : undefined}
//             tone="text-emerald-950"
//           />
//           <InfoCell
//             icon={<CheckCircle2 size={16} />}
//             label="Ordering"
//             value={
//               "Direct ordering available" +
//               (FESTIVE ? FESTIVE_COPY.ordering : "")
//             }
//             bgClass="bg-[#CBE6FF]"
//             ornament={FESTIVE ? <Bells /> : undefined}
//             tone="text-sky-950"
//           />
//           <InfoCell
//             icon={<MapPin size={16} />}
//             label="Location"
//             value={
//               (listing.location || "Contact business") +
//               (FESTIVE ? FESTIVE_COPY.location : "")
//             }
//             bgClass="bg-[#DFD7FF]"
//             ornament={FESTIVE ? <Bow /> : undefined}
//             tone="text-violet-950"
//           />
//           <InfoCell
//             icon={<Phone size={16} />}
//             label="Contact"
//             value={
//               (listing.phone || "Available through the business") +
//               (FESTIVE ? FESTIVE_COPY.contact : "")
//             }
//             bgClass="bg-[#FCE8B2]"
//             ornament={FESTIVE ? <HollyBell /> : undefined}
//             tone="text-amber-950"
//           />
//         </section>

//         {/* CATALOG */}
//         <section id="catalog" className="mt-10 scroll-mt-24">
//           {allRooms.length > 0 && allProducts.length > 0 && (
//             <div className="mb-7 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
//               <button
//                 type="button"
//                 onClick={() => switchTab("rooms")}
//                 className={`relative rounded-full px-4 py-2.5 text-sm font-semibold border transition ${
//                   activeTab === "rooms"
//                     ? "bg-[#C8F3DC] text-emerald-950 border-emerald-300 shadow-sm"
//                     : "bg-white text-slate-500 border-slate-200 hover:bg-emerald-50/50 hover:text-slate-800"
//                 }`}
//               >
//                 <span className="inline-flex items-center gap-2">
//                   <BedDouble size={16} /> Hospitality
//                 </span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => switchTab("products")}
//                 className={`relative rounded-full px-4 py-2.5 text-sm font-semibold border transition ${
//                   activeTab === "products"
//                     ? "bg-[#CBE6FF] text-sky-950 border-sky-300 shadow-sm"
//                     : "bg-white text-slate-500 border-slate-200 hover:bg-sky-50/50 hover:text-slate-800"
//                 }`}
//               >
//                 <span className="inline-flex items-center gap-2">
//                   <Package size={16} /> Products
//                 </span>
//               </button>
//             </div>
//           )}

//           <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
//             <div>
//               <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
//                 {activeTab === "rooms" ? "Availability" : "Shop the collection"}
//                 {FESTIVE && " · Festive favorites"}
//               </p>
//               <h2
//                 className="mt-1 text-3xl text-slate-950 sm:text-4xl"
//                 style={serif}
//               >
//                 {sectionTitle}
//                 {FESTIVE && " 🎄"}
//               </h2>
//               <p className="mt-2 text-sm text-slate-500">{sectionSubtitle}</p>
//             </div>

//             <div className="flex w-full items-center gap-2 lg:max-w-[470px]">
//               <div className="relative min-w-0 flex-1">
//                 <Search
//                   size={16}
//                   className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
//                 />
//                 <input
//                   type="text"
//                   value={searchQuery}
//                   onChange={(event) => setSearchQuery(event.target.value)}
//                   placeholder={
//                     activeTab === "rooms"
//                       ? "Search spaces..."
//                       : FESTIVE
//                         ? "Search products... (Festive bundles & more)"
//                         : "Search products..."
//                   }
//                   className="h-11 w-full rounded-full border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
//                 />
//                 {searchQuery && (
//                   <button
//                     type="button"
//                     onClick={() => setSearchQuery("")}
//                     className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
//                     aria-label="Clear search"
//                   >
//                     <X size={16} />
//                   </button>
//                 )}
//               </div>

//               {/* Glass view-mode toggle */}
//               <div className="flex h-11 items-center rounded-full border border-emerald-200/70 bg-emerald-50/70 p-1 backdrop-blur-xl shadow-sm">
//                 <button
//                   type="button"
//                   onClick={() => setViewMode("grid")}
//                   className={`grid h-9 w-9 place-items-center rounded-full transition active:scale-95 ${
//                     viewMode === "grid"
//                       ? "bg-[#0D4A3E] text-white shadow-sm"
//                       : "text-emerald-800/60 hover:bg-white/80 hover:text-emerald-950"
//                   }`}
//                   aria-label="Grid view"
//                 >
//                   <LayoutGrid size={16} />
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setViewMode("list")}
//                   className={`grid h-9 w-9 place-items-center rounded-full transition active:scale-95 ${
//                     viewMode === "list"
//                       ? "bg-[#0D4A3E] text-white shadow-sm"
//                       : "text-emerald-800/60 hover:bg-white/80 hover:text-emerald-950"
//                   }`}
//                   aria-label="List view"
//                 >
//                   <List size={16} />
//                 </button>
//               </div>
//             </div>
//           </div>

//           {/* CATEGORY CHIPS */}
//           {activeCategories.length > 1 && (
//             <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
//               <div className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold text-slate-500">
//                 <SlidersHorizontal size={14} />
//                 Filter
//               </div>

//               {/* Glass filter chips */}
//               <button
//                 type="button"
//                 onClick={() => setActiveCategory("all")}
//                 className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold backdrop-blur-xl transition active:scale-95 ${
//                   currentFilter === "all"
//                     ? "border-emerald-300 bg-[#C8F3DC] text-emerald-950 shadow-sm"
//                     : "border-slate-200 bg-white/80 text-slate-600 hover:bg-emerald-50/60"
//                 }`}
//               >
//                 All
//               </button>

//               {activeCategories.map((category, idx) => {
//                 const chipStyles = [
//                   "border-sky-300 bg-[#CBE6FF] text-sky-950",
//                   "border-violet-300 bg-[#DFD7FF] text-violet-950",
//                   "border-amber-300 bg-[#FCE8B2] text-amber-950",
//                   "border-rose-300 bg-[#FFC9D4] text-rose-950",
//                   "border-orange-300 bg-[#FFDCCB] text-orange-950",
//                 ];
//                 const activeChip = chipStyles[idx % chipStyles.length];
//                 return (
//                   <button
//                     key={category}
//                     type="button"
//                     onClick={() => setActiveCategory(category)}
//                     className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold backdrop-blur-xl transition active:scale-95 ${
//                       currentFilter === category
//                         ? `${activeChip} shadow-sm`
//                         : "border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-50"
//                     }`}
//                   >
//                     {category}
//                   </button>
//                 );
//               })}
//             </div>
//           )}

//           <div className="mt-4">
//             {activeTab === "rooms" &&
//               allRooms.length > 0 &&
//               (filteredRooms.length ? (
//                 <div
//                   className={
//                     viewMode === "grid"
//                       ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
//                       : "grid gap-2"
//                   }
//                 >
//                   {filteredRooms.map((room) => {
//                     const images = getItemImages(room);
//                     return (
//                       <CatalogCard
//                         key={room.id}
//                         item={room}
//                         images={images}
//                         image={images[0]}
//                         imageCount={images.length}
//                         onImageClick={() =>
//                           (images.length || room.meta?.description) &&
//                           setGallery({
//                             images,
//                             title: room.title,
//                             description: room.meta?.description,
//                           })
//                         }
//                         onAdd={() =>
//                           addToCart({
//                             id: room.id,
//                             name: room.title,
//                             price: Number(room.basePrice),
//                             type: "ROOM",
//                             imageUrl: images[0],
//                           })
//                         }
//                         ctaLabel="Book"
//                         isList={viewMode === "list"}
//                       />
//                     );
//                   })}
//                 </div>
//               ) : (
//                 <EmptyState query={searchQuery} />
//               ))}

//             {(activeTab === "products" || allRooms.length === 0) &&
//               allProducts.length > 0 &&
//               (filteredProducts.length ? (
//                 <div
//                   className={
//                     viewMode === "grid"
//                       ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
//                       : "grid gap-2"
//                   }
//                 >
//                   {filteredProducts.map((product) => {
//                     const images = getItemImages(product);
//                     return (
//                       <CatalogCard
//                         key={product.id}
//                         item={product}
//                         images={images}
//                         image={images[0]}
//                         imageCount={images.length}
//                         onImageClick={() =>
//                           (images.length || product.description) &&
//                           setGallery({
//                             images,
//                             title: product.name,
//                             description: product.description,
//                           })
//                         }
//                         onAdd={() =>
//                           addToCart({
//                             id: product.id,
//                             name: product.name,
//                             price: Number(product.price),
//                             type: "PRODUCT",
//                             imageUrl: images[0],
//                           })
//                         }
//                         ctaLabel="Add"
//                         isList={viewMode === "list"}
//                       />
//                     );
//                   })}
//                 </div>
//               ) : (
//                 <EmptyState query={searchQuery} />
//               ))}

//             {!allRooms.length && !allProducts.length && <EmptyState query="" />}
//           </div>
//         </section>

//         {/* BRAND / CONTACT FOOTER */}
//         <section
//           id="contact"
//           className="relative mt-14 grid overflow-hidden rounded-[30px] bg-slate-950 text-white lg:grid-cols-[1.25fr_0.75fr]"
//         >
//           {FESTIVE && <FooterFestive />}
//           <div className="relative z-10 p-7 sm:p-10">
//             <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
//               Directly connected
//             </p>
//             <h2
//               className="mt-3 max-w-2xl text-3xl leading-tight sm:text-5xl"
//               style={serif}
//             >
//               {FESTIVE
//                 ? "Holiday questions before you order?"
//                 : "Questions before you order?"}
//               <span className="block italic text-white/65">
//                 Talk to {listing.businessName}.
//               </span>
//             </h2>

//             <div className="mt-7 flex flex-wrap gap-3">
//               {listing.phone && (
//                 <>
//                   <a
//                     href={`tel:${listing.phone.replace(/[^0-9+\-()\s]/g, "")}`}
//                     className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold text-slate-950 transition hover:bg-slate-100"
//                   >
//                     <Phone size={15} />
//                     Call business
//                   </a>

//                   <a
//                     href={`https://wa.me/${formatWhatsAppNumber(listing.phone)}`}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/15"
//                   >
//                     <MessageCircle size={15} />
//                     WhatsApp
//                   </a>
//                 </>
//               )}
//             </div>
//           </div>

//           <div className="relative z-10 flex items-end bg-white/[0.035] p-7 sm:p-10">
//             <div>
//               <div className="flex items-center gap-1 text-amber-300">
//                 <Star size={15} fill="currentColor" />
//                 <Star size={15} fill="currentColor" />
//                 <Star size={15} fill="currentColor" />
//                 <Star size={15} fill="currentColor" />
//                 <Star size={15} fill="currentColor" />
//               </div>
//               <p className="mt-4 text-sm leading-7 text-white/70">
//                 Browse, select and send your order directly. The business will
//                 follow up using the contact details you provide.
//                 {FESTIVE && FESTIVE_COPY.footer}
//               </p>
//               <p className="mt-5 text-xs font-semibold text-white">
//                 Powered by{" "}
//                 <a
//                   href="https://hlynk.co.ke"
//                   className="hover:underline text-emerald-600 "
//                 >
//                   hlynk
//                 </a>
//               </p>
//             </div>
//           </div>
//         </section>
//       </main>

//       {/* MOBILE / GLOBAL CART BAR glass pill */}
//       <AnimatePresence>
//         {cart.length > 0 && !isCartOpen && (
//           <motion.div
//             initial={{ y: 80, opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             exit={{ y: 80, opacity: 0 }}
//             className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl"
//           >
//             <button
//               type="button"
//               onClick={() => {
//                 setIsCartOpen(true);
//                 setIsOrdering(true);
//               }}
//               className="stay-neu-pill-active flex w-full items-center justify-between rounded-full p-3 pl-4 text-left text-white active:scale-[0.98] transition"
//             >
//               <span className="flex min-w-0 items-center gap-3">
//                 <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-slate-950">
//                   {cartItemCount}
//                 </span>
//                 <span className="min-w-0">
//                   <span className="block text-[10px] font-bold uppercase tracking-[0.13em] text-white/45">
//                     Your cart
//                   </span>
//                   <span className="block truncate text-sm font-bold">
//                     {formatPrice(totalCartAmount)}
//                   </span>
//                 </span>
//               </span>

//               <span className="rounded-full bg-white px-4 py-3 text-xs font-bold text-slate-950">
//                 Checkout
//               </span>
//             </button>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* CART DRAWER / MOBILE BOTTOM SHEET */}
//       <AnimatePresence>
//         {isCartOpen && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             onClick={() => setIsCartOpen(false)}
//             className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/40 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-stretch sm:justify-end sm:p-0"
//             role="presentation"
//           >
//             <motion.aside
//               initial={{ opacity: 0, y: 28 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: 28 }}
//               transition={{ type: "spring", damping: 28, stiffness: 280 }}
//               onClick={(event) => event.stopPropagation()}
//               role="dialog"
//               aria-modal="true"
//               aria-label="Your cart"
//               className="stay-neu-surface flex h-[88dvh] max-h-[88dvh] w-full max-w-[520px] flex-col overflow-hidden rounded-[28px] sm:h-full sm:max-h-full sm:rounded-none"
//             >
//               {/* Colored drawer header */}
//               <div
//                 className="flex items-center justify-between bg-gradient-to-r from-[#0F5947] to-[#176B55] px-5 pb-5 sm:px-7 text-white"
//                 style={{
//                   paddingTop:
//                     "max(1.75rem, calc(env(safe-area-inset-top, 0px) + 1.25rem))",
//                 }}
//               >
//                 <div>
//                   <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-200">
//                     {isOrdering ? "Checkout" : "Your selection"}
//                   </p>
//                   <h2 className="mt-1 text-2xl text-white" style={serif}>
//                     Your cart
//                   </h2>
//                 </div>

//                 {/* Glass close button */}
//                 <button
//                   type="button"
//                   onClick={() => setIsCartOpen(false)}
//                   className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/10 text-white/80 backdrop-blur-xl transition hover:bg-white/20 hover:text-white active:scale-95"
//                   aria-label="Close cart"
//                 >
//                   <X size={18} />
//                 </button>
//               </div>

//               <div className="flex-1 overflow-y-auto px-5 bg-[#FFFDF8] text-slate-900 py-5 sm:px-7">
//                 {!cart.length ? (
//                   <div className="grid min-h-[50vh] place-items-center text-center">
//                     <div>
//                       <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
//                         <ShoppingBag size={24} />
//                       </div>
//                       <h3 className="mt-4 text-lg font-semibold text-slate-950">
//                         Your cart is empty
//                       </h3>
//                       <p className="mt-1 text-sm text-slate-500">
//                         Add something from the collection to continue.
//                       </p>
//                     </div>
//                   </div>
//                 ) : (
//                   <>
//                     <div className="space-y-3">
//                       {cart.map((item) => (
//                         <div
//                           key={item.id}
//                           className="flex gap-3 rounded-[20px] border border-slate-200 bg-white p-3"
//                         >
//                           <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
//                             {item.imageUrl ? (
//                               <img
//                                 src={item.imageUrl}
//                                 alt={item.name}
//                                 className="h-full w-full object-cover"
//                               />
//                             ) : (
//                               <div className="grid h-full place-items-center text-slate-400">
//                                 <Package size={20} />
//                               </div>
//                             )}
//                           </div>

//                           <div className="min-w-0 flex flex-1 flex-col">
//                             <div className="flex items-start justify-between gap-2">
//                               <div className="min-w-0">
//                                 <p className="truncate text-sm font-semibold text-slate-950">
//                                   {item.name}
//                                 </p>
//                                 <p className="mt-1 text-xs font-medium text-slate-500">
//                                   {formatPrice(item.price)}
//                                 </p>
//                               </div>

//                               <button
//                                 type="button"
//                                 onClick={() => removeFromCart(item.id)}
//                                 className="p-1 text-slate-400 transition hover:text-rose-600"
//                                 aria-label={`Remove ${item.name}`}
//                               >
//                                 <Trash2 size={16} />
//                               </button>
//                             </div>

//                             <div className="mt-auto flex items-center justify-between">
//                               <div className="flex items-center rounded-full border border-slate-200 p-1">
//                                 <button
//                                   type="button"
//                                   onClick={() => updateQuantity(item.id, -1)}
//                                   className="grid h-7 w-7 place-items-center rounded-full text-slate-600 hover:bg-slate-100"
//                                   aria-label="Decrease quantity"
//                                 >
//                                   <Minus size={13} />
//                                 </button>
//                                 <span className="w-7 text-center text-xs font-bold">
//                                   {item.quantity}
//                                 </span>
//                                 <button
//                                   type="button"
//                                   onClick={() => updateQuantity(item.id, 1)}
//                                   className="grid h-7 w-7 place-items-center rounded-full text-slate-600 hover:bg-slate-100"
//                                   aria-label="Increase quantity"
//                                 >
//                                   <Plus size={13} />
//                                 </button>
//                               </div>

//                               <span className="text-sm font-bold text-slate-950">
//                                 {formatPrice(item.price * item.quantity)}
//                               </span>
//                             </div>
//                           </div>
//                         </div>
//                       ))}
//                     </div>

//                     <div className="mt-6 pt-4">
//                       {!isOrdering ? (
//                         <button
//                           type="button"
//                           onClick={() => setIsOrdering(true)}
//                           className="w-full rounded-full bg-[#0D4A3E] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/15 transition hover:bg-[#0A3D33]"
//                         >
//                           Continue to checkout
//                         </button>
//                       ) : (
//                         <form
//                           onSubmit={handleOrderSubmit}
//                           className="space-y-4"
//                         >
//                           <div className="grid gap-4">
//                             <Field
//                               label="Your full name *"
//                               value={customerName}
//                               onChange={setCustomerName}
//                               placeholder="e.g. John Doe"
//                               required
//                             />

//                             <Field
//                               label="Phone number *"
//                               value={customerPhone}
//                               onChange={setCustomerPhone}
//                               placeholder="e.g. 0712345678"
//                               type="tel"
//                               required
//                             />

//                             <Field
//                               label="Delivery address / location"
//                               value={deliveryAddress}
//                               onChange={setDeliveryAddress}
//                               placeholder="e.g. Westlands, Nairobi"
//                             />

//                             <div>
//                               <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
//                                 Special instructions
//                               </label>
//                               <textarea
//                                 rows={2}
//                                 value={notes}
//                                 onChange={(event) =>
//                                   setNotes(event.target.value)
//                                 }
//                                 placeholder="Any specific requests?"
//                                 className="stay-neu-well w-full resize-none rounded-2xl px-4 py-3 text-sm outline-none transition placeholder:text-slate-400"
//                               />
//                             </div>

//                             {/* PAYMENT METHOD SELECTION */}
//                             <div>
//                               <label className="mb-2 block text-[11px] font-bold tracking-[0.12em] text-slate-400">
//                                 Payment Method
//                               </label>
//                               {(() => {
//                                 const count =
//                                   (hasDirectPayment ? 1 : 0) +
//                                   1 +
//                                   (listing?.hasMpesaGateway ? 1 : 0);
//                                 const gridCols =
//                                   count === 3
//                                     ? "grid-cols-3"
//                                     : count === 2
//                                       ? "grid-cols-2"
//                                       : "grid-cols-1";
//                                 return (
//                                   <div className={`grid gap-2 ${gridCols}`}>
//                                     {hasDirectPayment &&
//                                       effectiveDirectPayment && (
//                                         <button
//                                           type="button"
//                                           onClick={() => {
//                                             setPaymentOption("DIRECT_PAYMENT");
//                                             setStkStatus("IDLE");
//                                             setCheckoutRequestId(null);
//                                           }}
//                                           className={`flex flex-col justify-between rounded-2xl border p-3 sm:p-3.5 text-left transition ${
//                                             paymentOption === "DIRECT_PAYMENT"
//                                               ? "border-emerald-300 bg-[#C8F3DC] text-emerald-950 shadow-sm"
//                                               : "border-slate-200 bg-white text-slate-700 hover:bg-emerald-50/50"
//                                           }`}
//                                         >
//                                           <div className="flex items-center gap-2">
//                                             <Wallet
//                                               size={15}
//                                               className={
//                                                 paymentOption ===
//                                                 "DIRECT_PAYMENT"
//                                                   ? "text-emerald-900"
//                                                   : "text-slate-500"
//                                               }
//                                             />
//                                             <span className="text-xs font-bold leading-tight">
//                                               Pay Directly
//                                             </span>
//                                           </div>
//                                           <span
//                                             className={`mt-2 text-[10px] sm:text-[11px] leading-tight ${paymentOption === "DIRECT_PAYMENT" ? "text-emerald-900/75" : "text-slate-500"}`}
//                                           >
//                                             Guided M-Pesa payment
//                                           </span>
//                                         </button>
//                                       )}

//                                     <button
//                                       type="button"
//                                       onClick={() => {
//                                         setPaymentOption("PAY_ON_DELIVERY");
//                                         setStkStatus("IDLE");
//                                         setCheckoutRequestId(null);
//                                       }}
//                                       className={`flex flex-col justify-between rounded-2xl border p-3 sm:p-3.5 text-left transition ${
//                                         paymentOption === "PAY_ON_DELIVERY"
//                                           ? "border-sky-300 bg-[#CBE6FF] text-sky-950 shadow-sm"
//                                           : "border-slate-200 bg-white text-slate-700 hover:bg-sky-50/50"
//                                       }`}
//                                     >
//                                       <div className="flex items-center gap-2">
//                                         <Truck
//                                           size={15}
//                                           className={
//                                             paymentOption === "PAY_ON_DELIVERY"
//                                               ? "text-sky-900"
//                                               : "text-slate-500"
//                                           }
//                                         />
//                                         <span className="text-xs font-bold leading-tight">
//                                           Pay on Delivery
//                                         </span>
//                                       </div>
//                                       <span
//                                         className={`mt-2 text-[10px] sm:text-[11px] leading-tight ${paymentOption === "PAY_ON_DELIVERY" ? "text-sky-900/75" : "text-slate-500"}`}
//                                       >
//                                         Pay upon collection
//                                       </span>
//                                     </button>

//                                     {listing?.hasMpesaGateway && (
//                                       <button
//                                         type="button"
//                                         onClick={() =>
//                                           setPaymentOption("PAY_UPFRONT")
//                                         }
//                                         className={`flex flex-col justify-between rounded-2xl border p-3 sm:p-3.5 text-left transition ${
//                                           paymentOption === "PAY_UPFRONT"
//                                             ? "border-violet-300 bg-[#DFD7FF] text-violet-950 shadow-sm"
//                                             : "border-slate-200 bg-white text-slate-700 hover:bg-violet-50/50"
//                                         }`}
//                                       >
//                                         <div className="flex items-center gap-2">
//                                           <Smartphone
//                                             size={15}
//                                             className={
//                                               paymentOption === "PAY_UPFRONT"
//                                                 ? "text-violet-900"
//                                                 : "text-slate-400"
//                                             }
//                                           />
//                                           <span className="text-xs font-bold leading-tight">
//                                             STK Push
//                                           </span>
//                                         </div>
//                                         <span
//                                           className={`mt-2 text-[10px] sm:text-[11px] leading-tight ${paymentOption === "PAY_UPFRONT" ? "text-violet-900/75" : "text-slate-500"}`}
//                                         >
//                                           Instant PIN prompt
//                                         </span>
//                                       </button>
//                                     )}
//                                   </div>
//                                 );
//                               })()}
//                             </div>

//                             {/* DIRECT PAYMENT GUIDANCE CARD */}
//                             {paymentOption === "DIRECT_PAYMENT" &&
//                               effectiveDirectPayment && (
//                                 <div className="pt-1">
//                                   <PaymentGuidanceCard
//                                     directPayment={effectiveDirectPayment}
//                                     amount={totalCartAmount}
//                                     orderReference={checkoutRef}
//                                     businessName={listing?.businessName}
//                                     isInteractive={true}
//                                     evidence={paymentEvidence}
//                                     onEvidenceChange={setPaymentEvidence}
//                                     onUploadReceipt={handleUploadReceipt}
//                                     uploadingReceipt={uploadingReceipt}
//                                   />
//                                 </div>
//                               )}

//                             {/* MPESA STK PUSH DETAILS (UPFRONT PAYMENT) */}
//                             {paymentOption === "PAY_UPFRONT" && (
//                               <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
//                                 <Field
//                                   label="M-Pesa Phone Number"
//                                   value={mpesaPhone || customerPhone}
//                                   onChange={setMpesaPhone}
//                                   placeholder="e.g. 0712345678"
//                                   type="tel"
//                                 />

//                                 {stkStatus === "SENT" ? (
//                                   <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 flex items-start gap-2.5 text-emerald-900">
//                                     <CheckCircle2
//                                       size={16}
//                                       className="mt-0.5 shrink-0 text-emerald-600"
//                                     />
//                                     <p className="text-xs font-medium leading-relaxed">
//                                       STK push prompt sent to{" "}
//                                       <span className="font-bold">
//                                         {mpesaPhone || customerPhone}
//                                       </span>
//                                       . Enter your M-Pesa PIN on your phone to
//                                       complete payment.
//                                     </p>
//                                   </div>
//                                 ) : (
//                                   <div className="rounded-xl border border-slate-200 bg-white p-3 flex items-start gap-2 text-slate-600">
//                                     <Smartphone
//                                       size={15}
//                                       className="mt-0.5 shrink-0 text-slate-500"
//                                     />
//                                     <p className="text-xs leading-relaxed">
//                                       An M-Pesa PIN prompt will be sent to{" "}
//                                       <span className="font-semibold text-slate-900">
//                                         {mpesaPhone ||
//                                           customerPhone ||
//                                           "your phone"}
//                                       </span>{" "}
//                                       when you click submit below.
//                                     </p>
//                                   </div>
//                                 )}
//                               </div>
//                             )}
//                           </div>

//                           <div className="rounded-[20px] bg-gradient-to-br from-[#0F5947] to-[#176B55] p-5 text-white shadow-lg">
//                             <div className="flex items-center justify-between">
//                               <span className="text-xs font-medium text-emerald-100/80">
//                                 Total due
//                               </span>
//                               <span className="text-xl font-bold">
//                                 {formatPrice(totalCartAmount)}
//                               </span>
//                             </div>

//                             <button
//                               type="submit"
//                               disabled={submittingOrder}
//                               className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8F3DC] px-5 py-3.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
//                             >
//                               {submittingOrder ? (
//                                 <>
//                                   <ButtonLoader size={16} />
//                                   {paymentOption === "PAY_UPFRONT"
//                                     ? "Initiating STK Push..."
//                                     : "Submitting Order..."}
//                                 </>
//                               ) : paymentOption === "DIRECT_PAYMENT" ? (
//                                 "Confirm & Complete Order"
//                               ) : paymentOption === "PAY_UPFRONT" ? (
//                                 stkStatus === "SENT" ? (
//                                   "Confirm & Complete Order"
//                                 ) : (
//                                   "Pay with M-Pesa & Submit Order"
//                                 )
//                               ) : (
//                                 "Confirm Order (Pay on Delivery)"
//                               )}
//                               {!submittingOrder && <Check size={16} />}
//                             </button>
//                           </div>
//                         </form>
//                       )}
//                     </div>
//                   </>
//                 )}
//               </div>
//             </motion.aside>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* ORDER SUCCESS */}
//       <AnimatePresence>
//         {orderSuccess && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/55 p-4 backdrop-blur-sm"
//           >
//             <motion.div
//               initial={{ y: 18, scale: 0.98 }}
//               animate={{ y: 0, scale: 1 }}
//               exit={{ y: 18, scale: 0.98 }}
//               className="w-full max-w-sm rounded-[28px] bg-[#FFFDF8] p-6 text-center shadow-2xl border border-emerald-100"
//             >
//               <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#C8F3DC] text-emerald-900 shadow-sm">
//                 <CheckCircle2 size={28} />
//               </div>

//               <h2
//                 className="mt-3 text-2xl font-extrabold text-slate-950"
//                 style={serif}
//               >
//                 Order Confirmed!
//               </h2>
//               <p className="mt-1 text-xs text-slate-500">
//                 Thank you,{" "}
//                 <span className="font-semibold text-slate-800">
//                   {orderSuccess.orderedByName}
//                 </span>{" "}
//                 · {listing?.businessName || "Store"}
//               </p>

//               {/* COMPACT PICKUP PASS CARD */}
//               <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#C8F3DC] to-[#CBE6FF] p-4 shadow-sm text-center">
//                 <p className="text-[10px] font-black uppercase tracking-widest text-emerald-950/75 flex items-center justify-center gap-1">
//                   <Sparkles size={12} /> Pickup &amp; Delivery Code
//                 </p>
//                 <div className="mt-1 flex items-center justify-center gap-2">
//                   <span className="text-2xl font-black text-slate-950 tracking-tight font-mono select-all">
//                     {orderSuccess.pickupCode ||
//                       generatePickupCode(orderSuccess.saleId)}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => {
//                       const code =
//                         orderSuccess.pickupCode ||
//                         generatePickupCode(orderSuccess.saleId);
//                       navigator.clipboard.writeText(code);
//                       toast.success(`Copied "${code}"!`);
//                     }}
//                     className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 text-[11px] font-bold text-emerald-900 hover:bg-white transition active:scale-95"
//                   >
//                     <Clipboard size={11} /> Copy
//                   </button>
//                 </div>
//                 <p className="mt-1 text-[11px] text-slate-700">
//                   Show this code at pickup or delivery.
//                 </p>
//               </div>

//               {/* COMPACT PAYMENT STATUS */}
//               <div className="mt-3">
//                 {orderSuccess.paymentOption === "PAY_DIRECT" ? (
//                   orderSuccess.paymentStatus === "PAID" ? (
//                     <div className="rounded-xl bg-[#C8F3DC]/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-950 flex items-center justify-center gap-1.5">
//                       <CheckCircle2
//                         size={15}
//                         className="text-emerald-700 shrink-0"
//                       />
//                       <span>
//                         Paid{" "}
//                         {orderSuccess.transactionCode
//                           ? `· ${orderSuccess.transactionCode}`
//                           : ""}
//                       </span>
//                     </div>
//                   ) : (
//                     <div className="rounded-xl bg-[#FCE8B2] px-3.5 py-2.5 text-xs font-semibold text-amber-950 flex items-center justify-center gap-1.5">
//                       <Clock size={15} className="text-amber-700 shrink-0" />
//                       <span>
//                         Awaiting verification{" "}
//                         {orderSuccess.transactionCode
//                           ? `· ${orderSuccess.transactionCode}`
//                           : ""}
//                       </span>
//                     </div>
//                   )
//                 ) : orderSuccess.paymentOption === "PAY_UPFRONT" ? (
//                   orderSuccess.paymentStatus === "PAID" ? (
//                     <div className="rounded-xl bg-[#C8F3DC]/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-950 flex items-center justify-center gap-1.5">
//                       <CheckCircle2
//                         size={15}
//                         className="text-emerald-700 shrink-0"
//                       />
//                       <span>
//                         M-Pesa Paid{" "}
//                         {orderSuccess.mpesaReceipt
//                           ? `· ${orderSuccess.mpesaReceipt}`
//                           : ""}
//                       </span>
//                     </div>
//                   ) : orderSuccess.paymentStatus === "CANCELLED" ||
//                     orderSuccess.paymentStatus === "FAILED" ||
//                     orderSuccess.paymentStatus === "TIMED_OUT" ? (
//                     <div className="rounded-xl bg-[#FFC9D4] p-3 text-xs text-rose-950 space-y-2">
//                       <div className="flex items-center justify-center gap-1.5 font-bold">
//                         <AlertTriangle size={14} />
//                         <span>M-Pesa not completed</span>
//                       </div>
//                       <button
//                         type="button"
//                         onClick={() =>
//                           setOrderSuccess((prev: any) =>
//                             prev
//                               ? {
//                                   ...prev,
//                                   paymentOption: "PAY_ON_DELIVERY",
//                                   paymentStatus: "PAY_ON_DELIVERY",
//                                 }
//                               : null,
//                           )
//                         }
//                         className="w-full py-1.5 bg-white/90 text-rose-950 font-semibold text-xs rounded-lg hover:bg-white transition flex items-center justify-center gap-1.5"
//                       >
//                         <Truck size={13} /> Switch to Pay on Delivery
//                       </button>
//                     </div>
//                   ) : (
//                     <div className="rounded-xl bg-[#FCE8B2] px-3.5 py-2.5 text-xs font-semibold text-amber-950 flex items-center justify-center gap-2">
//                       <ButtonLoader size={14} className="text-amber-700" />
//                       <span>Enter M-Pesa PIN on your phone…</span>
//                     </div>
//                   )
//                 ) : (
//                   <div className="rounded-xl bg-[#CBE6FF] px-3.5 py-2.5 text-xs font-semibold text-sky-950 flex items-center justify-center gap-1.5">
//                     <Truck size={15} className="text-sky-800 shrink-0" />
//                     <span>Pay on Delivery</span>
//                   </div>
//                 )}
//               </div>

//               <div className="mt-5 grid gap-2">
//                 {listing?.phone &&
//                   (() => {
//                     const code =
//                       orderSuccess.pickupCode ||
//                       generatePickupCode(orderSuccess.saleId);
//                     const waText =
//                       orderSuccess.paymentOption === "PAY_DIRECT"
//                         ? `Hey ${listing.businessName}, I just placed order "${code}" and paid directly. Name: ${orderSuccess.orderedByName}${orderSuccess.transactionCode ? `, M-Pesa Code: ${orderSuccess.transactionCode}` : ""}. Total: KES ${Number(orderSuccess.totalAmount || 0).toLocaleString()}.`
//                         : orderSuccess.paymentOption === "PAY_UPFRONT"
//                           ? `Hey ${listing.businessName}, I just placed order "${code}" (${orderSuccess.paymentStatus === "PAID" ? `Paid Upfront M-Pesa Receipt: ${orderSuccess.mpesaReceipt}` : "M-Pesa STK Prompt Sent"}). My name is ${orderSuccess.orderedByName}.`
//                           : `Hey ${listing.businessName}, I just placed order "${code}" (Pay on Delivery / Collection). My name is ${orderSuccess.orderedByName}.`;

//                     return (
//                       <a
//                         href={`https://wa.me/${formatWhatsAppNumber(listing.phone)}?text=${encodeURIComponent(waText)}`}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="flex items-center justify-center gap-2 rounded-full bg-[#0D4A3E] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#0A3D33]"
//                       >
//                         <MessageCircle size={16} />
//                         WhatsApp "{code}"
//                       </a>
//                     );
//                   })()}

//                 <button
//                   type="button"
//                   onClick={() => setOrderSuccess(null)}
//                   className="rounded-full bg-[#FCEFD9] px-5 py-2.5 text-sm font-semibold text-amber-950 transition hover:bg-[#FCE8B2]"
//                 >
//                   Done
//                 </button>
//               </div>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* PERSISTENT PICKUP BADGE (Shows if user has an active order within 24h) */}
//       {!orderSuccess && savedOrderPass && (
//         <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 max-w-sm w-[calc(100%-2rem)] animate-bounce-short">
//           <div className="bg-slate-950 text-white rounded-2xl px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3">
//             <div className="flex items-center gap-2.5 min-w-0">
//               <div className="min-w-0">
//                 <p className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
//                   Active Pickup Name
//                 </p>
//                 <p className="text-xs font-mono font-bold truncate">
//                   "
//                   {savedOrderPass.pickupCode ||
//                     generatePickupCode(savedOrderPass.saleId)}
//                   "
//                 </p>
//               </div>
//             </div>
//             <div className="flex items-center gap-1.5 shrink-0">
//               <button
//                 type="button"
//                 onClick={() => setOrderSuccess(savedOrderPass)}
//                 className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg transition"
//               >
//                 View Ticket
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   localStorage.removeItem(`hlynk_order_pass_${slug}`);
//                   setSavedOrderPass(null);
//                 }}
//                 className="p-1 text-slate-400 hover:text-white transition"
//                 title="Dismiss"
//               >
//                 <X size={14} />
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* GALLERY */}
//       <AnimatePresence>
//         {gallery && (
//           <GalleryModal
//             images={gallery.images}
//             title={gallery.title}
//             description={gallery.description}
//             onClose={() => setGallery(null)}
//           />
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

// function InfoCell({
//   icon,
//   label,
//   value,
//   bgClass = "bg-white",
//   tone = "text-slate-700",
//   ornament,
// }: {
//   icon: ReactNode;
//   label: string;
//   value: string;
//   bgClass?: string;
//   tone?: string;
//   ornament?: ReactNode;
// }) {
//   return (
//     <div
//       className={`${bgClass} relative flex min-w-0 items-start gap-3 rounded-2xl p-4 shadow-sm`}
//     >
//       <div className={`mt-0.5 ${tone} opacity-80`}>{icon}</div>
//       <div className={`min-w-0 ${ornament ? "pr-6" : ""}`}>
//         <p
//           className={`text-[10px] font-bold uppercase tracking-[0.13em] ${tone} opacity-70`}
//         >
//           {label}
//         </p>
//         <p
//           className={`mt-1 text-xs font-semibold ${ornament ? "break-words" : "truncate"} ${tone}`}
//         >
//           {value}
//         </p>
//       </div>
//       {ornament && (
//         <span
//           aria-hidden
//           className="pointer-events-none absolute -right-2 -top-3 h-11 w-11"
//         >
//           {ornament}
//         </span>
//       )}
//     </div>
//   );
// }

// function Field({
//   label,
//   value,
//   onChange,
//   placeholder,
//   type = "text",
//   required = false,
// }: {
//   label: string;
//   value: string;
//   onChange: (value: string) => void;
//   placeholder: string;
//   type?: string;
//   required?: boolean;
// }) {
//   return (
//     <div>
//       <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
//         {label}
//       </label>
//       <input
//         type={type}
//         required={required}
//         value={value}
//         onChange={(event) => onChange(event.target.value)}
//         placeholder={placeholder}
//         className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400"
//       />
//     </div>
//   );
// }

import {
  useEffect,
  useId,
  useMemo,
  useState,
  useRef,
  type FormEvent,
  type ReactNode,
} from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  BedDouble,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  X,
  AlertTriangle,
  Lock,
  SlidersHorizontal,
  Truck,
  Smartphone,
  Wallet,
  Clock,
  Clipboard,
  Tag,
} from "lucide-react";
import { generatePickupCode } from "../lib/utils/pickupCode";
import InlineLoader, { ButtonLoader } from "../components/shared/InlineLoader";
import PaymentGuidanceCard, {
  DirectPaymentConfig,
  PaymentEvidence,
} from "../components/shared/PaymentGuidanceCard";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

// Universal storefront banner. Add the image at public/store-banner.jpg.
const UNIVERSAL_BANNER_IMAGE = "/store-banner.jpg";

const FONT_LINK_ID = "hlynk-store-fonts";

function useStoreFonts() {
  useEffect(() => {
    if (document.getElementById(FONT_LINK_ID)) return;

    const link = document.createElement("link");
    link.id = FONT_LINK_ID;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap";
    document.head.appendChild(link);
  }, []);
}

const serif = { fontFamily: "'Playfair Display', Georgia, serif" };

const STAY_NEUMORPHIC_CSS = `
  .stay-neu-bg {
    background: radial-gradient(circle at 12% 10%, #f4faf7 0%, #eaf1ee 48%, #e2ebe7 100%);
  }
  .stay-neu-card {
    background: linear-gradient(145deg, #f4faf8, #e3ece9);
    border: none;
    box-shadow: 9px 9px 20px rgba(154, 173, 166, 0.56), -8px -8px 18px rgba(255, 255, 255, 0.96);
    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .stay-neu-card:hover {
    transform: translateY(-2px);
    box-shadow: 13px 13px 26px rgba(146, 166, 159, 0.64), -10px -10px 22px rgba(255, 255, 255, 0.99);
  }
  .stay-neu-surface {
    background: linear-gradient(145deg, #f3f8f6, #e5eeeb);
    border: none;
    box-shadow: 18px 20px 40px rgba(15, 23, 42, 0.22), -10px -10px 24px rgba(255, 255, 255, 0.85);
  }
  .stay-neu-well {
    background: #e7efec;
    border: none;
    box-shadow: inset 5px 5px 10px rgba(160, 177, 171, 0.62), inset -5px -5px 10px rgba(255, 255, 255, 0.95);
  }
  .stay-neu-well:focus-within,
  .stay-neu-well:focus {
    box-shadow: inset 5px 5px 10px rgba(160, 177, 171, 0.68), inset -5px -5px 10px rgba(255, 255, 255, 0.98), 0 0 0 2px rgba(13, 74, 62, 0.18);
  }
  .stay-neu-pill {
    background: linear-gradient(145deg, #f6fbf9, #e4edea);
    border: none;
    box-shadow: 6px 6px 13px rgba(158, 175, 169, 0.54), -5px -5px 12px rgba(255, 255, 255, 0.96);
  }
  .stay-neu-pill:hover {
    box-shadow: 8px 8px 16px rgba(152, 169, 163, 0.62), -6px -6px 14px rgba(255, 255, 255, 0.99);
  }
  .stay-neu-pill-active {
    background: linear-gradient(145deg, #136151, #0a3c32);
    border: none;
    box-shadow: 6px 6px 14px rgba(10, 60, 50, 0.38), -4px -4px 10px rgba(255, 255, 255, 0.72), inset 1px 1px 2px rgba(255, 255, 255, 0.18);
  }
  .stay-neu-info {
    border: none;
    box-shadow: 8px 8px 18px rgba(152, 169, 166, 0.48), -7px -7px 15px rgba(255, 255, 255, 0.92), inset 1px 1px 2px rgba(255, 255, 255, 0.6);
  }
  .stay-neu-hero {
    border: none;
    box-shadow: 16px 20px 38px rgba(15, 23, 42, 0.24), -8px -8px 20px rgba(255, 255, 255, 0.85);
  }
`;

/* ═══════════════════════════════════════════════════════════════
   FESTIVE LAYER
   Set FESTIVE to false to switch every decoration and every festive
   line of copy off at once. Edit FESTIVE_COPY to change the wording.
   ═══════════════════════════════════════════════════════════════ */

const FESTIVE = true;

const FESTIVE_COPY = {
  banner:
    "🎄 Order early for the festive season! Free holiday delivery on orders over KES 5,000 - Holiday hours active 🎁",
  hero: " Celebrate the festive season with fresh ingredients and holiday treats!",
  collection: " • Holiday Specials",
  ordering: " • Christmas & New Year delivery open",
  location: " • Holiday pickup ready",
  contact: " • 24/7 Holiday support",
  footer: " Fast festive delivery! 🎄",
};

type Cls = { className?: string };

function Sparkle({ size = 14, delay = 0 }: { size?: number; delay?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="animate-pulse"
      style={{
        animationDelay: `${delay}s`,
        animationDuration: "1s",
        filter: "drop-shadow(0 0 4px rgba(255,226,150,.95))",
      }}
      aria-hidden
    >
      <path
        d="M12 0C12.8 8 16 11.2 24 12C16 12.8 12.8 16 12 24C11.2 16 8 12.8 0 12C8 11.2 11.2 8 12 0Z"
        fill="#FFEFC2"
      />
    </svg>
  );
}

function Snowflake({ size = 20 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
      <path d="M12 5l-2.2-1.6M12 5l2.2-1.6M12 19l-2.2 1.6M12 19l2.2 1.6M5.5 8.6l.4 2.7M5.5 8.6l2.6-.9M18.5 15.4l-.4-2.7M18.5 15.4l-2.6.9M5.5 15.4l.4-2.7M5.5 15.4l2.6.9M18.5 8.6l-.4 2.7M18.5 8.6l-2.6-.9" />
    </svg>
  );
}

function Holly({ className = "h-full w-full" }: Cls) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M30 40C18 40 6 32 4 18c14-2 26 6 26 22z" fill="#1E6B3B" />
      <path d="M34 40c12 0 24-8 26-22-14-2-26 6-26 22z" fill="#25803F" />
      <path d="M32 36C24 28 24 14 32 4c8 10 8 24 0 32z" fill="#2E9150" />
      <circle cx="26" cy="45" r="6" fill="#D7263D" />
      <circle cx="38" cy="47" r="6" fill="#C21F36" />
      <circle cx="32" cy="53" r="6" fill="#E23049" />
      <circle cx="24.5" cy="43" r="1.6" fill="#fff" opacity=".7" />
      <circle cx="36.5" cy="45" r="1.6" fill="#fff" opacity=".7" />
      <circle cx="30.5" cy="51" r="1.6" fill="#fff" opacity=".7" />
    </svg>
  );
}

function Bow({ className = "h-full w-full" }: Cls) {
  return (
    <svg viewBox="0 0 48 44" className={className} aria-hidden>
      <path d="M24 22C14 5 1 9 4 21c2 9 14 7 20 1z" fill="#D7263D" />
      <path d="M24 22C34 5 47 9 44 21c-2 9-14 7-20 1z" fill="#E8344B" />
      <path d="M22 24 11 42l9-4 5-10zM26 24l11 18-9-4-5-10z" fill="#B71C30" />
      <path
        d="M9 16c4-4 9-3 13 3"
        stroke="#FF8FA0"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="24" cy="22" r="4.5" fill="#C2203A" />
    </svg>
  );
}

function GiftBox({ className = "h-full w-full" }: Cls) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <g transform="rotate(8 24 28)">
        <rect x="7" y="21" width="34" height="23" rx="3" fill="#D7263D" />
        <rect x="5" y="15" width="38" height="9" rx="2.5" fill="#E8344B" />
        <rect x="21" y="15" width="6" height="29" fill="#F5C451" />
        <path
          d="M24 15c-7-9-14-6-11-2s9 3 11 2zM24 15c7-9 14-6 11-2s-9 3-11 2z"
          fill="#F5C451"
        />
        <circle cx="24" cy="15" r="3" fill="#E5A421" />
      </g>
    </svg>
  );
}

function Bells({ className = "h-full w-full" }: Cls) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <g transform="rotate(-14 16 22)">
        <path d="M8 30c0-9 3-15 8-15s8 6 8 15l3 4H5z" fill="#F2B632" />
        <circle cx="16" cy="37" r="2.6" fill="#B9801A" />
        <path
          d="M10 24c1-4 3-6 5-6"
          stroke="#FFE08A"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <g transform="rotate(14 32 24)">
        <path d="M24 32c0-9 3-15 8-15s8 6 8 15l3 4H21z" fill="#E5A421" />
        <circle cx="32" cy="39" r="2.6" fill="#B9801A" />
      </g>
      <path
        d="M24 12c-6-6-12-4-10 0s8 2 10 0zM24 12c6-6 12-4 10 0s-8 2-10 0z"
        fill="#E23049"
      />
      <circle cx="24" cy="12" r="3.2" fill="#C2203A" />
    </svg>
  );
}

function HollyBell({ className = "h-full w-full" }: Cls) {
  return (
    <div className={`relative ${className}`}>
      <Holly className="absolute inset-0 h-full w-full" />
      <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full bg-gradient-to-br from-amber-100 via-amber-300 to-amber-500 shadow" />
    </div>
  );
}

function Lights({
  width = 180,
  y0 = 4,
  y1 = 26,
  className = "",
}: {
  width?: number;
  y0?: number;
  y1?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const segs = 4;
  const sag = 12;
  const segW = width / segs;
  const colors = ["#FFE9A8", "#FFD36B", "#FFF6DD", "#FFC857"];
  const bulbs: { x: number; y: number; c: string }[] = [];
  let d = `M0,${y0}`;

  for (let i = 0; i < segs; i++) {
    const x0 = i * segW;
    const x1 = x0 + segW;
    const ya = y0 + ((y1 - y0) * i) / segs;
    const yb = y0 + ((y1 - y0) * (i + 1)) / segs;
    const cx = (x0 + x1) / 2;
    const cy = (ya + yb) / 2 + sag * 2;
    d += ` Q${cx},${cy} ${x1},${yb}`;
    [0.18, 0.5, 0.82].forEach((t, k) => {
      bulbs.push({
        x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1,
        y: (1 - t) ** 2 * ya + 2 * (1 - t) * t * cy + t * t * yb,
        c: colors[(i * 3 + k) % colors.length],
      });
    });
  }

  const h = Math.max(y0, y1) + sag + 18;

  return (
    <svg
      viewBox={`0 0 ${width} ${h}`}
      width={width}
      height={h}
      className={className}
      aria-hidden
    >
      <defs>
        <radialGradient id={`glow${uid}`}>
          <stop offset="0" stopColor="#FFE9A8" stopOpacity="1" />
          <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d={d}
        fill="none"
        stroke="#2b2b2b"
        strokeWidth="1.2"
        opacity=".85"
      />
      {bulbs.map((b, i) => (
        <g key={i}>
          <circle
            cx={b.x}
            cy={b.y + 6}
            r="7"
            fill={`url(#glow${uid})`}
            className="animate-pulse"
            style={{
              animationDelay: `${(i % 5) * 0.35}s`,
              animationDuration: ".5s",
            }}
          />
          <rect x={b.x - 1} y={b.y} width="2" height="2" fill="#3a3a3a" />
          <ellipse cx={b.x} cy={b.y + 5.5} rx="2.2" ry="3.2" fill={b.c} />
        </g>
      ))}
    </svg>
  );
}

function FestiveBadge() {
  return (
    <span className="mb-3 inline-flex items-center gap-1.5 rounded bg-amber-300/20 px-3 py-1 text-[10px] font-thin uppercase tracking-[0.14em] text-amber-200 backdrop-blur">
      <Sparkles size={11} /> Festive Edition
    </span>
  );
}

function FestiveBanner({ onClose }: { onClose: () => void }) {
  const flakes: [string, string, number][] = [
    ["1%", "45%", 14],
    ["6%", "5%", 20],
    ["13%", "40%", 26],
    ["88%", "5%", 24],
    ["92%", "45%", 22],
    ["96%", "10%", 16],
  ];
  return (
    <div
      role="region"
      aria-label="Festive announcement"
      className="relative overflow-hidden bg-gradient-to-r from-[#8F1D33] via-[#A3223A] to-[#8F1D33] text-white"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 text-white/25"
      >
        {flakes.map(([left, top, size], i) => (
          <span key={i} className="absolute" style={{ left, top }}>
            <Snowflake size={size} />
          </span>
        ))}
      </div>
      <p className="relative mx-auto flex max-w-[1440px] items-center justify-center px-12 py-2 text-center text-xs font-medium sm:text-[13px]">
        {FESTIVE_COPY.banner}
      </p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
      >
        <X size={14} />
      </button>
    </div>
  );
}

// Lights, sparkles, bokeh, snow and holly laid over the hero banner image.
function HeroFestive() {
  const sparkles: [string, string, number][] = [
    ["21%", "44%", 18],
    ["33%", "35%", 10],
    ["49%", "19%", 8],
    ["54%", "47%", 10],
    ["93%", "36%", 11],
    ["30%", "80%", 9],
  ];
  const bokeh: [string, string, number, string][] = [
    ["50%", "55%", 28, "bg-rose-200/25"],
    ["66%", "52%", 22, "bg-white/20"],
    ["33%", "48%", 14, "bg-rose-100/20"],
    ["12%", "30%", 12, "bg-white/15"],
  ];
  const snow: [string, string, number][] = [
    ["1%", "75%", 18],
    ["2%", "90%", 34],
    ["97%", "60%", 22],
    ["95%", "74%", 16],
    ["90%", "93%", 14],
  ];
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <Lights className="absolute left-0 top-0" y0={26} y1={4} />
      <Lights className="absolute right-0 top-0" y0={4} y1={26} />
      {bokeh.map(([left, top, size, tone], i) => (
        <span
          key={i}
          className={`absolute rounded-full blur-[3px] ${tone}`}
          style={{ left, top, width: size, height: size }}
        />
      ))}
      {sparkles.map(([left, top, size], i) => (
        <span key={i} className="absolute" style={{ left, top }}>
          <Sparkle size={size} delay={i * 0.4} />
        </span>
      ))}
      {snow.map(([left, top, size], i) => (
        <span key={i} className="absolute text-white/55" style={{ left, top }}>
          <Snowflake size={size} />
        </span>
      ))}
      <Holly className="absolute bottom-0 right-1 h-16 w-16" />
    </div>
  );
}

// Lights and sparkles for the dark "Directly connected" footer panel.
function FooterFestive() {
  const sparkles: [string, string, number][] = [
    ["2%", "12%", 18],
    ["58%", "80%", 22],
    ["68%", "20%", 9],
    ["97%", "45%", 14],
    ["60%", "88%", 7],
  ];
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <Lights width={200} y0={2} y1={40} className="absolute right-0 top-0" />
      {sparkles.map(([left, top, size], i) => (
        <span key={i} className="absolute" style={{ left, top }}>
          <Sparkle size={size} delay={i * 0.5} />
        </span>
      ))}
    </div>
  );
}

/* ═══════════════════════════ Types ═══════════════════════════ */

interface Room {
  id: string;
  title: string;
  type: string;
  code?: string;
  parentId?: string;
  basePrice: number;
  status: string;
  meta: {
    roomType?: string;
    amenities?: string[];
    description?: string;
    imageUrl?: string;
    images?: string[];
  };
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stockLevel: number;
  trackStock?: boolean | number;
  imageUrl?: string;
  description?: string;
  type?: string;
}

interface Property {
  id: string;
  title: string;
  meta: { address?: string };
}

interface Listing {
  businessName: string;
  category?: string;
  location?: string;
  phone?: string;
  slug: string;
  businessType?: string;
  logoUrl?: string | null;
  bannerUrl?: string;
  hasMpesaGateway?: boolean;
  directPayment?: DirectPaymentConfig;
  operationalSettings?: any;
  properties: Property[];
  rooms: Room[];
  products: Product[];
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  type: "ROOM" | "PRODUCT";
  imageUrl?: string;
}

interface GalleryState {
  images: string[];
  title: string;
  description?: string;
}

type ViewMode = "grid" | "list";

function formatPrice(price: number) {
  return `KES ${Number(price || 0).toLocaleString()}`;
}

function formatWhatsAppNumber(phone?: string): string {
  if (!phone) return "";
  let cleaned = phone.replace(/[^0-9]/g, "");
  if (
    cleaned.startsWith("0") &&
    (cleaned.length === 10 || cleaned.length === 9)
  ) {
    cleaned = "254" + cleaned.slice(1);
  }
  return cleaned;
}

function getItemImages(item: Room | Product): string[] {
  if ("meta" in item) {
    if (item.meta?.images?.length) return item.meta.images.filter(Boolean);
    if (item.meta?.imageUrl) return [item.meta.imageUrl];
    return [];
  }
  return item.imageUrl ? [item.imageUrl] : [];
}

function GalleryModal({
  images,
  title,
  description,
  onClose,
}: {
  images: string[];
  title: string;
  description?: string;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [images]);

  if (!images.length && !description) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-5xl"
      >
        {images.length > 0 ? (
          <img
            src={images[index]}
            alt={`${title} ${index + 1}`}
            className="max-h-[70vh] w-full rounded-[28px] object-contain"
          />
        ) : (
          <div className="flex w-full h-[30vh] items-center justify-center rounded-[28px] bg-slate-900">
            <span className="text-slate-500">No images available</span>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between px-1 text-sm text-white/70">
          <span className="truncate">{title}</span>
          {images.length > 0 && (
            <span>
              {index + 1} / {images.length}
            </span>
          )}
        </div>

        {description && (
          <div className="mt-2 px-1 pb-2 max-h-[25vh] overflow-y-auto custom-scrollbar">
            <p className="text-sm text-white/90 whitespace-pre-wrap break-words">
              {description}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="stay-neu-pill absolute -top-3 -right-2 grid h-10 w-10 place-items-center rounded-full text-slate-900 transition active:scale-95"
          aria-label="Close gallery"
        >
          <X size={18} />
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setIndex((value) => (value - 1 + images.length) % images.length)
              }
              className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60"
              aria-label="Previous image"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={() => setIndex((value) => (value + 1) % images.length)}
              className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60"
              aria-label="Next image"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="stay-neu-card rounded-[28px] px-6 py-16 text-center">
      <div className="stay-neu-well mx-auto grid h-14 w-14 place-items-center rounded-2xl text-emerald-700">
        <Search size={24} />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">
        Nothing found
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        {query
          ? `No results match "${query}". Try another search.`
          : "There are no items in this category yet."}
      </p>
    </div>
  );
}

function CatalogCard({
  item,
  images = [],
  image,
  imageCount,
  onImageClick,
  onAdd,
  ctaLabel,
  isList,
}: {
  item: Room | Product;
  images?: string[];
  image?: string;
  imageCount: number;
  onImageClick: () => void;
  onAdd: () => void;
  ctaLabel: string;
  isList: boolean;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const title = "title" in item ? item.title : item.name;
  const category = "title" in item ? item.type : item.category || "General";
  const description =
    "title" in item ? item.meta?.description : item.description;
  const price = "title" in item ? Number(item.basePrice) : Number(item.price);
  const fallback =
    "title" in item ? <BedDouble size={24} /> : <Package size={24} />;

  const allImgs = images.length > 0 ? images : image ? [image] : [];
  const activeImg = allImgs[currentIndex] || allImgs[0];

  // Stock awareness:
  // - Untracked products (trackStock: false, reseller / made-to-order) are always available.
  // - Tracked products (trackStock: true) whose count is 0 as a result of sales are Out of stock.
  const isTracked =
    "trackStock" in item ? Boolean((item as any).trackStock) : false;
  const stockLevel = "stockLevel" in item ? Number(item.stockLevel) : null;
  const isOutOfStock = isTracked && stockLevel !== null && stockLevel <= 0;
  const isLowStock =
    isTracked && stockLevel !== null && stockLevel > 0 && stockLevel <= 5;

  const prevImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentIndex((prev) => (prev === 0 ? allImgs.length - 1 : prev - 1));
  };

  const nextImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentIndex((prev) => (prev === allImgs.length - 1 ? 0 : prev + 1));
  };

  if (isList) {
    return (
      <article className="stay-neu-card group flex min-h-[68px] w-full overflow-hidden rounded-[20px]">
        <button
          type="button"
          disabled={!activeImg && !description}
          onClick={onImageClick}
          className="relative h-[68px] w-[68px] min-w-[68px] overflow-hidden bg-[#e7efec] text-left disabled:cursor-default sm:h-[76px] sm:w-[76px] sm:min-w-[76px]"
          aria-label={
            activeImg
              ? `View photos of ${title}`
              : description
                ? `View details of ${title}`
                : undefined
          }
        >
          {activeImg ? (
            <img
              src={activeImg}
              alt={title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="grid h-full place-items-center text-slate-400">
              {fallback}
            </div>
          )}
          {allImgs.length > 1 && (
            <span className="absolute bottom-1 right-1 rounded-full bg-slate-950/70 px-1.5 py-0.5 text-[8px] font-semibold text-white">
              +{allImgs.length - 1}
            </span>
          )}
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2 sm:px-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="truncate text-[13px] font-semibold tracking-tight text-slate-950">
                {title}
              </h3>
              {category && (
                <span className="hidden shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:inline-flex">
                  {category}
                </span>
              )}
            </div>
            {description && (
              <p className="mt-0.5 line-clamp-1 text-[10px] leading-4 text-slate-500">
                {description}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {isOutOfStock && (
              <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-red-600">
                Out of stock
              </span>
            )}
            {isLowStock && (
              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-amber-700">
                Only {stockLevel} left
              </span>
            )}
            <span className="whitespace-nowrap text-xs font-bold tracking-tight text-slate-950 sm:text-[13px]">
              {formatPrice(price)}
            </span>
            <button
              type="button"
              onClick={onAdd}
              title={
                isOutOfStock
                  ? "This item may be out of stock — you can still place an order"
                  : undefined
              }
              className={`inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold transition active:scale-95 sm:px-3 ${
                isOutOfStock
                  ? "stay-neu-pill text-slate-600"
                  : "stay-neu-pill-active text-white"
              }`}
            >
              <Plus size={12} />
              <span className="hidden xs:inline">{ctaLabel}</span>
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="relative h-full min-w-0">
      {FESTIVE && (
        <Bow className="pointer-events-none absolute -right-2.5 -top-3 z-20 h-9 w-9" />
      )}
      <article className="stay-neu-card group/card flex h-full min-w-0 flex-col overflow-hidden rounded-[22px]">
        <div
          className="relative aspect-[1.12/1] w-full overflow-hidden bg-[#e7efec] text-left group/slider cursor-pointer"
          onClick={onImageClick}
        >
          {activeImg ? (
            <img
              src={activeImg}
              alt={title}
              className="h-full w-full object-cover transition duration-500 group-hover/card:scale-[1.035]"
            />
          ) : (
            <div className="grid h-full place-items-center text-slate-400">
              {fallback}
            </div>
          )}

          {FESTIVE && (
            <span className="absolute left-2 top-2 z-10 inline-flex items-center gap-1 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.08em] text-amber-200 shadow-sm">
              <Star size={8} fill="currentColor" /> Festive favorite{" "}
              <Star size={8} fill="currentColor" />
            </span>
          )}
          <span
            className={`absolute left-2 ${FESTIVE ? "top-[30px]" : "top-2"} max-w-[calc(100%-16px)] truncate rounded bg-white/95 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.08em] text-slate-600 shadow-sm backdrop-blur z-10`}
          >
            {category}
          </span>

          {allImgs.length > 1 && (
            <>
              {/* Arrows */}
              <button
                type="button"
                onClick={prevImg}
                className="absolute left-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center backdrop-blur opacity-0 group-hover/slider:opacity-100 transition-opacity z-20 shadow"
                title="Previous photo"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={nextImg}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center backdrop-blur opacity-0 group-hover/slider:opacity-100 transition-opacity z-20 shadow"
                title="Next photo"
              >
                <ChevronRight size={14} />
              </button>

              {/* Slide Dots */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 z-20 bg-slate-950/50 px-1.5 py-0.5 rounded-full backdrop-blur">
                {allImgs.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setCurrentIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === currentIndex
                        ? "w-3 bg-white"
                        : "w-1.5 bg-white/50 hover:bg-white/80"
                    }`}
                    title={`Photo ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}

          {allImgs.length > 0 && (
            <span className="absolute bottom-2 right-2 rounded-full bg-slate-950/65 px-2 py-0.5 text-[8px] font-medium text-white backdrop-blur z-10">
              {allImgs.length > 1
                ? `${currentIndex + 1}/${allImgs.length}`
                : "1 photo"}
            </span>
          )}

          {/* Out-of-stock / low-stock overlay badge */}
          {isOutOfStock && (
            <span className="absolute top-2 right-2 z-10 rounded bg-red-600 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-white shadow">
              Out of stock
            </span>
          )}
          {isLowStock && !isOutOfStock && (
            <span className="absolute top-2 right-2 z-10 rounded px-2 py-0.5 text-[8px] font-bold tracking-[0.08em] text-black bg-green-100 shadow-lg">
              Only {stockLevel} left
            </span>
          )}
        </div>

        <div className="flex min-h-[108px] flex-1 flex-col p-2.5 sm:p-3">
          <div className="min-w-0">
            <h3 className="truncate text-[13px] font-semibold tracking-tight text-slate-950">
              {title}
            </h3>
            {description && (
              <p className="mt-0.5 line-clamp-1 text-[10px] leading-4 text-slate-500">
                {description}
              </p>
            )}
          </div>

          <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
            <div className="min-w-0">
              <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate-400">
                {ctaLabel === "Book" ? "From" : "Price"}
              </p>
              <p className="mt-0.5 truncate text-xs font-bold tracking-tight text-slate-950 sm:text-[13px]">
                {formatPrice(price)}
              </p>
            </div>

            <button
              type="button"
              onClick={onAdd}
              title={
                isOutOfStock
                  ? "This item may be out of stock — you can still place an order"
                  : undefined
              }
              className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold transition active:scale-95 ${
                isOutOfStock
                  ? "stay-neu-pill text-slate-600"
                  : "stay-neu-pill-active text-white"
              }`}
            >
              <Plus size={12} />
              {isOutOfStock ? "Order anyway" : ctaLabel}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function StoreFront({ isShopMode }: { isShopMode?: boolean }) {
  useStoreFonts();

  const { slug } = useParams<{ slug: string }>();
  const isShopPath =
    isShopMode ||
    (typeof window !== "undefined" &&
      (window.location.pathname.startsWith("/shop") ||
        window.location.pathname.startsWith("/store")));

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"rooms" | "products">(
    isShopPath ? "products" : "rooms",
  );
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [bannerOpen, setBannerOpen] = useState(true);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any>(null);
  const [savedOrderPass, setSavedOrderPass] = useState<any>(() => {
    try {
      const stored = localStorage.getItem(`hlynk_order_pass_${slug}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        // keep for 24 hours
        if (Date.now() - (parsed.savedAt || 0) < 24 * 60 * 60 * 1000) {
          return parsed;
        }
      }
    } catch (_) {}
    return null;
  });

  const [gallery, setGallery] = useState<GalleryState | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const [paymentOption, setPaymentOption] = useState<
    "DIRECT_PAYMENT" | "PAY_UPFRONT" | "PAY_ON_DELIVERY"
  >("DIRECT_PAYMENT");
  const [paymentEvidence, setPaymentEvidence] = useState<PaymentEvidence>({
    transactionCode: "",
  });
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [stkStatus, setStkStatus] = useState<
    "IDLE" | "SENDING" | "SENT" | "FAILED"
  >("IDLE");
  const [checkoutRequestId, setCheckoutRequestId] = useState<string | null>(
    null,
  );
  const checkoutRef = useMemo(
    () => `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    [],
  );

  const hasDirectPayment = Boolean(
    listing?.directPayment &&
    listing.directPayment.enabled !== false &&
    listing.directPayment.businessNumber &&
    listing.directPayment.businessNumber.trim().length > 0,
  );

  const effectiveDirectPayment: DirectPaymentConfig | null = useMemo(() => {
    if (hasDirectPayment && listing?.directPayment) {
      return listing.directPayment;
    }
    return null;
  }, [listing, hasDirectPayment]);

  useEffect(() => {
    if (listing) {
      if (hasDirectPayment) {
        setPaymentOption("DIRECT_PAYMENT");
      } else if (listing.hasMpesaGateway) {
        setPaymentOption("PAY_UPFRONT");
      } else {
        setPaymentOption("PAY_ON_DELIVERY");
      }
    }
  }, [listing, hasDirectPayment]);

  const handleUploadReceipt = async (file: File): Promise<string | null> => {
    setUploadingReceipt(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await axios.post(
        `${API_URL}/api/v1/public/receipt`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      if (res.data.success && res.data.data?.url) {
        toast.success("Receipt screenshot attached");
        return res.data.data.url;
      }
      return null;
    } catch (err: any) {
      console.warn("Receipt upload fallback to local preview");
      return null;
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handleInitiateStkPush = async (): Promise<string | null> => {
    const phoneToUse = mpesaPhone.trim() || customerPhone.trim();
    if (!phoneToUse) {
      toast.error("Please enter your M-Pesa phone number");
      return null;
    }
    if (!totalCartAmount || totalCartAmount <= 0) {
      toast.error("Cart total is zero");
      return null;
    }

    setStkStatus("SENDING");
    try {
      const res = await axios.post(`${API_URL}/api/v1/public/mpesa-push`, {
        slug,
        phone: phoneToUse,
        amount: totalCartAmount,
        customerName: customerName.trim() || "Customer",
      });

      if (res.data.success) {
        const reqId = res.data.data?.CheckoutRequestID || null;
        setCheckoutRequestId(reqId);
        setStkStatus("SENT");
        toast.success("M-Pesa STK Push prompt sent to your phone!");
        return reqId;
      } else {
        setStkStatus("FAILED");
        toast.error(res.data.message || "Failed to send M-Pesa prompt");
        return null;
      }
    } catch (err: any) {
      setStkStatus("FAILED");
      toast.error(
        err.response?.data?.message || "Failed to send M-Pesa prompt",
      );
      return null;
    }
  };

  const handleOrderSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!customerName.trim() || !customerPhone.trim()) {
      toast.error("Please enter your name and phone number");
      return;
    }

    if (!cart.length) {
      toast.error("Your cart is empty");
      return;
    }

    if (paymentOption === "PAY_UPFRONT" && listing?.hasMpesaGateway === false) {
      toast.error("M-Pesa payment gateway is not configured by this merchant.");
      return;
    }

    if (
      paymentOption === "DIRECT_PAYMENT" &&
      !paymentEvidence.transactionCode.trim()
    ) {
      toast.error(
        "Please enter your M-Pesa transaction code from the SMS receipt to confirm order.",
      );
      return;
    }

    setSubmittingOrder(true);
    let activeReqId = checkoutRequestId;

    try {
      if (paymentOption === "PAY_UPFRONT" && !activeReqId) {
        activeReqId = await handleInitiateStkPush();
        if (!activeReqId) {
          setSubmittingOrder(false);
          return;
        }
      }

      const backendPaymentOption =
        paymentOption === "DIRECT_PAYMENT" ? "PAY_DIRECT" : paymentOption;
      const backendPaymentEvidence =
        paymentOption === "DIRECT_PAYMENT"
          ? {
              ...paymentEvidence,
              paidAmount: totalCartAmount,
              methodType: effectiveDirectPayment?.methodType || "MPESA_PAYBILL",
            }
          : undefined;

      const response = await axios.post(`${API_URL}/api/v1/public/order`, {
        slug,
        customerName,
        customerPhone,
        deliveryAddress,
        notes,
        items: cart,
        paymentOption: backendPaymentOption,
        paymentEvidence: backendPaymentEvidence,
        checkoutRequestId: activeReqId,
      });

      const serverData = response.data?.data || {};
      const isAutoVerified =
        serverData.paymentStatus === "PAID" || serverData.verified === true;

      const assignedPickupCode =
        serverData.pickupCode ||
        generatePickupCode(serverData.orderId || serverData.saleId);
      const fullOrderData = {
        ...serverData,
        pickupCode: assignedPickupCode,
        orderedByName: customerName,
        paymentOption: backendPaymentOption,
        paymentEvidence: backendPaymentEvidence,
        transactionCode:
          paymentOption === "DIRECT_PAYMENT"
            ? paymentEvidence.transactionCode || serverData.transactionCode
            : null,
        paymentStatus:
          paymentOption === "DIRECT_PAYMENT"
            ? isAutoVerified
              ? "PAID"
              : "AWAITING_VERIFICATION"
            : paymentOption === "PAY_UPFRONT"
              ? "PENDING_STK"
              : "PAY_ON_DELIVERY",
        mpesaReceipt:
          paymentEvidence.transactionCode || serverData.transactionCode || null,
      };

      setOrderSuccess(fullOrderData);
      try {
        const passToSave = {
          ...fullOrderData,
          savedAt: Date.now(),
          businessName: listing?.businessName,
        };
        localStorage.setItem(
          `hlynk_order_pass_${slug}`,
          JSON.stringify(passToSave),
        );
        setSavedOrderPass(passToSave);
      } catch (_) {}

      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setDeliveryAddress("");
      setNotes("");
      setMpesaPhone("");
      setPaymentEvidence({ transactionCode: "" });
      setCheckoutRequestId(null);
      setStkStatus("IDLE");
      setIsOrdering(false);
      setIsCartOpen(false);

      // toast.success("Order submitted successfully");
    } catch (err: any) {
      toast.error(
        err.response?.data?.message ||
          "Failed to submit order. Please try again.",
      );
    } finally {
      setSubmittingOrder(false);
    }
  };

  useEffect(() => {
    if (!orderSuccess?.saleId || orderSuccess.paymentOption !== "PAY_UPFRONT")
      return;
    if (
      orderSuccess.paymentStatus === "PAID" ||
      orderSuccess.paymentStatus === "CANCELLED" ||
      orderSuccess.paymentStatus === "FAILED" ||
      orderSuccess.paymentStatus === "TIMED_OUT"
    )
      return;

    let pollAttempts = 0;
    const maxPolls = 12; // 12 polls * 3s = 36 seconds maximum spinning

    const interval = setInterval(async () => {
      pollAttempts++;
      try {
        const res = await axios.get(
          `${API_URL}/api/v1/public/order-status/${orderSuccess.saleId}`,
        );
        if (res.data.success && res.data.data) {
          const { status, statusLabel, mpesaReceipt } = res.data.data;
          if (status === 0 || statusLabel === "PAID") {
            setOrderSuccess((prev: any) =>
              prev ? { ...prev, paymentStatus: "PAID", mpesaReceipt } : null,
            );
            toast.success(`M-Pesa payment received! Receipt: ${mpesaReceipt}`);
            clearInterval(interval);
            return;
          } else if (
            status === 3 ||
            statusLabel === "CANCELLED" ||
            status === 4 ||
            statusLabel === "FAILED"
          ) {
            setOrderSuccess((prev: any) =>
              prev ? { ...prev, paymentStatus: "CANCELLED" } : null,
            );
            toast.error("M-Pesa payment was cancelled or failed.");
            clearInterval(interval);
            return;
          }
        }
      } catch (e) {
        // ignore polling errors silently
      }

      if (pollAttempts >= maxPolls) {
        clearInterval(interval);
        setOrderSuccess((prev: any) =>
          prev && prev.paymentStatus === "PENDING_STK"
            ? { ...prev, paymentStatus: "TIMED_OUT" }
            : prev,
        );
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [
    orderSuccess?.saleId,
    orderSuccess?.paymentOption,
    orderSuccess?.paymentStatus,
  ]);

  useEffect(() => {
    if (!slug) return;

    setLoading(true);
    setError(null);

    const endpoint = isShopPath
      ? `${API_URL}/api/v1/public/shop/${slug}`
      : `${API_URL}/api/v1/public/stay/${slug}`;

    axios
      .get(endpoint)
      .then((response) => {
        const data = response.data.data;
        setListing(data);

        if (
          (isShopPath || !data.rooms || data.rooms.length === 0) &&
          data.products?.length
        ) {
          setActiveTab("products");
        }
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Listing not found");
      })
      .finally(() => setLoading(false));
  }, [slug, isShopPath]);

  const switchTab = (tab: "rooms" | "products") => {
    setActiveTab(tab);
    setSearchQuery("");
    setFilter("all");
    setCategoryFilter("all");
  };

  const addToCart = (item: {
    id: string;
    name: string;
    price: number;
    type: "ROOM" | "PRODUCT";
    imageUrl?: string;
  }) => {
    setCart((current) => {
      const existing = current.find((entry) => entry.id === item.id);

      if (existing) {
        return current.map((entry) =>
          entry.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry,
        );
      }

      return [...current, { ...item, quantity: 1 }];
    });

    // toast.success(`${item.name} added to cart`);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (id: string) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const totalCartAmount = useMemo(
    () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
    [cart],
  );

  const cartItemCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart],
  );

  // Show floating header when scrolling upward; hide it when scrolling down.
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    let ticking = false;
    const threshold = 6; // Low threshold so slight touchpad or wheel gestures trigger smoothly

    const getScrollY = () =>
      Math.max(
        0,
        window.scrollY ||
          window.pageYOffset ||
          document.documentElement.scrollTop ||
          document.body.scrollTop ||
          0,
      );

    lastScrollYRef.current = getScrollY();

    const onScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const currentY = getScrollY();
        const diff = currentY - lastScrollYRef.current;

        // When near the top of the page, keep header pinned in view
        if (currentY <= 40) {
          setHeaderVisible(true);
          lastScrollYRef.current = currentY;
        } else if (diff > threshold) {
          // Scrolling down: hide header (logo & cart slide upward out of sight)
          setHeaderVisible(false);
          lastScrollYRef.current = currentY;
        } else if (diff < -threshold) {
          // Scrolling up slightly: reveal header immediately
          setHeaderVisible(true);
          lastScrollYRef.current = currentY;
        }

        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f6f4]">
        <InlineLoader
          size="lg"
          message="Loading store..."
          color="text-slate-900"
        />
      </div>
    );
  }

  if (error || !listing) {
    const isLockedError =
      error?.toLowerCase().includes("business pro") ||
      error?.toLowerCase().includes("trial");

    return (
      <div className="stay-neu-bg grid min-h-screen place-items-center p-5">
        <style>{STAY_NEUMORPHIC_CSS}</style>
        <div className="stay-neu-surface w-full max-w-md rounded-[28px] p-7 text-center">
          <div className="stay-neu-well mx-auto grid h-14 w-14 place-items-center rounded-2xl text-amber-600">
            {isLockedError ? <Lock size={25} /> : <AlertTriangle size={25} />}
          </div>

          <h1 className="mt-5 text-2xl text-slate-950" style={serif}>
            {isLockedError
              ? "Business Pro subscription required"
              : "Store unavailable"}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || "This store or listing does not exist."}
          </p>

          <div className="mt-6 grid gap-2">
            {isLockedError && (
              <a
                href="/login"
                className="stay-neu-pill-active rounded-full px-5 py-3 text-sm font-semibold text-white"
              >
                Log in & upgrade
              </a>
            )}

            <a
              href="/"
              className="stay-neu-pill rounded-full px-5 py-3 text-sm font-semibold text-slate-700"
            >
              Back to hlynk
            </a>
          </div>
        </div>
      </div>
    );
  }

  const allRooms = listing.rooms || [];
  const allProducts = listing.products || [];

  const roomTypes = [
    ...new Set(allRooms.map((room) => room.type).filter(Boolean)),
  ];
  const productCategories = [
    ...new Set(
      allProducts
        .map((product) => product.category || "General")
        .filter(Boolean),
    ),
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredRooms = allRooms
    .filter((room) => filter === "all" || room.type === filter)
    .filter(
      (room) =>
        !normalizedQuery ||
        room.title.toLowerCase().includes(normalizedQuery) ||
        room.type.toLowerCase().includes(normalizedQuery),
    );

  const filteredProducts = allProducts
    .filter(
      (product) =>
        categoryFilter === "all" ||
        (product.category || "General") === categoryFilter,
    )
    .filter(
      (product) =>
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        (product.category || "").toLowerCase().includes(normalizedQuery),
    );

  const activeItems =
    activeTab === "rooms" && allRooms.length ? allRooms : allProducts;

  const activeCategories =
    activeTab === "rooms" ? roomTypes : productCategories;

  const setActiveCategory = (value: string) => {
    if (activeTab === "rooms") setFilter(value);
    else setCategoryFilter(value);
  };

  const currentFilter = activeTab === "rooms" ? filter : categoryFilter;

  const sectionTitle =
    activeTab === "rooms" ? "Stay your way" : "Popular picks";

  const sectionSubtitle =
    activeTab === "rooms"
      ? "Choose the space that fits your visit."
      : "Explore what is available in store.";

  const activeLogo =
    listing.logoUrl || listing.operationalSettings?.logoUrl || "/fav.png";

  return (
    <div
      className="stay-neu-bg relative min-h-screen pb-28 text-slate-900 overflow-x-clip selection:bg-emerald-500 selection:text-white"
      style={{ fontFamily: "'DM Sans', Inter, sans-serif" }}
    >
      <style>{STAY_NEUMORPHIC_CSS}</style>
      {/* Floating glass header: slides out on downward scroll and slides back into view on upward scroll. */}
      <motion.header
        initial={false}
        animate={{
          y: headerVisible ? 0 : "-100%",
          opacity: headerVisible ? 1 : 0,
        }}
        transition={{
          duration: 0.28,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="sticky top-0 z-[100] bg-[#ecf2f0]/85 backdrop-blur-2xl shadow-[0_10px_28px_rgba(146,166,159,0.28)] will-change-transform"
        style={{
          paddingTop: "max(0.75rem, env(safe-area-inset-top, 0px))",
          paddingLeft: "max(1rem, env(safe-area-inset-left, 1rem))",
          paddingRight: "max(1rem, env(safe-area-inset-right, 1rem))",
          pointerEvents: headerVisible ? "auto" : "none",
        }}
      >
        <div className="mx-auto flex h-[56px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center">
            <a
              // href="/"
              className="shrink-0 flex items-center"
              aria-label={listing.businessName || "Home"}
            >
              <img
                src={activeLogo}
                alt={listing.businessName || "Brand Logo"}
                className={`h-9 w-9 sm:h-10 sm:w-10 object-contain ${
                  activeLogo !== "/fav.png" ? "rounded-lg" : ""
                }`}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/fav.png";
                }}
              />
            </a>
          </div>

          {/* Glass nav pills */}
          <nav className="hidden items-center gap-1 md:flex">
            {[
              { href: "#catalog", label: "Shop" },
              { href: "#featured", label: "Featured" },
              ...(listing.phone
                ? [{ href: "#contact", label: "Contact" }]
                : []),
            ].map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="stay-neu-pill rounded-full px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:text-emerald-900 active:scale-95"
              >
                {label}
              </a>
            ))}
          </nav>

          {/* 3D Neumorphic emerald cart button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="stay-neu-pill-active relative inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-semibold text-white transition active:scale-95"
          >
            <ShoppingBag size={15} />
            <span className="hidden sm:inline">Cart</span>
            {FESTIVE && (
              <Holly className="pointer-events-none absolute -right-2 -top-3 h-7 w-7" />
            )}
            {cartItemCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[10px] font-bold text-slate-950">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </motion.header>

      {FESTIVE && bannerOpen && (
        <FestiveBanner onClose={() => setBannerOpen(false)} />
      )}

      <main className="mx-auto max-w-[1440px] px-4 pb-5 sm:px-6 lg:px-8 lg:pb-7">
        <section className="stay-neu-hero relative mt-2 overflow-hidden rounded-[28px] bg-slate-950">
          <img
            src={listing.bannerUrl || UNIVERSAL_BANNER_IMAGE}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/15" />
          {FESTIVE && <HeroFestive />}

          <div className="relative flex min-h-[300px] items-end p-6 sm:min-h-[350px] sm:p-9 lg:min-h-[390px]">
            <div className="max-w-2xl">
              {FESTIVE && <FestiveBadge />}
              <h1
                className="text-4xl leading-[1.02] text-white sm:text-5xl lg:text-6xl"
                style={serif}
              >
                {listing.businessName}
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
                Browse what is available, choose what you need and order
                directly from the business.
                {FESTIVE && FESTIVE_COPY.hero}
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-emerald-300 to-emerald-500 px-5 py-3 text-xs font-bold text-emerald-950 shadow-[6px_6px_16px_rgba(6,44,36,0.45),inset_1px_1px_2px_rgba(255,255,255,0.6)] transition hover:brightness-105 active:scale-95"
                >
                  Browse collection
                  <ChevronRight size={15} />
                </a>

                {listing.phone && (
                  <a
                    href={`tel:${listing.phone}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-3 text-xs font-semibold text-white shadow-[4px_4px_12px_rgba(0,0,0,0.25),inset_1px_1px_2px_rgba(255,255,255,0.2)] backdrop-blur transition hover:bg-white/20 active:scale-95"
                  >
                    <Phone size={14} />
                    Contact
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* COMPACT STORE INFO — pastel stat cards */}
        <section
          className={
            "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4" +
            (FESTIVE ? " items-start" : "")
          }
        >
          <InfoCell
            icon={<ShoppingBag size={16} />}
            label="Collection"
            value={`${activeItems.length} item${activeItems.length === 1 ? "" : "s"} available${FESTIVE ? FESTIVE_COPY.collection : ""}`}
            bgClass="bg-[#C8F3DC]"
            ornament={FESTIVE ? <GiftBox /> : undefined}
            tone="text-emerald-950"
          />
          <InfoCell
            icon={<CheckCircle2 size={16} />}
            label="Ordering"
            value={
              "Direct ordering available" +
              (FESTIVE ? FESTIVE_COPY.ordering : "")
            }
            bgClass="bg-[#CBE6FF]"
            ornament={FESTIVE ? <Bells /> : undefined}
            tone="text-sky-950"
          />
          <InfoCell
            icon={<MapPin size={16} />}
            label="Location"
            value={
              (listing.location || "Contact business") +
              (FESTIVE ? FESTIVE_COPY.location : "")
            }
            bgClass="bg-[#DFD7FF]"
            ornament={FESTIVE ? <Bow /> : undefined}
            tone="text-violet-950"
          />
          <InfoCell
            icon={<Phone size={16} />}
            label="Contact"
            value={
              (listing.phone || "Available through the business") +
              (FESTIVE ? FESTIVE_COPY.contact : "")
            }
            bgClass="bg-[#FCE8B2]"
            ornament={FESTIVE ? <HollyBell /> : undefined}
            tone="text-amber-950"
          />
        </section>

        {/* CATALOG */}
        <section id="catalog" className="mt-10 scroll-mt-24">
          {allRooms.length > 0 && allProducts.length > 0 && (
            <div className="mb-7 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              <button
                type="button"
                onClick={() => switchTab("rooms")}
                className={`relative rounded-full px-4 py-2.5 text-sm font-semibold transition active:scale-95 ${
                  activeTab === "rooms"
                    ? "stay-neu-info bg-[#C8F3DC] text-emerald-950"
                    : "stay-neu-pill text-slate-600 hover:text-emerald-950"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <BedDouble size={16} /> Hospitality
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab("products")}
                className={`relative rounded-full px-4 py-2.5 text-sm font-semibold transition active:scale-95 ${
                  activeTab === "products"
                    ? "stay-neu-info bg-[#CBE6FF] text-sky-950"
                    : "stay-neu-pill text-slate-600 hover:text-sky-950"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Package size={16} /> Products
                </span>
              </button>
            </div>
          )}

          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                {activeTab === "rooms" ? "Availability" : "Shop the collection"}
                {FESTIVE && " · Festive favorites"}
              </p>
              <h2
                className="mt-1 text-3xl text-slate-950 sm:text-4xl"
                style={serif}
              >
                {sectionTitle}
                {FESTIVE && " 🎄"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">{sectionSubtitle}</p>
            </div>

            <div className="flex w-full items-center gap-2 lg:max-w-[470px]">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={
                    activeTab === "rooms"
                      ? "Search spaces..."
                      : FESTIVE
                        ? "Search products... (Festive bundles & more)"
                        : "Search products..."
                  }
                  className="stay-neu-well h-11 w-full rounded-full pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* 3D Neumorphic view-mode toggle */}
              <div className="stay-neu-well flex h-11 items-center rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`grid h-9 w-9 place-items-center rounded-full transition active:scale-95 ${
                    viewMode === "grid"
                      ? "stay-neu-pill-active text-white"
                      : "text-emerald-800/70 hover:bg-white/60 hover:text-emerald-950"
                  }`}
                  aria-label="Grid view"
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`grid h-9 w-9 place-items-center rounded-full transition active:scale-95 ${
                    viewMode === "list"
                      ? "stay-neu-pill-active text-white"
                      : "text-emerald-800/70 hover:bg-white/60 hover:text-emerald-950"
                  }`}
                  aria-label="List view"
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* CATEGORY CHIPS */}
          {activeCategories.length > 1 && (
            <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <div className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold text-slate-500">
                <SlidersHorizontal size={14} />
                Filter
              </div>

              {/* 3D Neumorphic filter chips */}
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition active:scale-95 ${
                  currentFilter === "all"
                    ? "stay-neu-info bg-[#C8F3DC] text-emerald-950"
                    : "stay-neu-pill text-slate-600 hover:text-emerald-950"
                }`}
              >
                All
              </button>

              {activeCategories.map((category, idx) => {
                const chipStyles = [
                  "bg-[#CBE6FF] text-sky-950",
                  "bg-[#DFD7FF] text-violet-950",
                  "bg-[#FCE8B2] text-amber-950",
                  "bg-[#FFC9D4] text-rose-950",
                  "bg-[#FFDCCB] text-orange-950",
                ];
                const activeChip = chipStyles[idx % chipStyles.length];
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition active:scale-95 ${
                      currentFilter === category
                        ? `stay-neu-info ${activeChip}`
                        : "stay-neu-pill text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4">
            {activeTab === "rooms" &&
              allRooms.length > 0 &&
              (filteredRooms.length ? (
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                      : "grid gap-2"
                  }
                >
                  {filteredRooms.map((room) => {
                    const images = getItemImages(room);
                    return (
                      <CatalogCard
                        key={room.id}
                        item={room}
                        images={images}
                        image={images[0]}
                        imageCount={images.length}
                        onImageClick={() =>
                          (images.length || room.meta?.description) &&
                          setGallery({
                            images,
                            title: room.title,
                            description: room.meta?.description,
                          })
                        }
                        onAdd={() =>
                          addToCart({
                            id: room.id,
                            name: room.title,
                            price: Number(room.basePrice),
                            type: "ROOM",
                            imageUrl: images[0],
                          })
                        }
                        ctaLabel="Book"
                        isList={viewMode === "list"}
                      />
                    );
                  })}
                </div>
              ) : (
                <EmptyState query={searchQuery} />
              ))}

            {(activeTab === "products" || allRooms.length === 0) &&
              allProducts.length > 0 &&
              (filteredProducts.length ? (
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                      : "grid gap-2"
                  }
                >
                  {filteredProducts.map((product) => {
                    const images = getItemImages(product);
                    return (
                      <CatalogCard
                        key={product.id}
                        item={product}
                        images={images}
                        image={images[0]}
                        imageCount={images.length}
                        onImageClick={() =>
                          (images.length || product.description) &&
                          setGallery({
                            images,
                            title: product.name,
                            description: product.description,
                          })
                        }
                        onAdd={() =>
                          addToCart({
                            id: product.id,
                            name: product.name,
                            price: Number(product.price),
                            type: "PRODUCT",
                            imageUrl: images[0],
                          })
                        }
                        ctaLabel="Add"
                        isList={viewMode === "list"}
                      />
                    );
                  })}
                </div>
              ) : (
                <EmptyState query={searchQuery} />
              ))}

            {!allRooms.length && !allProducts.length && <EmptyState query="" />}
          </div>
        </section>

        {/* BRAND / CONTACT FOOTER */}
        <section
          id="contact"
          className="stay-neu-hero relative mt-14 grid overflow-hidden rounded-[30px] bg-slate-950 text-white lg:grid-cols-[1.25fr_0.75fr]"
        >
          {FESTIVE && <FooterFestive />}
          <div className="relative z-10 p-7 sm:p-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
              Directly connected
            </p>
            <h2
              className="mt-3 max-w-2xl text-3xl leading-tight sm:text-5xl"
              style={serif}
            >
              {FESTIVE
                ? "Holiday questions before you order?"
                : "Questions before you order?"}
              <span className="block italic text-white/65">
                Talk to {listing.businessName}.
              </span>
            </h2>

            <div className="mt-7 flex flex-wrap gap-3">
              {listing.phone && (
                <>
                  <a
                    href={`tel:${listing.phone.replace(/[^0-9+\-()\s]/g, "")}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold text-slate-950 shadow-[4px_4px_12px_rgba(0,0,0,0.3)] transition hover:bg-slate-100 active:scale-95"
                  >
                    <Phone size={15} />
                    Call business
                  </a>

                  <a
                    href={`https://wa.me/${formatWhatsAppNumber(listing.phone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-3 text-xs font-bold text-white shadow-[4px_4px_12px_rgba(0,0,0,0.25),inset_1px_1px_2px_rgba(255,255,255,0.18)] backdrop-blur transition hover:bg-white/20 active:scale-95"
                  >
                    <MessageCircle size={15} />
                    WhatsApp
                  </a>
                </>
              )}
            </div>
          </div>

          <div className="relative z-10 flex items-end bg-white/[0.035] p-7 sm:p-10">
            <div>
              <div className="flex items-center gap-1 text-amber-300">
                <Star size={15} fill="currentColor" />
                <Star size={15} fill="currentColor" />
                <Star size={15} fill="currentColor" />
                <Star size={15} fill="currentColor" />
                <Star size={15} fill="currentColor" />
              </div>
              <p className="mt-4 text-sm leading-7 text-white/70">
                Browse, select and send your order directly. The business will
                follow up using the contact details you provide.
                {FESTIVE && FESTIVE_COPY.footer}
              </p>
              <p className="mt-5 text-xs font-semibold text-white">
                Powered by{" "}
                <a
                  href="https://hlynk.co.ke"
                  className="hover:underline text-emerald-400"
                >
                  hlynk
                </a>{" "}
                by{" "}
                <a
                  href="https://qorami.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline text-emerald-400"
                >
                  Qorami
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* MOBILE / GLOBAL CART BAR glass pill */}
      <AnimatePresence>
        {cart.length > 0 && !isCartOpen && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl"
          >
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(true);
                setIsOrdering(true);
              }}
              className="stay-neu-pill-active flex w-full items-center justify-between rounded-full p-3 pl-4 text-left text-white active:scale-[0.98] transition"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-slate-950">
                  {cartItemCount}
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.13em] text-white/45">
                    Your cart
                  </span>
                  <span className="block truncate text-sm font-bold">
                    {formatPrice(totalCartAmount)}
                  </span>
                </span>
              </span>

              <span className="rounded-full bg-white px-4 py-3 text-xs font-bold text-slate-950">
                Checkout
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CART DRAWER / MOBILE BOTTOM SHEET */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/40 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-stretch sm:justify-end sm:p-0"
            role="presentation"
          >
            <motion.aside
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Your cart"
              className="stay-neu-surface flex h-[88dvh] max-h-[88dvh] w-full max-w-[520px] flex-col overflow-hidden rounded-[28px] sm:h-full sm:max-h-full sm:rounded-none"
            >
              {/* Colored drawer header */}
              <div
                className="flex items-center justify-between bg-gradient-to-r from-[#0F5947] to-[#176B55] px-5 pb-5 sm:px-7 text-white"
                style={{
                  paddingTop:
                    "max(1.75rem, calc(env(safe-area-inset-top, 0px) + 1.25rem))",
                }}
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-200">
                    {isOrdering ? "Checkout" : "Your selection"}
                  </p>
                  <h2 className="mt-1 text-2xl text-white" style={serif}>
                    Your cart
                  </h2>
                </div>

                {/* Glass close button */}
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white/85 shadow-[3px_3px_8px_rgba(0,0,0,0.2),inset_1px_1px_2px_rgba(255,255,255,0.2)] backdrop-blur-xl transition hover:bg-white/25 hover:text-white active:scale-95"
                  aria-label="Close cart"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 bg-[#ecf2f0] text-slate-900 py-5 sm:px-7">
                {!cart.length ? (
                  <div className="grid min-h-[50vh] place-items-center text-center">
                    <div>
                      <div className="stay-neu-well mx-auto grid h-14 w-14 place-items-center rounded-2xl text-emerald-700">
                        <ShoppingBag size={24} />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold text-slate-950">
                        Your cart is empty
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Add something from the collection to continue.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {cart.map((item) => (
                        <div
                          key={item.id}
                          className="stay-neu-card flex gap-3 rounded-[22px] p-3"
                        >
                          <div className="stay-neu-well h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="grid h-full place-items-center text-slate-400">
                                <Package size={20} />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-950">
                                  {item.name}
                                </p>
                                <p className="mt-1 text-xs font-medium text-slate-500">
                                  {formatPrice(item.price)}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                className="p-1 text-slate-400 transition hover:text-rose-600"
                                aria-label={`Remove ${item.name}`}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>

                            <div className="mt-auto flex items-center justify-between">
                              <div className="stay-neu-well flex items-center rounded-full p-1">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.id, -1)}
                                  className="grid h-7 w-7 place-items-center rounded-full text-slate-600 hover:bg-white/80"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus size={13} />
                                </button>
                                <span className="w-7 text-center text-xs font-bold">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.id, 1)}
                                  className="grid h-7 w-7 place-items-center rounded-full text-slate-600 hover:bg-white/80"
                                  aria-label="Increase quantity"
                                >
                                  <Plus size={13} />
                                </button>
                              </div>

                              <span className="text-sm font-bold text-slate-950">
                                {formatPrice(item.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 pt-4">
                      {!isOrdering ? (
                        <button
                          type="button"
                          onClick={() => setIsOrdering(true)}
                          className="stay-neu-pill-active w-full rounded-full px-5 py-3.5 text-sm font-bold text-white transition active:scale-[0.99]"
                        >
                          Continue to checkout
                        </button>
                      ) : (
                        <form
                          onSubmit={handleOrderSubmit}
                          className="space-y-4"
                        >
                          <div className="grid gap-4">
                            <Field
                              label="Your full name *"
                              value={customerName}
                              onChange={setCustomerName}
                              placeholder="e.g. John Doe"
                              required
                            />

                            <Field
                              label="Phone number *"
                              value={customerPhone}
                              onChange={setCustomerPhone}
                              placeholder="e.g. 0712345678"
                              type="tel"
                              required
                            />

                            <Field
                              label="Delivery address / location"
                              value={deliveryAddress}
                              onChange={setDeliveryAddress}
                              placeholder="e.g. Westlands, Nairobi"
                            />

                            <div>
                              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                                Special instructions
                              </label>
                              <textarea
                                rows={2}
                                value={notes}
                                onChange={(event) =>
                                  setNotes(event.target.value)
                                }
                                placeholder="Any specific requests?"
                                className="stay-neu-well w-full resize-none rounded-2xl px-4 py-3 text-sm outline-none transition placeholder:text-slate-400"
                              />
                            </div>

                            {/* PAYMENT METHOD SELECTION */}
                            <div>
                              <label className="mb-2 block text-[11px] font-bold tracking-[0.12em] text-slate-400">
                                Payment Method
                              </label>
                              {(() => {
                                const count =
                                  (hasDirectPayment ? 1 : 0) +
                                  1 +
                                  (listing?.hasMpesaGateway ? 1 : 0);
                                const gridCols =
                                  count === 3
                                    ? "grid-cols-3"
                                    : count === 2
                                      ? "grid-cols-2"
                                      : "grid-cols-1";
                                return (
                                  <div className={`grid gap-2 ${gridCols}`}>
                                    {hasDirectPayment &&
                                      effectiveDirectPayment && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setPaymentOption("DIRECT_PAYMENT");
                                            setStkStatus("IDLE");
                                            setCheckoutRequestId(null);
                                          }}
                                          className={`flex flex-col justify-between rounded-2xl p-3 sm:p-3.5 text-left transition active:scale-[0.98] ${
                                            paymentOption === "DIRECT_PAYMENT"
                                              ? "stay-neu-info bg-[#C8F3DC] text-emerald-950"
                                              : "stay-neu-pill text-slate-700"
                                          }`}
                                        >
                                          <div className="flex items-center gap-2">
                                            <Wallet
                                              size={15}
                                              className={
                                                paymentOption ===
                                                "DIRECT_PAYMENT"
                                                  ? "text-emerald-900"
                                                  : "text-slate-500"
                                              }
                                            />
                                            <span className="text-xs font-bold leading-tight">
                                              Pay Directly
                                            </span>
                                          </div>
                                          <span
                                            className={`mt-2 text-[10px] sm:text-[11px] leading-tight ${paymentOption === "DIRECT_PAYMENT" ? "text-emerald-900/75" : "text-slate-500"}`}
                                          >
                                            Guided M-Pesa payment
                                          </span>
                                        </button>
                                      )}

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPaymentOption("PAY_ON_DELIVERY");
                                        setStkStatus("IDLE");
                                        setCheckoutRequestId(null);
                                      }}
                                      className={`flex flex-col justify-between rounded-2xl p-3 sm:p-3.5 text-left transition active:scale-[0.98] ${
                                        paymentOption === "PAY_ON_DELIVERY"
                                          ? "stay-neu-info bg-[#CBE6FF] text-sky-950"
                                          : "stay-neu-pill text-slate-700"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        <Truck
                                          size={15}
                                          className={
                                            paymentOption === "PAY_ON_DELIVERY"
                                              ? "text-sky-900"
                                              : "text-slate-500"
                                          }
                                        />
                                        <span className="text-xs font-bold leading-tight">
                                          Pay on Delivery
                                        </span>
                                      </div>
                                      <span
                                        className={`mt-2 text-[10px] sm:text-[11px] leading-tight ${paymentOption === "PAY_ON_DELIVERY" ? "text-sky-900/75" : "text-slate-500"}`}
                                      >
                                        Pay upon collection
                                      </span>
                                    </button>

                                    {listing?.hasMpesaGateway && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setPaymentOption("PAY_UPFRONT")
                                        }
                                        className={`flex flex-col justify-between rounded-2xl p-3 sm:p-3.5 text-left transition active:scale-[0.98] ${
                                          paymentOption === "PAY_UPFRONT"
                                            ? "stay-neu-info bg-[#DFD7FF] text-violet-950"
                                            : "stay-neu-pill text-slate-700"
                                        }`}
                                      >
                                        <div className="flex items-center gap-2">
                                          <Smartphone
                                            size={15}
                                            className={
                                              paymentOption === "PAY_UPFRONT"
                                                ? "text-violet-900"
                                                : "text-slate-400"
                                            }
                                          />
                                          <span className="text-xs font-bold leading-tight">
                                            STK Push
                                          </span>
                                        </div>
                                        <span
                                          className={`mt-2 text-[10px] sm:text-[11px] leading-tight ${paymentOption === "PAY_UPFRONT" ? "text-violet-900/75" : "text-slate-500"}`}
                                        >
                                          Instant PIN prompt
                                        </span>
                                      </button>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>

                            {/* DIRECT PAYMENT GUIDANCE CARD */}
                            {paymentOption === "DIRECT_PAYMENT" &&
                              effectiveDirectPayment && (
                                <div className="pt-1">
                                  <PaymentGuidanceCard
                                    directPayment={effectiveDirectPayment}
                                    amount={totalCartAmount}
                                    orderReference={checkoutRef}
                                    businessName={listing?.businessName}
                                    isInteractive={true}
                                    evidence={paymentEvidence}
                                    onEvidenceChange={setPaymentEvidence}
                                    onUploadReceipt={handleUploadReceipt}
                                    uploadingReceipt={uploadingReceipt}
                                  />
                                </div>
                              )}

                            {/* MPESA STK PUSH DETAILS (UPFRONT PAYMENT) */}
                            {paymentOption === "PAY_UPFRONT" && (
                              <div className="stay-neu-card rounded-2xl p-3.5 space-y-3">
                                <Field
                                  label="M-Pesa Phone Number"
                                  value={mpesaPhone || customerPhone}
                                  onChange={setMpesaPhone}
                                  placeholder="e.g. 0712345678"
                                  type="tel"
                                />

                                {stkStatus === "SENT" ? (
                                  <div className="stay-neu-info rounded-xl bg-[#C8F3DC] p-3 flex items-start gap-2.5 text-emerald-950">
                                    <CheckCircle2
                                      size={16}
                                      className="mt-0.5 shrink-0 text-emerald-700"
                                    />
                                    <p className="text-xs font-medium leading-relaxed">
                                      STK push prompt sent to{" "}
                                      <span className="font-bold">
                                        {mpesaPhone || customerPhone}
                                      </span>
                                      . Enter your M-Pesa PIN on your phone to
                                      complete payment.
                                    </p>
                                  </div>
                                ) : (
                                  <div className="stay-neu-well rounded-xl p-3 flex items-start gap-2 text-slate-600">
                                    <Smartphone
                                      size={15}
                                      className="mt-0.5 shrink-0 text-slate-500"
                                    />
                                    <p className="text-xs leading-relaxed">
                                      An M-Pesa PIN prompt will be sent to{" "}
                                      <span className="font-semibold text-slate-900">
                                        {mpesaPhone ||
                                          customerPhone ||
                                          "your phone"}
                                      </span>{" "}
                                      when you click submit below.
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="rounded-[20px] bg-gradient-to-br from-[#0F5947] to-[#176B55] p-5 text-white shadow-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-emerald-100/80">
                                Total due
                              </span>
                              <span className="text-xl font-bold">
                                {formatPrice(totalCartAmount)}
                              </span>
                            </div>

                            <button
                              type="submit"
                              disabled={submittingOrder}
                              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8F3DC] px-5 py-3.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {submittingOrder ? (
                                <>
                                  <ButtonLoader size={16} />
                                  {paymentOption === "PAY_UPFRONT"
                                    ? "Initiating STK Push..."
                                    : "Submitting Order..."}
                                </>
                              ) : paymentOption === "DIRECT_PAYMENT" ? (
                                "Confirm & Complete Order"
                              ) : paymentOption === "PAY_UPFRONT" ? (
                                stkStatus === "SENT" ? (
                                  "Confirm & Complete Order"
                                ) : (
                                  "Pay with M-Pesa & Submit Order"
                                )
                              ) : (
                                "Confirm Order (Pay on Delivery)"
                              )}
                              {!submittingOrder && <Check size={16} />}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ORDER SUCCESS */}
      <AnimatePresence>
        {orderSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/55 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 18, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 18, scale: 0.98 }}
              className="stay-neu-surface w-full max-w-sm rounded-[30px] p-6 text-center"
            >
              <div className="stay-neu-info mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#C8F3DC] text-emerald-900">
                <CheckCircle2 size={30} />
              </div>

              <h2
                className="mt-3 text-2xl font-extrabold text-slate-950"
                style={serif}
              >
                Order Confirmed!
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Thank you,{" "}
                <span className="font-semibold text-slate-800">
                  {orderSuccess.orderedByName}
                </span>{" "}
                · {listing?.businessName || "Store"}
              </p>

              {/* COMPACT PICKUP PASS CARD */}
              <div className="stay-neu-info mt-4 rounded-2xl bg-gradient-to-br from-[#C8F3DC] to-[#CBE6FF] p-4 text-center">
                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-950/75 flex items-center justify-center gap-1">
                  <Sparkles size={12} /> Pickup &amp; Delivery Code
                </p>
                <div className="mt-1 flex items-center justify-center gap-2">
                  <span className="text-2xl font-black text-slate-950 tracking-tight font-mono select-all">
                    {orderSuccess.pickupCode ||
                      generatePickupCode(orderSuccess.saleId)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const code =
                        orderSuccess.pickupCode ||
                        generatePickupCode(orderSuccess.saleId);
                      navigator.clipboard.writeText(code);
                      toast.success(`Copied "${code}"!`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 text-[11px] font-bold text-emerald-900 hover:bg-white transition active:scale-95"
                  >
                    <Clipboard size={11} /> Copy
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-700">
                  Show this code at pickup or delivery.
                </p>
              </div>

              {/* COMPACT PAYMENT STATUS */}
              <div className="mt-3">
                {orderSuccess.paymentOption === "PAY_DIRECT" ? (
                  orderSuccess.paymentStatus === "PAID" ? (
                    <div className="rounded-xl bg-[#C8F3DC]/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-950 flex items-center justify-center gap-1.5">
                      <CheckCircle2
                        size={15}
                        className="text-emerald-700 shrink-0"
                      />
                      <span>
                        Paid{" "}
                        {orderSuccess.transactionCode
                          ? `· ${orderSuccess.transactionCode}`
                          : ""}
                      </span>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#FCE8B2] px-3.5 py-2.5 text-xs font-semibold text-amber-950 flex items-center justify-center gap-1.5">
                      <Clock size={15} className="text-amber-700 shrink-0" />
                      <span>
                        Awaiting verification{" "}
                        {orderSuccess.transactionCode
                          ? `· ${orderSuccess.transactionCode}`
                          : ""}
                      </span>
                    </div>
                  )
                ) : orderSuccess.paymentOption === "PAY_UPFRONT" ? (
                  orderSuccess.paymentStatus === "PAID" ? (
                    <div className="rounded-xl bg-[#C8F3DC]/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-950 flex items-center justify-center gap-1.5">
                      <CheckCircle2
                        size={15}
                        className="text-emerald-700 shrink-0"
                      />
                      <span>
                        M-Pesa Paid{" "}
                        {orderSuccess.mpesaReceipt
                          ? `· ${orderSuccess.mpesaReceipt}`
                          : ""}
                      </span>
                    </div>
                  ) : orderSuccess.paymentStatus === "CANCELLED" ||
                    orderSuccess.paymentStatus === "FAILED" ||
                    orderSuccess.paymentStatus === "TIMED_OUT" ? (
                    <div className="rounded-xl bg-[#FFC9D4] p-3 text-xs text-rose-950 space-y-2">
                      <div className="flex items-center justify-center gap-1.5 font-bold">
                        <AlertTriangle size={14} />
                        <span>M-Pesa not completed</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setOrderSuccess((prev: any) =>
                            prev
                              ? {
                                  ...prev,
                                  paymentOption: "PAY_ON_DELIVERY",
                                  paymentStatus: "PAY_ON_DELIVERY",
                                }
                              : null,
                          )
                        }
                        className="w-full py-1.5 bg-white/90 text-rose-950 font-semibold text-xs rounded-lg hover:bg-white transition flex items-center justify-center gap-1.5"
                      >
                        <Truck size={13} /> Switch to Pay on Delivery
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#FCE8B2] px-3.5 py-2.5 text-xs font-semibold text-amber-950 flex items-center justify-center gap-2">
                      <ButtonLoader size={14} className="text-amber-700" />
                      <span>Enter M-Pesa PIN on your phone…</span>
                    </div>
                  )
                ) : (
                  <div className="rounded-xl bg-[#CBE6FF] px-3.5 py-2.5 text-xs font-semibold text-sky-950 flex items-center justify-center gap-1.5">
                    <Truck size={15} className="text-sky-800 shrink-0" />
                    <span>Pay on Delivery</span>
                  </div>
                )}
              </div>

              <div className="mt-5 grid gap-2">
                {listing?.phone &&
                  (() => {
                    const code =
                      orderSuccess.pickupCode ||
                      generatePickupCode(orderSuccess.saleId);
                    const waText =
                      orderSuccess.paymentOption === "PAY_DIRECT"
                        ? `Hey ${listing.businessName}, I just placed order "${code}" and paid directly. Name: ${orderSuccess.orderedByName}${orderSuccess.transactionCode ? `, M-Pesa Code: ${orderSuccess.transactionCode}` : ""}. Total: KES ${Number(orderSuccess.totalAmount || 0).toLocaleString()}.`
                        : orderSuccess.paymentOption === "PAY_UPFRONT"
                          ? `Hey ${listing.businessName}, I just placed order "${code}" (${orderSuccess.paymentStatus === "PAID" ? `Paid Upfront M-Pesa Receipt: ${orderSuccess.mpesaReceipt}` : "M-Pesa STK Prompt Sent"}). My name is ${orderSuccess.orderedByName}.`
                          : `Hey ${listing.businessName}, I just placed order "${code}" (Pay on Delivery / Collection). My name is ${orderSuccess.orderedByName}.`;

                    return (
                      <a
                        href={`https://wa.me/${formatWhatsAppNumber(listing.phone)}?text=${encodeURIComponent(waText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="stay-neu-pill-active flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white transition active:scale-95"
                      >
                        <MessageCircle size={16} />
                        WhatsApp "{code}"
                      </a>
                    );
                  })()}

                <button
                  type="button"
                  onClick={() => setOrderSuccess(null)}
                  className="stay-neu-pill rounded-full px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:text-emerald-950 active:scale-95"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PERSISTENT PICKUP BADGE (Shows if user has an active order within 24h) */}
      {!orderSuccess && savedOrderPass && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 max-w-sm w-[calc(100%-2rem)] animate-bounce-short">
          <div className="bg-slate-950 text-white rounded-2xl px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="min-w-0">
                <p className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                  Active Pickup Name
                </p>
                <p className="text-xs font-mono font-bold truncate">
                  "
                  {savedOrderPass.pickupCode ||
                    generatePickupCode(savedOrderPass.saleId)}
                  "
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setOrderSuccess(savedOrderPass)}
                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg transition"
              >
                View Ticket
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(`hlynk_order_pass_${slug}`);
                  setSavedOrderPass(null);
                }}
                className="p-1 text-slate-400 hover:text-white transition"
                title="Dismiss"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GALLERY */}
      <AnimatePresence>
        {gallery && (
          <GalleryModal
            images={gallery.images}
            title={gallery.title}
            description={gallery.description}
            onClose={() => setGallery(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoCell({
  icon,
  label,
  value,
  bgClass = "bg-white",
  tone = "text-slate-700",
  ornament,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  bgClass?: string;
  tone?: string;
  ornament?: ReactNode;
}) {
  return (
    <div
      className={`${bgClass} stay-neu-info relative flex min-w-0 items-start gap-3 rounded-[22px] p-4`}
    >
      <div
        className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/55 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.85),2px_2px_6px_rgba(15,23,42,0.08)] ${tone}`}
      >
        {icon}
      </div>
      <div className={`min-w-0 ${ornament ? "pr-6" : ""}`}>
        <p
          className={`text-[10px] font-bold uppercase tracking-[0.13em] ${tone} opacity-70`}
        >
          {label}
        </p>
        <p
          className={`mt-1 text-xs font-semibold ${ornament ? "break-words" : "truncate"} ${tone}`}
        >
          {value}
        </p>
      </div>
      {ornament && (
        <span
          aria-hidden
          className="pointer-events-none absolute -right-2 -top-3 h-11 w-11"
        >
          {ornament}
        </span>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="stay-neu-well h-12 w-full rounded-2xl px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400"
      />
    </div>
  );
}
