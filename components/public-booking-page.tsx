"use client";

import { ArrowLeft, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Loader2, Minus, Plus } from "lucide-react";
import { FaInstagram, FaMapMarkerAlt, FaPhoneAlt, FaUtensils, FaWhatsapp } from "react-icons/fa";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { argentinaToday, formatArgentinaDate, nextCalendarDate } from "../lib/argentina-date";
import { cn } from "../lib/cn";
import { bookingLogoUrl, type BookingLogoAppearance } from "../lib/public-booking-branding";
import { FOODIE_THEME_LABEL, NOCTURNO_PALETTE, type PublicThemeKey } from "../lib/public-booking-theme";
import { NocturnoBookingConfirmation, type BookingConfirmation } from "./nocturno-booking-confirmation";
import { PublicBookingLogo } from "./public-booking-logo";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/v1";
const QUICK_DATE_COUNT = 5;
const NOCTURNO_MAX_PARTY_SIZE = 10;

type SpecialLunchNotice = { date: string; title: string; introduction: string; benefits: string; conditions: string[]; whatsappMessage: string };
type Profile = { specialLunchNotice?: SpecialLunchNotice | null; name: string; logoUrl?: string | null; portalBranding?: { logoPath: string | null; displayName: string | null; logoAppearance?: BookingLogoAppearance }; coverImageUrl?: string | null; whatsappPhone?: string | null; bookingWhatsappPhone?: string | null; accentColor: string; publicTheme?: PublicThemeKey | null; minPartySize: number; maxPartySize: number; largePartyThreshold?: number | null; commentsEnabled?: boolean; publicInfo?: { phone?: string | null; menuUrl?: string | null; instagramUrl?: string | null; mapsUrl?: string | null }; supportedFeatures: string[]; branches: Array<{ slug: string; name: string }> };
type Slot = { time: string; departureTime?: string; arrivesNextDay?: boolean; hasArrivalWindow?: boolean };
type CalendarDateStatus = "unavailable" | "available" | "whatsapp-only";

type BookingTheme = {
  key: PublicThemeKey;
  label: string;
  defaultAccent: string;
  page: string;
  overlay: string;
  card: string;
  watermark: boolean;
  logo: string;
  ornament: boolean;
  header: string;
  eyebrow: string;
  title: string;
  badge: string;
  progressTrack: string;
  headingTitle: string;
  headingText: string;
  option: string;
  optionActive: string;
  optionIdle: string;
  optionActiveText: string;
  accentOutline: boolean;
  softAlpha: number;
  autoContrast: boolean;
  input: string;
  fieldLabel: string;
  whatsapp: string;
  whatsappLink: string;
  whatsappHint: string;
  panel: string;
  counterLabel: string;
  control: string;
  slot: string;
  slotActive: string;
  slotIdle: string;
  slotActiveText: string;
  notice: string;
  noticeTitle: string;
  noticeText: string;
  summary: string;
  muted: string;
  confirmTitle: string;
  chip: string;
  calendarNav: string;
  calendarMonth: string;
  calendarWeekdays: string;
  calendarDay: string;
  calendarDayEnabled: string;
  calendarDayDisabled: string;
  ghost: string;
  primary: string;
  error: string;
};

const THEMES: Record<PublicThemeKey, BookingTheme> = {
  classic: {
    key: "classic", label: "Actual", defaultAccent: "#FF5A00",
    page: "flex min-h-screen items-center justify-center bg-brand-ink",
    overlay: "linear-gradient(rgba(0,0,0,.38),rgba(0,0,0,.38))",
    card: "w-full max-w-2xl rounded-[34px] border border-white/60 bg-white/90 shadow-[0_28px_80px_rgba(0,0,0,.32)] backdrop-blur-md sm:min-h-[600px]",
    watermark: false, logo: "mx-auto h-20 w-auto pt-7 object-contain", ornament: false,
    header: "mb-7",
    eyebrow: "text-xs font-bold uppercase tracking-[.24em]",
    title: "mt-2 text-3xl font-extrabold tracking-[-.05em] text-brand-ink",
    badge: "rounded-full bg-[#FFF4ED] px-3 py-2 text-xs font-bold",
    progressTrack: "mt-6 h-2 rounded-full bg-brand-cloud",
    headingTitle: "text-2xl font-extrabold tracking-[-.04em] text-brand-ink",
    headingText: "mt-2 text-sm text-neutral-500",
    option: "rounded-[22px] border p-4 text-left font-bold",
    optionActive: "border-brand-orange bg-[#FFF4ED]", optionIdle: "border-brand-line bg-white", optionActiveText: "",
    accentOutline: false, softAlpha: 0, autoContrast: false,
    input: "foodie-input",
    fieldLabel: "block space-y-2 text-sm font-bold text-brand-ink",
    whatsapp: "group flex items-center gap-3 rounded-[22px] border border-[#25D366]/30 bg-[#EEF9F1] px-5 py-3 text-[#187A3E] transition hover:border-[#25D366]/60 hover:bg-[#E2F6E8] focus:outline-none focus:ring-4 focus:ring-[#25D366]/20",
    whatsappLink: "mt-5 flex items-center justify-center gap-2 rounded-full border border-[#25D366]/30 bg-[#EEF9F1] px-5 py-3 text-sm font-bold text-[#187A3E] transition hover:border-[#25D366]/60 hover:bg-[#E2F6E8]",
    whatsappHint: "mt-1 block text-xs font-semibold text-[#31834E]",
    panel: "rounded-[24px] border border-brand-line bg-white p-4 text-brand-ink",
    counterLabel: "font-bold text-brand-ink",
    control: "rounded-full border border-brand-line p-2 text-brand-ink disabled:opacity-40",
    slot: "rounded-2xl border px-3 py-4 font-bold transition",
    slotActive: "border-brand-orange bg-[#FFF4ED]", slotIdle: "border-brand-line bg-white hover:border-brand-orange", slotActiveText: "",
    notice: "rounded-[22px] border border-brand-line bg-brand-cloud p-5",
    noticeTitle: "text-brand-ink", noticeText: "mt-2 text-sm text-neutral-500",
    summary: "mt-7 rounded-[24px] bg-brand-cloud p-5 text-left text-brand-ink",
    muted: "text-neutral-500",
    confirmTitle: "mt-5 text-3xl font-extrabold text-brand-ink",
    chip: "rounded-full border border-brand-line px-3 py-2",
    calendarNav: "rounded-full p-2 text-brand-ink",
    calendarMonth: "capitalize",
    calendarWeekdays: "mt-4 grid grid-cols-7 gap-1 text-center text-xs font-bold text-neutral-400",
    calendarDay: "h-10 rounded-xl text-sm font-bold",
    calendarDayEnabled: "text-brand-ink hover:bg-[#FFF4ED]",
    calendarDayDisabled: "cursor-not-allowed text-neutral-300",
    ghost: "rounded-full border border-brand-line px-5 py-3 font-bold",
    primary: "flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 font-bold text-white disabled:opacity-60",
    error: "mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700"
  },
  campo: {
    key: "campo", label: "Campo", defaultAccent: "#7B2D26",
    page: "relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F3EEE6]",
    overlay: "linear-gradient(rgba(243,238,230,.82),rgba(243,238,230,.9))",
    card: "booking-paper relative z-10 w-full max-w-2xl rounded-[6px] border border-[#D8C9B4] bg-[#FBF8F2] shadow-[0_24px_60px_rgba(90,64,38,.16)] sm:min-h-[600px]",
    watermark: false, logo: "mx-auto h-20 w-auto pt-8 object-contain", ornament: true,
    header: "mb-8",
    eyebrow: "text-[11px] font-semibold uppercase tracking-[.34em]",
    title: "mt-2 font-display text-4xl font-semibold tracking-[-.01em] text-[#3A2E24]",
    badge: "rounded-full border border-[#D8C9B4] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.16em]",
    progressTrack: "mt-6 h-px w-full bg-[#D8C9B4]",
    headingTitle: "font-display text-3xl font-semibold text-[#3A2E24]",
    headingText: "mt-2 text-sm text-[#8B7B6B]",
    option: "rounded-[3px] border p-4 text-left font-semibold",
    optionActive: "", optionIdle: "border-[#D8C9B4] bg-transparent text-[#3A2E24] hover:border-[#B9A88F]", optionActiveText: "text-[#3A2E24]",
    accentOutline: true, softAlpha: 0.1, autoContrast: true,
    input: "w-full rounded-none border-0 border-b border-[#C9B9A2] bg-transparent px-1 py-3 font-display text-lg text-[#3A2E24] outline-none transition placeholder:text-[#B3A48F] focus:border-[#7B2D26]",
    fieldLabel: "block space-y-2 text-[11px] font-semibold uppercase tracking-[.18em] text-[#6B5B49]",
    whatsapp: "group flex items-center gap-3 rounded-[3px] border border-[#25D366]/30 bg-[#EEF9F1] px-5 py-3 text-[#187A3E] transition hover:border-[#25D366]/60 hover:bg-[#E2F6E8] focus:outline-none focus:ring-4 focus:ring-[#25D366]/20",
    whatsappLink: "mt-5 flex items-center justify-center gap-2 rounded-[3px] border border-[#25D366]/30 bg-[#EEF9F1] px-5 py-3 text-sm font-semibold text-[#187A3E] transition hover:border-[#25D366]/60 hover:bg-[#E2F6E8]",
    whatsappHint: "mt-1 block text-xs font-semibold text-[#31834E]",
    panel: "rounded-[3px] border border-[#D8C9B4] bg-[#FFFDF8] p-4 text-[#3A2E24]",
    counterLabel: "font-display text-lg font-semibold text-[#3A2E24]",
    control: "rounded-full border border-[#C9B9A2] p-2 text-[#6B5B49] disabled:opacity-40",
    slot: "rounded-[3px] border px-3 py-4 font-semibold",
    slotActive: "", slotIdle: "border-[#D8C9B4] bg-transparent text-[#3A2E24] hover:border-[#B9A88F]", slotActiveText: "text-[#3A2E24]",
    notice: "rounded-[3px] border border-[#D8C9B4] bg-[#F7F1E7] p-5",
    noticeTitle: "font-display text-lg font-semibold text-[#3A2E24]", noticeText: "mt-2 text-sm text-[#8B7B6B]",
    summary: "mt-7 rounded-[3px] border border-[#D8C9B4] bg-[#F7F1E7] p-5 text-left text-[#3A2E24]",
    muted: "text-[#8B7B6B]",
    confirmTitle: "mt-5 font-display text-3xl font-semibold text-[#3A2E24]",
    chip: "rounded-[3px] border border-[#D8C9B4] px-3 py-2",
    calendarNav: "rounded-full p-2 text-[#6B5B49] hover:bg-[#7B2D26]/10",
    calendarMonth: "font-display text-lg font-semibold capitalize text-[#3A2E24]",
    calendarWeekdays: "mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-[.12em] text-[#A79782]",
    calendarDay: "h-10 rounded-[3px] font-display text-base font-semibold",
    calendarDayEnabled: "text-[#3A2E24] hover:bg-[#7B2D26]/10",
    calendarDayDisabled: "cursor-not-allowed text-[#C9B9A2]",
    ghost: "rounded-[3px] border border-[#C9B9A2] px-5 py-3 font-semibold text-[#6B5B49]",
    primary: "flex flex-1 items-center justify-center gap-2 rounded-[3px] px-6 py-3.5 text-sm font-semibold uppercase tracking-[.18em] disabled:opacity-60",
    error: "mt-5 rounded-[3px] border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700"
  },
  bistro: {
    key: "bistro", label: "Bistró", defaultAccent: "#C9A227",
    page: "relative flex min-h-screen items-center justify-center overflow-hidden bg-[#141210]",
    overlay: "linear-gradient(rgba(20,18,16,.72),rgba(20,18,16,.86))",
    card: "relative z-10 w-full max-w-2xl rounded-[4px] border border-[#3A332A] bg-[#1E1B18] shadow-[0_30px_80px_rgba(0,0,0,.55)] sm:min-h-[600px]",
    watermark: false, logo: "mx-auto h-20 w-auto pt-8 object-contain", ornament: true,
    header: "mb-8",
    eyebrow: "text-[11px] font-semibold uppercase tracking-[.4em]",
    title: "mt-2 font-display text-4xl font-medium tracking-[-.01em] text-[#F4EFE6]",
    badge: "rounded-full border border-[#3A332A] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.16em]",
    progressTrack: "mt-6 h-px w-full bg-[#3A332A]",
    headingTitle: "font-display text-3xl font-medium text-[#F4EFE6]",
    headingText: "mt-2 text-sm text-[#9A9085]",
    option: "rounded-[2px] border p-4 text-left font-semibold",
    optionActive: "", optionIdle: "border-[#3A332A] bg-[#25211C] text-[#E8E1D6] hover:border-[#C9A227]/50", optionActiveText: "text-[#F4EFE6]",
    accentOutline: true, softAlpha: 0.18, autoContrast: true,
    input: "w-full rounded-none border-0 border-b border-[#3A332A] bg-transparent px-1 py-3 text-lg text-[#F4EFE6] outline-none transition placeholder:text-[#6F665C] focus:border-[#C9A227]",
    fieldLabel: "block space-y-2 text-[11px] font-semibold uppercase tracking-[.18em] text-[#9A9085]",
    whatsapp: "group flex items-center gap-3 rounded-[2px] border border-[#25D366]/30 bg-[#12241A] px-5 py-3 text-[#7BD8A0] transition hover:border-[#25D366]/60 hover:bg-[#17301F] focus:outline-none focus:ring-4 focus:ring-[#25D366]/20",
    whatsappLink: "mt-5 flex items-center justify-center gap-2 rounded-[2px] border border-[#25D366]/30 bg-[#12241A] px-5 py-3 text-sm font-semibold text-[#7BD8A0] transition hover:border-[#25D366]/60 hover:bg-[#17301F]",
    whatsappHint: "mt-1 block text-xs font-semibold text-[#5FB37E]",
    panel: "rounded-[2px] border border-[#3A332A] bg-[#25211C] p-4 text-[#F4EFE6]",
    counterLabel: "font-display text-lg font-medium text-[#F4EFE6]",
    control: "rounded-full border border-[#3A332A] p-2 text-[#C9A227] disabled:opacity-40",
    slot: "rounded-[2px] border px-3 py-4 font-semibold",
    slotActive: "", slotIdle: "border-[#3A332A] bg-[#25211C] text-[#E8E1D6] hover:border-[#C9A227]/50", slotActiveText: "text-[#F4EFE6]",
    notice: "rounded-[2px] border border-[#3A332A] bg-[#25211C] p-5",
    noticeTitle: "font-display text-lg font-medium text-[#F4EFE6]", noticeText: "mt-2 text-sm text-[#9A9085]",
    summary: "mt-7 rounded-[2px] border border-[#3A332A] bg-[#25211C] p-5 text-left text-[#E8E1D6]",
    muted: "text-[#9A9085]",
    confirmTitle: "mt-5 font-display text-3xl font-medium text-[#F4EFE6]",
    chip: "rounded-[2px] border border-[#3A332A] px-3 py-2",
    calendarNav: "rounded-full p-2 text-[#C9A227] hover:bg-[#C9A227]/15",
    calendarMonth: "font-display text-lg font-medium capitalize text-[#F4EFE6]",
    calendarWeekdays: "mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-[.12em] text-[#7A7166]",
    calendarDay: "h-10 rounded-[2px] font-display text-base font-medium",
    calendarDayEnabled: "text-[#E8E1D6] hover:bg-[#C9A227]/15",
    calendarDayDisabled: "cursor-not-allowed text-[#5A5248]",
    ghost: "rounded-[2px] border border-[#3A332A] px-5 py-3 font-semibold text-[#C9A227]",
    primary: "flex flex-1 items-center justify-center gap-2 rounded-[2px] px-6 py-3.5 text-sm font-semibold uppercase tracking-[.18em] disabled:opacity-60",
    error: "mt-5 rounded-[2px] border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-300"
  },
  nocturno: {
    key: "nocturno", label: FOODIE_THEME_LABEL, defaultAccent: NOCTURNO_PALETTE.accent,
    page: "booking-viewport--foodie flex min-h-svh items-start justify-center bg-[#11100E] sm:items-center",
    overlay: "linear-gradient(rgba(12,11,12,.68),rgba(12,11,12,.73))",
    card: "w-full max-w-[640px] rounded-3xl bg-[var(--booking-surface)] text-white shadow-[0_24px_80px_rgba(0,0,0,.42)] sm:rounded-[28px] [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#9ED7FF]",
    watermark: false, logo: "mx-auto h-16 max-w-[70%] pt-5 object-contain", ornament: false,
    header: "mb-5 sm:mb-8",
    eyebrow: "text-xs font-extrabold uppercase tracking-wide text-white sm:text-base",
    title: "mt-3 break-words text-[22px] font-semibold leading-tight sm:mt-4 sm:text-[34px]",
    badge: "",
    progressTrack: "h-1 w-full max-w-[19.5rem] rounded-full bg-[#4C4C4C] sm:h-1.5",
    headingTitle: "inline-block rounded-xl bg-[var(--booking-accent)] px-2.5 py-1 text-[19px] font-extrabold leading-snug text-white sm:rounded-2xl sm:px-3 sm:py-1.5 sm:uppercase",
    headingText: "mt-1.5 text-sm text-[#EBEBEB] sm:mt-2 sm:text-base",
    option: "min-h-11 rounded-xl border px-4 py-2.5 text-left text-sm font-semibold",
    optionActive: "border-[color:var(--booking-accent)] bg-[var(--booking-control)]", optionIdle: "border-[#625D60] hover:bg-[var(--booking-control)]", optionActiveText: "",
    accentOutline: false, softAlpha: 0, autoContrast: false,
    input: "min-h-11 w-full rounded-2xl bg-white px-4 py-2.5 text-base text-[color:var(--booking-surface)]",
    fieldLabel: "block space-y-1.5 text-sm font-semibold text-white",
    whatsapp: "group flex min-h-12 items-center gap-2.5 rounded-2xl border border-[color:var(--booking-accent)] px-3 py-2 transition hover:bg-[#363234] sm:gap-3 sm:rounded-3xl sm:py-2.5",
    whatsappLink: "mt-4 flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#64D990] px-4 py-2.5 text-sm font-bold text-[#A1EAB9] hover:bg-[#2D4034]",
    whatsappHint: "mt-0.5 block text-xs text-[#EBEBEB] sm:mt-1",
    panel: "rounded-2xl p-2 sm:p-4",
    counterLabel: "",
    control: "inline-flex h-11 w-12 items-center justify-center rounded-full text-[color:var(--booking-accent)] enabled:active:bg-[#EBEBEB] disabled:opacity-35 sm:h-12 [@media(hover:hover)]:enabled:hover:bg-[#EBEBEB]",
    slot: "min-h-11 rounded-lg border px-2 py-3 text-[19px] font-bold transition",
    slotActive: "border-transparent", slotIdle: "border-transparent bg-[var(--booking-control)] hover:bg-[#4C4C4C]", slotActiveText: "",
    notice: "rounded-2xl border border-[#61595D] bg-[#2D292C] p-4",
    noticeTitle: "font-bold text-[#FAFAFA]", noticeText: "mt-2 text-sm text-[#D0C9CC]",
    summary: "mt-6 rounded-2xl bg-[#2D292C] p-5 text-left",
    muted: "text-[#D0C9CC]",
    confirmTitle: "mt-4 text-2xl font-bold text-[#FAFAFA]",
    chip: "min-h-9 rounded-full border border-[#70686C] px-3 py-2 hover:bg-[#383436]",
    calendarNav: "inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#454044]",
    calendarMonth: "text-center text-sm font-bold capitalize",
    calendarWeekdays: "mt-3 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#D0C9CC]",
    calendarDay: "h-11 rounded-lg text-sm font-semibold",
    calendarDayEnabled: "text-[#FAFAFA] hover:bg-[#454044]",
    calendarDayDisabled: "cursor-not-allowed text-[#91888D]",
    ghost: "inline-flex min-h-11 items-center justify-center rounded-full border border-[#70686C] px-3.5 hover:bg-[#383436]",
    primary: "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-3 py-2.5 text-[19px] font-extrabold leading-snug text-white enabled:hover:brightness-95 disabled:opacity-55 sm:min-h-14",
    error: "mt-5 rounded-2xl border border-[#DA8A86] bg-[#3B2528] p-4 text-sm font-semibold text-[#FFD8D5]"
  }
};

function softColor(hex: string, alpha: number) {
  const value = hex.replace("#", "");
  if (value.length !== 6) return hex;
  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);
  if ([red, green, blue].some((channel) => Number.isNaN(channel))) return hex;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function contrastText(hex: string) {
  const value = hex.replace("#", "");
  if (value.length !== 6) return "#FFFFFF";
  const channels = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255).map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  if (channels.some((channel) => Number.isNaN(channel))) return "#FFFFFF";
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return luminance > 0.2 ? "#141210" : "#FFFFFF";
}

function bookingPartyLimit(profile: Profile) {
  return profile.publicTheme === "nocturno" ? Math.min(profile.maxPartySize, NOCTURNO_MAX_PARTY_SIZE) : profile.maxPartySize;
}

export function PublicBookingPage({ restaurantSlug }: { restaurantSlug: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [step, setStep] = useState(1); const [branch, setBranch] = useState(""); const [partySize, setPartySize] = useState(2);
  const [date, setDate] = useState(""); const [time, setTime] = useState(""); const [slots, setSlots] = useState<Slot[]>([]);
  const [whatsappOnlyDates, setWhatsappOnlyDates] = useState<Set<string>>(new Set());
  const [nocturnoDateStatus, setNocturnoDateStatus] = useState<CalendarDateStatus>("unavailable");
  const [nocturnoQuickPage, setNocturnoQuickPage] = useState(0);
  const [fullName, setFullName] = useState(""); const [phone, setPhone] = useState(""); const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true); const [slotsLoading, setSlotsLoading] = useState(false); const [validating, setValidating] = useState(false); const [error, setError] = useState(""); const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const bookingContent = useRef<HTMLDivElement>(null);
  const previousStep = useRef(step);
  const theme = THEMES[profile?.publicTheme || "classic"] || THEMES.classic;
  const nocturno = theme.key === "nocturno";
  const portalBranding = nocturno ? profile?.portalBranding : undefined;
  const portalLogo = bookingLogoUrl(portalBranding?.logoPath, API_URL);
  const portalName = portalBranding ? portalBranding.displayName : profile?.name;
  const GuestCounter = nocturno ? NocturnoCounter : Counter;

  useEffect(() => {
    fetch(`${API_URL}/public/reservations/${restaurantSlug}`)
      .then(async (response) => { if (!response.ok) throw new Error(response.status === 409 ? "Las reservas online no est\u00e1n disponibles." : "No encontramos este restaurante."); return response.json() as Promise<Profile>; })
      .then((data) => {
        setProfile(data);
        setBranch(data.branches[0]?.slug || "");
        setPartySize(Math.min(bookingPartyLimit(data), Math.max(data.minPartySize, 2)));
      })
      .catch((reason) => setError(reason.message)).finally(() => setLoading(false));
  }, [restaurantSlug]);

  useEffect(() => {
    if (!profile || step !== 3 || !date) return;
    const controller = nocturno ? new AbortController() : undefined;
    setSlotsLoading(true);
    const query = new URLSearchParams({ branch, date, partySize: String(partySize) });
    fetch(`${API_URL}/public/reservations/${restaurantSlug}/availability?${query}`, controller && { signal: controller.signal })
      .then(async (response) => { if (!response.ok) throw new Error("No pudimos consultar los horarios."); return response.json() as Promise<{ slots: Slot[] }>; })
      .then((data) => {
        if (controller?.signal.aborted) return;
        setSlots(data.slots);
        if (nocturno) setTime((previous) => data.slots.some((slot) => slot.time === previous) ? previous : "");
        else if (!data.slots.some((slot) => slot.time === time)) setTime("");
      })
      .catch((reason) => {
        if (controller?.signal.aborted) return;
        if (nocturno) {
          setSlots([]);
          setTime("");
        }
        setError(reason.message);
      })
      .finally(() => {
        if (!controller?.signal.aborted) setSlotsLoading(false);
      });
    return () => controller?.abort();
  }, [profile, step, branch, date, partySize, restaurantSlug, nocturno]);

  useEffect(() => {
    if (nocturno && previousStep.current !== step) {
      bookingContent.current?.querySelector<HTMLElement>("section h2")?.focus();
    }
    previousStep.current = step;
  }, [nocturno, step]);

  const accent = nocturno ? theme.defaultAccent : profile?.accentColor || theme.defaultAccent;
  const whatsappUrl = profile?.whatsappPhone ? `https://wa.me/${profile.whatsappPhone.replace(/\D/g, "")}` : null;
  const whatsappOnly = nocturno ? nocturnoDateStatus === "whatsapp-only" : whatsappOnlyDates.has(date);
  const dateBlocked = nocturno && step === 2 && nocturnoDateStatus !== "available";
  const whatsappOnlyUrl = whatsappOnly && profile?.bookingWhatsappPhone
    ? `https://wa.me/${profile.bookingWhatsappPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hola, quiero consultar por una reserva para el ${date.split("-").reverse().join("/")} en ${profile.branches.find((item) => item.slug === branch)?.name || branch}. Somos ${partySize} personas.`)}`
    : null;
  const specialLunchNotice = !whatsappOnly && profile?.specialLunchNotice?.date === date ? profile.specialLunchNotice : null;
  const specialWhatsappPhone = profile?.whatsappPhone || profile?.publicInfo?.phone;
  const specialWhatsappUrl = specialLunchNotice && specialWhatsappPhone
    ? `https://wa.me/${specialWhatsappPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`${specialLunchNotice.whatsappMessage} Sede: ${profile?.branches.find((item) => item.slug === branch)?.name || branch}. Somos ${partySize} personas.`)}`
    : null;
  const branchName = profile?.branches.find((item) => item.slug === branch)?.name || "";
  const partyLabel = `${partySize} ${partySize === 1 ? "persona" : "personas"}`;
  const slotSummary = nocturno ? `Para ${partyLabel} el ${formatArgentinaDate(date)}` : `${date} \u00b7 ${partySize} personas`;
  const selectedSlot = slots.find((slot) => slot.time === time);
  const selectedArrivalDate = date && selectedSlot?.arrivesNextDay ? nextCalendarDate(date) : date;
  const detailsSummary = nocturno
    ? `${branchName}, ${formatArgentinaDate(selectedArrivalDate)} a las ${time}, ${partyLabel}`
    : `${branchName} \u00b7 ${selectedArrivalDate} \u00b7 ${time} \u00b7 ${partySize} personas`;
  const departureNoticeSlot = time || slots.some((slot) => slot.hasArrivalWindow)
    ? selectedSlot
    : slots.find((slot) => slot.departureTime);
  const showDepartureNotice = departureNoticeSlot?.departureTime && !departureNoticeSlot.hasArrivalWindow;
  const departureDateLabel = date && departureNoticeSlot?.departureTime &&
    (departureNoticeSlot.arrivesNextDay || departureNoticeSlot.departureTime < departureNoticeSlot.time)
    ? ` del ${formatArgentinaDate(nextCalendarDate(date))}`
    : "";
  const goBack = () => { setError(""); if (nocturno) setSlotsLoading(false); setStep((current) => current - 1); };
  const chooseDate = (nextDate: string) => { setDate(nextDate); setTime(""); };
  const chooseNocturnoDate = (nextDate: string) => {
    chooseDate(nextDate);
    setSlots([]);
    setError("");
  };
  const resetDate = () => {
    if (nocturno) {
      setNocturnoQuickPage(0);
      chooseNocturnoDate("");
    } else chooseDate("");
  };
  const selectedStyle = (active: boolean) => active && theme.accentOutline ? { borderColor: accent, backgroundColor: softColor(accent, theme.softAlpha) } : undefined;
  const accentText = theme.autoContrast ? contrastText(accent) : "#FFFFFF";
  const primaryStyle = { backgroundColor: accent, ...(theme.autoContrast ? { color: accentText } : {}) };
  const themeVariables = nocturno ? {
    "--booking-accent": NOCTURNO_PALETTE.accent,
    "--booking-surface": NOCTURNO_PALETTE.surface,
    "--booking-control": NOCTURNO_PALETTE.control,
  } as CSSProperties : undefined;
  const onlineLimit = profile ? bookingPartyLimit(profile) : 15;
  const canChoosePartySize = !nocturno || (profile?.minPartySize ?? 1) <= onlineLimit;
  const whatsappCardTitle = `¿Mesa para más de ${nocturno ? NOCTURNO_MAX_PARTY_SIZE : onlineLimit} personas?`;
  const whatsappCardHint = "Escribinos y organizamos tu reserva por WhatsApp";
  const whatsappCard = whatsappUrl ? <a href={whatsappUrl} target="_blank" rel="noreferrer" className={theme.whatsapp}>
    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", nocturno ? "h-8 w-8 bg-[#05C141] text-white sm:h-9 sm:w-9" : "bg-[#25D366] text-white")}>
      <FaWhatsapp className="h-5 w-5" />
    </span>
    <span className="text-left leading-tight">
      <span className={nocturno ? "block text-[13px] font-bold sm:text-sm sm:font-extrabold" : "block text-sm font-extrabold"}>{whatsappCardTitle}</span>
      <span className={theme.whatsappHint}>
        {nocturno ? <><span className="sm:hidden">Escribinos por WhatsApp</span><span className="hidden sm:inline">{whatsappCardHint}</span></> : whatsappCardHint}
      </span>
    </span>
    <ChevronRight className={cn("ml-auto h-5 w-5 transition-transform group-hover:translate-x-1", nocturno && "h-4 w-4 shrink-0 text-[color:var(--booking-accent)] sm:h-5 sm:w-5")} />
  </a> : null;
  const continueLabel = nocturno ? [
    `Continuar con ${partySize} ${partySize === 1 ? "comensal" : "comensales"}`,
    "Continuar con la fecha",
    "Continuar con el horario",
  ][step - 1] : "Continuar";
  const primaryLabel = validating ? "Verificando..." : step === 4 ? "Confirmar reserva" : continueLabel;
  const compactContinue = nocturno && step <= 3 && !validating;
  const compactConfirm = nocturno && step === 4;

  const continueBooking = async () => {
    setError("");
    if (step === 1 && !canChoosePartySize) return;
    if (step === 1 && !branch) return setError("Eleg\u00ed una sede para continuar.");
    if (step === 2 && !date) return setError("Eleg\u00ed una fecha para continuar.");
    if (step === 2 && (whatsappOnly || dateBlocked)) return;
    if (step === 3) {
      if (!time) return setError("Eleg\u00ed un horario disponible.");
      setValidating(true);
      try {
        const response = await fetch(`${API_URL}/public/reservations/${restaurantSlug}/validate-slot`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ branch, date, partySize, time }) });
        if (!response.ok) throw new Error("Ese horario acaba de dejar de estar disponible. Eleg\u00ed otro.");
        setStep(4);
      } catch (reason) { setTime(""); setError(reason instanceof Error ? reason.message : "Ese horario ya no est\u00e1 disponible."); } finally { setValidating(false); }
      return;
    }
    if (step === 4) {
      if (!fullName.trim() || !phone.trim()) return setError("Complet\u00e1 tu nombre y tel\u00e9fono.");
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/public/reservations/${restaurantSlug}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ branch, date, partySize, time, fullName, phone, notes: notes || undefined, website: "" }) });
        const result = await response.json();
        if (!response.ok) throw new Error(result?.message?.message || result?.message || "No pudimos confirmar la reserva.");
        setConfirmation(result); setStep(5);
      } catch (reason) { setError(reason instanceof Error ? reason.message : "No pudimos confirmar la reserva."); } finally { setLoading(false); }
      return;
    }
    setStep((current) => current + 1);
  };

  if (loading && !profile) return <PublicFrame theme={theme} name={theme.label}><Loading accent={accent} /></PublicFrame>;
  if (error && !profile) return <PublicFrame theme={theme} name={theme.label}><Notice theme={theme} title="Reservas online" text={error} /></PublicFrame>;
  if (!profile) return null;

  return <PublicFrame theme={theme} themeStyle={themeVariables} cover={profile.coverImageUrl} logo={portalLogo ? undefined : profile.logoUrl} name={profile.name}>
    <div ref={bookingContent} className={nocturno ? "mx-auto w-full px-4 py-6 min-[380px]:px-5 sm:px-12 sm:py-12" : "mx-auto w-full max-w-xl px-5 py-7 sm:px-9 sm:py-10"}>
      <header className={theme.header}>
        {nocturno ? <>
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            <p className={cn(theme.eyebrow, "shrink-0")}>Reserva online</p>
            <div className={theme.progressTrack} role="progressbar" aria-label="Progreso de la reserva" aria-valuenow={Math.min(step, 4)} aria-valuemax={4}>
              <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(step, 4) * 25}%`, backgroundColor: accent }} />
            </div>
          </div>
          {portalLogo ? <div className="mt-3 sm:mt-4">
            <PublicBookingLogo src={portalLogo} alt={portalName ? "" : `Logo de ${profile.name}`} appearance={portalBranding?.logoAppearance} />
          </div> : null}
          <h1 className={portalName ? theme.title : "sr-only"}>{portalName || "Reserva online"}</h1>
        </> : <>
          <div className="flex items-start justify-between">
            <div>
              <p className={cn(theme.eyebrow, theme.ornament && "booking-ornament")} style={{ color: accent }}>Reserva online</p>
              <h1 className={theme.title}>{profile.name}</h1>
            </div>
            <span className={theme.badge} style={{ color: accent }}>Paso {step}/5</span>
          </div>
          {step < 5 ? <div className={theme.progressTrack}><div className="h-full rounded-full transition-all" style={{ width: `${step * 25}%`, backgroundColor: accent }} /></div> : null}
        </>}
      </header>

      {step === 1 ? <section className={nocturno ? "space-y-4 sm:space-y-6" : "space-y-5"}>
        {canChoosePartySize ? <>
          <Heading theme={theme} title={nocturno ? "¿Cuántos comensales?" : "¿Dónde querés reservar?"} text={nocturno && profile.branches.length <= 1 ? "Elegí la cantidad de personas." : "Elegí la sede y la cantidad de personas."} hideTextOnMobile={nocturno && profile.branches.length === 1} />
          {!nocturno || profile.branches.length > 1 ? <div className="grid gap-3">{profile.branches.map((item) => {
            const active = branch === item.slug;
            return <button type="button" key={item.slug} aria-pressed={nocturno ? active : undefined} onClick={() => { setBranch(item.slug); resetDate(); }} style={selectedStyle(active)} className={cn(theme.option, active ? cn(theme.optionActive, theme.optionActiveText) : theme.optionIdle)}>{item.name}</button>;
          })}</div> : null}
          <GuestCounter theme={theme} value={partySize} min={profile.minPartySize} max={onlineLimit} onChange={(value) => { setPartySize(value); resetDate(); }} />
        </> : <Notice theme={theme} title="Reservas online no disponibles" text="Contactá al restaurante para coordinar tu reserva." />}
        {whatsappCard}
      </section> : null}

      {step === 2 ? <section className={nocturno ? "space-y-4 sm:space-y-5" : "space-y-5"}>
        <Heading theme={theme} title="¿Qué día te gustaría venir?" text={`Sede: ${branchName}`} />
        {nocturno ? <NocturnoCalendar
          key={`${restaurantSlug}:${branch}:${partySize}`}
          theme={theme}
          restaurantSlug={restaurantSlug}
          branch={branch}
          partySize={partySize}
          value={date}
          quickPage={nocturnoQuickPage}
          onQuickPageChange={setNocturnoQuickPage}
          onChange={chooseNocturnoDate}
          onDateStatusChange={setNocturnoDateStatus}
          selectionStyle={{ backgroundColor: NOCTURNO_PALETTE.text, color: NOCTURNO_PALETTE.surface }}
        /> : <FoodieCalendar theme={theme} restaurantSlug={restaurantSlug} branch={branch} partySize={partySize} value={date} onChange={chooseDate} onWhatsappOnlyDatesChange={setWhatsappOnlyDates} accent={accent} />}
        {whatsappOnly ? <div className={theme.notice}>
          <h2 className={theme.noticeTitle}>{nocturno ? "Día especial con reservas solo por WhatsApp" : "Día especial · Solo WhatsApp"}</h2>
          <p className={theme.noticeText}>Para esta fecha, las reservas se coordinan por WhatsApp.</p>
          {whatsappOnlyUrl ? <a href={whatsappOnlyUrl} target="_blank" rel="noreferrer" className={theme.whatsappLink}><FaWhatsapp className="h-5 w-5" />Consultar por WhatsApp</a> : <p className={theme.noticeText}>El WhatsApp de reservas no está disponible. Contactá al restaurante para consultar.</p>}
        </div> : null}
      </section> : null}

      {step >= 2 && step <= 4 && specialLunchNotice ? <aside className={cn(theme.notice, "my-6")} aria-label="Día de la Madre">
        <p className={cn("text-xs font-bold uppercase tracking-wider", theme.muted)}>{nocturno ? "Día de la Madre, domingo 18 de octubre de 2026" : "Domingo 18 de octubre de 2026 · Día de la Madre"}</p>
        <h2 className={cn(theme.noticeTitle, "mt-2")}>{specialLunchNotice.title}</h2>
        <p className={theme.noticeText}><strong>{specialLunchNotice.introduction}</strong> {specialLunchNotice.benefits}</p>
        <p className={theme.noticeText}>Las reservas para el almuerzo requieren seña previa y se coordinan por WhatsApp. Para cenar, elegí uno de los horarios habituales disponibles en esta web.</p>
        {specialWhatsappUrl ? <a href={specialWhatsappUrl} target="_blank" rel="noreferrer" className={theme.whatsappLink}><FaWhatsapp className="h-5 w-5 shrink-0" />Consultar por el almuerzo en WhatsApp</a> : <p className={theme.noticeText}>Contactanos directamente para coordinar tu reserva de almuerzo.</p>}
        <details className={cn("mt-4 text-sm", theme.muted)}>
          <summary className="cursor-pointer font-semibold">Ver turnos y condiciones del almuerzo</summary>
          <ul className="mt-3 list-disc space-y-3 pl-5">{specialLunchNotice.conditions.map((condition) => <li key={condition}>{condition}</li>)}</ul>
        </details>
      </aside> : null}

      {step === 3 ? <section className={nocturno ? "space-y-4 sm:space-y-6" : "space-y-6"}><Heading theme={theme} title={specialLunchNotice ? "Elegí un horario para cenar" : "Elegí un horario"} text={slotSummary} />{slotsLoading ? <Loading accent={accent} /> : slots.length ? <><div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{slots.map((slot) => { const active = time === slot.time; return <button type="button" key={slot.time} aria-pressed={nocturno ? active : undefined} onClick={() => setTime(slot.time)} style={nocturno && active ? primaryStyle : selectedStyle(active)} className={cn(theme.slot, active ? cn(theme.slotActive, theme.slotActiveText) : theme.slotIdle)}>{slot.time}{slot.arrivesNextDay ? <span className="block text-[10px] font-medium">Día siguiente</span> : null}</button>; })}</div>{showDepartureNotice && departureNoticeSlot ? <p className={cn("text-xs leading-relaxed", theme.muted)}>Para la reserva de las {departureNoticeSlot.time}, la mesa debe desocuparse a las {departureNoticeSlot.departureTime}{departureDateLabel}.</p> : null}</> : <div className="space-y-4"><Notice theme={theme} title="Sin horarios" text={specialLunchNotice ? "No encontramos horarios disponibles para la cena. Para el almuerzo especial, contactanos por WhatsApp desde el aviso." : "No encontramos horarios para esta fecha. Probá con otro día."} />{whatsappCard}</div>}</section> : null}

      {step === 4 ? <section className={nocturno ? "space-y-4 sm:space-y-5" : "space-y-5"}><Heading theme={theme} title="Tus datos" text={detailsSummary} /><Field theme={theme} label="Nombre y apellido"><input value={fullName} onChange={(event) => setFullName(event.target.value)} className={theme.input} autoComplete="name" /></Field><Field theme={theme} label="Teléfono"><input value={phone} onChange={(event) => setPhone(event.target.value)} className={theme.input} inputMode="tel" autoComplete="tel" /></Field>{profile.commentsEnabled ? <Field theme={theme} label="Comentarios (opcional)"><textarea value={notes} onChange={(event) => setNotes(event.target.value)} className={cn(theme.input, "min-h-24")} /></Field> : null}</section> : null}

      {step === 5 && nocturno && confirmation ? <NocturnoBookingConfirmation confirmation={confirmation} whatsappUrl={whatsappUrl} /> : null}

      {step === 5 && !nocturno ? <section className="py-6 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16" style={{ color: accent }} />
        <h2 className={theme.confirmTitle}>
          {confirmation?.status === "pending" ? "Reserva pendiente de seña" : "Reserva confirmada"}
        </h2>
        <p className={cn("mt-3", theme.muted)}>{confirmation?.status === "pending" ? "Conservamos tu lugar. El equipo revisará la seña y confirmará la reserva manualmente." : "Tu reserva fue registrada correctamente."}</p>
        <div className={theme.summary}>
          <b>{confirmation?.branch}</b>
          <p className="mt-2">{confirmation?.date} · {confirmation?.time}</p>
          <p>{confirmation?.partySize} personas</p>
          <p className="mt-4 text-sm font-bold" style={{ color: accent }}>Código: {confirmation?.code}</p>
        </div>
        {confirmation?.deposit && <div className="mx-auto mt-4 max-w-md rounded-2xl border p-4 text-left">
          <p>Seña requerida: $ {Number(confirmation.deposit.requiredAmount).toLocaleString("es-AR")}</p>
          <p>Alias: {confirmation.deposit.instructions?.bankAlias || "Consultá al equipo"}</p>
          <p>CBU: {confirmation.deposit.instructions?.bankCbu || "—"}</p>
          <p>Titular: {confirmation.deposit.instructions?.bankHolder}</p>
          {confirmation.deposit.dueAt && <p>Plazo: {new Date(confirmation.deposit.dueAt).toLocaleString("es-AR")}</p>}
          <p>Enviá el comprobante por WhatsApp indicando el código de reserva. Recibirlo no acredita automáticamente el pago.</p>
        </div>}
        {whatsappUrl ? <a href={whatsappUrl} target="_blank" rel="noreferrer" className={theme.whatsappLink}><FaWhatsapp className="h-5 w-5" />¿Necesitás ayuda o son más personas? Escribinos</a> : null}
      </section> : null}

      {error ? <p role={nocturno ? "alert" : undefined} className={theme.error}>{error}</p> : null}

      {step === 1 && profile.publicInfo && Object.values(profile.publicInfo).some(Boolean) ? <div className={`mt-5 flex flex-wrap gap-2 text-xs font-bold ${theme.muted}`}>{profile.publicInfo.menuUrl ? <a className={cn(theme.chip, "inline-flex items-center gap-1.5")} href={profile.publicInfo.menuUrl} target="_blank" rel="noreferrer"><FaUtensils className="h-3.5 w-3.5" />Ver carta</a> : null}{profile.publicInfo.mapsUrl ? <a className={cn(theme.chip, "inline-flex items-center gap-1.5")} href={profile.publicInfo.mapsUrl} target="_blank" rel="noreferrer"><FaMapMarkerAlt className="h-3.5 w-3.5" />Cómo llegar</a> : null}{profile.publicInfo.instagramUrl ? <a className={cn(theme.chip, "inline-flex items-center gap-1.5")} href={profile.publicInfo.instagramUrl} target="_blank" rel="noreferrer"><FaInstagram className="h-3.5 w-3.5" />Instagram</a> : null}{profile.publicInfo.phone ? <a className={cn(theme.chip, "inline-flex items-center gap-1.5")} href={`tel:${profile.publicInfo.phone}`}><FaPhoneAlt className="h-3.5 w-3.5" />Llamar</a> : null}</div> : null}

      {step < 5 && (step !== 1 || canChoosePartySize) ? <footer className={nocturno ? "mt-6 flex gap-2.5 sm:mt-8 sm:gap-3" : "mt-8 flex gap-3"}>
        {step > 1 ? <button type="button" onClick={goBack} className={theme.ghost} aria-label="Atrás"><ArrowLeft className="h-4 w-4" /></button> : null}
        {!(step === 2 && whatsappOnly) ? <button type="button" aria-label={compactContinue || compactConfirm ? primaryLabel : undefined} disabled={loading || slotsLoading || validating || dateBlocked || (nocturno && step === 3 && !time)} onClick={() => void continueBooking()} style={primaryStyle} className={theme.primary}>
          {compactContinue ? <><span className="sm:hidden">Continuar</span><span className="hidden sm:inline">{primaryLabel}</span></>
            : compactConfirm ? <><span className="min-[360px]:hidden">Confirmar</span><span className="hidden min-[360px]:inline">{primaryLabel}</span></>
            : primaryLabel}
          <ChevronRight className={cn("h-4 w-4", nocturno && "shrink-0")} />
        </button> : null}
      </footer> : null}
    </div>
  </PublicFrame>;
}

function FoodieCalendar({ theme, restaurantSlug, branch, partySize, value, onChange, onWhatsappOnlyDatesChange, accent }: { theme: BookingTheme; restaurantSlug: string; branch: string; partySize: number; value: string; onChange: (value: string) => void; onWhatsappOnlyDatesChange: (dates: Set<string>) => void; accent: string }) {
  const initial = useMemo(() => new Date(), []); const [month, setMonth] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1)); const [available, setAvailable] = useState<Set<string>>(new Set()); const [whatsappOnly, setWhatsappOnly] = useState<Set<string>>(new Set()); const [loading, setLoading] = useState(false);
  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  useEffect(() => { if (!branch) return; let active = true; setLoading(true); setAvailable(new Set()); setWhatsappOnly(new Set()); onWhatsappOnlyDatesChange(new Set()); const query = new URLSearchParams({ branch, month: monthKey, partySize: String(partySize) }); fetch(`${API_URL}/public/reservations/${restaurantSlug}/calendar?${query}`).then((response) => response.ok ? response.json() : Promise.reject()).then((data: { availableDates: string[]; contactDates?: string[]; whatsappOnlyDates?: string[] }) => { if (!active) return; const specialDates = new Set(data.whatsappOnlyDates || []); setWhatsappOnly(specialDates); onWhatsappOnlyDatesChange(specialDates); setAvailable(new Set([...data.availableDates, ...(data.contactDates || []), ...specialDates])); }).catch(() => { if (active) { setAvailable(new Set()); setWhatsappOnly(new Set()); onWhatsappOnlyDatesChange(new Set()); } }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [restaurantSlug, branch, monthKey, partySize, onWhatsappOnlyDatesChange]);
  const firstWeekday = new Date(month.getFullYear(), month.getMonth(), 1).getDay(); const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return <div className={theme.panel}><div className="flex items-center justify-between"><button type="button" aria-label="Mes anterior" onClick={() => { onChange(""); setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1)); }} className={theme.calendarNav}><ChevronLeft className="h-4 w-4" /></button><b className={theme.calendarMonth}>{month.toLocaleDateString("es-AR", { month: "long", year: "numeric" })}</b><button type="button" aria-label="Mes siguiente" onClick={() => { onChange(""); setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1)); }} className={theme.calendarNav}><ChevronRight className="h-4 w-4" /></button></div><div className={theme.calendarWeekdays}>{"D L M M J V S".split(" ").map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div><div className="mt-3 grid grid-cols-7 gap-1">{Array.from({ length: firstWeekday }, (_, index) => <span key={`empty-${index}`} />)}{Array.from({ length: days }, (_, index) => { const current = `${monthKey}-${String(index + 1).padStart(2, "0")}`; const enabled = available.has(current); const active = value === current; const contact = whatsappOnly.has(current); return <button type="button" key={current} aria-label={contact ? `${index + 1}: solo WhatsApp` : undefined} title={contact ? "Día especial · Solo WhatsApp" : undefined} disabled={!enabled || loading} onClick={() => onChange(current)} style={active ? { backgroundColor: accent, color: theme.autoContrast ? contrastText(accent) : "#FFFFFF" } : undefined} className={cn(theme.calendarDay, active ? "" : enabled ? theme.calendarDayEnabled : theme.calendarDayDisabled, contact && "relative underline decoration-[#25D366] decoration-2 underline-offset-4")}>{index + 1}</button>; })}</div>{loading ? <p className={`mt-3 text-center text-xs ${theme.muted}`}>Actualizando fechas...</p> : null}</div>;
}

type CalendarMonth = {
  available: Set<string>;
  whatsappOnly: Set<string>;
};

function NocturnoCalendar({ theme, restaurantSlug, branch, partySize, value, quickPage, onQuickPageChange, onChange, onDateStatusChange, selectionStyle }: {
  theme: BookingTheme;
  restaurantSlug: string;
  branch: string;
  partySize: number;
  value: string;
  quickPage: number;
  onQuickPageChange: (page: number) => void;
  onChange: (value: string) => void;
  onDateStatusChange: (status: CalendarDateStatus) => void;
  selectionStyle: CSSProperties;
}) {
  const [today] = useState(argentinaToday);
  const quickDates = Array.from({ length: QUICK_DATE_COUNT }, (_, index) => {
    const day = new Date(`${today}T12:00:00Z`);
    day.setUTCDate(day.getUTCDate() + quickPage * QUICK_DATE_COUNT + index);
    return day.toISOString().slice(0, 10);
  });
  const [fullCalendar, setFullCalendar] = useState(Boolean(value && !quickDates.includes(value)));
  const [month, setMonth] = useState((value || today).slice(0, 7));
  const [months, setMonths] = useState<Record<string, CalendarMonth | "error">>({});
  const firstQuickDate = quickDates[0];
  const lastQuickDate = quickDates[QUICK_DATE_COUNT - 1];
  const firstMonth = fullCalendar ? month : firstQuickDate.slice(0, 7);
  const lastMonth = fullCalendar ? month : lastQuickDate.slice(0, 7);
  const visibleMonths = firstMonth === lastMonth ? [firstMonth] : [firstMonth, lastMonth];
  const loading = Boolean(branch) && visibleMonths.some((key) => !months[key]);
  const failed = visibleMonths.some((key) => months[key] === "error");

  useEffect(() => {
    if (!branch) return;
    const missing = [...new Set([firstMonth, lastMonth])].filter((key) => !months[key]);
    if (!missing.length) return;
    const controller = new AbortController();
    void Promise.all(missing.map(async (key): Promise<[string, CalendarMonth | "error"]> => {
      const query = new URLSearchParams({ branch, month: key, partySize: String(partySize) });
      try {
        const response = await fetch(`${API_URL}/public/reservations/${restaurantSlug}/calendar?${query}`, { signal: controller.signal });
        if (!response.ok) return [key, "error"];
        const { availableDates, contactDates = [], whatsappOnlyDates = [] } = await response.json() as {
          availableDates: string[];
          contactDates?: string[];
          whatsappOnlyDates?: string[];
        };
        return [key, {
          available: new Set([...availableDates, ...contactDates, ...whatsappOnlyDates]),
          whatsappOnly: new Set(whatsappOnlyDates),
        }];
      } catch {
        return [key, "error"];
      }
    })).then((results) => {
      if (!controller.signal.aborted) setMonths((current) => ({ ...current, ...Object.fromEntries(results) }));
    });
    return () => controller.abort();
  }, [branch, restaurantSlug, partySize, firstMonth, lastMonth, months]);

  const monthDate = new Date(`${month}-01T12:00:00Z`);
  const year = monthDate.getUTCFullYear();
  const monthIndex = monthDate.getUTCMonth();
  const firstWeekday = monthDate.getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const moveMonth = (direction: number) => setMonth(new Date(Date.UTC(year, monthIndex + direction, 1)).toISOString().slice(0, 7));
  const availability = (date: string) => {
    const result = months[date.slice(0, 7)];
    return result === "error" ? undefined : result;
  };
  const selectedMonth = availability(value);
  const dateStatus = loading || !selectedMonth?.available.has(value)
    ? "unavailable"
    : selectedMonth.whatsappOnly.has(value) ? "whatsapp-only" : "available";

  useLayoutEffect(() => {
    onDateStatusChange(dateStatus);
  }, [dateStatus, onDateStatusChange]);

  const dayButton = (date: string, quick: boolean) => {
    const result = availability(date);
    const enabled = result?.available.has(date) ?? false;
    const active = date === value;
    const whatsappOnly = result?.whatsappOnly.has(date) ?? false;
    const day = new Date(`${date}T12:00:00Z`);
    const label = day.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

    return <button
      type="button"
      key={date}
      disabled={!enabled}
      aria-pressed={active}
      aria-label={`${label}${whatsappOnly ? ", solo WhatsApp" : ""}`}
      title={whatsappOnly ? "Día especial con reservas solo por WhatsApp" : undefined}
      onClick={() => onChange(date)}
      style={active ? selectionStyle : undefined}
      className={cn(
        theme.calendarDay,
        active ? "ring-1 ring-inset ring-white/60" : enabled ? theme.calendarDayEnabled : theme.calendarDayDisabled,
        quick && "flex h-16 flex-col items-center justify-center leading-none",
        whatsappOnly && "underline decoration-current decoration-2 underline-offset-4"
      )}
    >
      {quick ? <span className="text-[10px] capitalize">{day.toLocaleDateString("es-AR", { weekday: "short", timeZone: "UTC" })}</span> : null}
      <span className={quick ? "mt-1 text-lg" : undefined}>{day.getUTCDate()}</span>
      {quick ? <span className="mt-0.5 text-[10px]">{day.toLocaleDateString("es-AR", { month: "short", timeZone: "UTC" })}</span> : null}
    </button>;
  };

  const toggleCalendar = () => {
    if (!fullCalendar) setMonth((value || firstQuickDate).slice(0, 7));
    setFullCalendar(!fullCalendar);
  };
  const quickNavClass = cn(theme.calendarNav, "w-8 sm:w-11");

  return <div className={cn("relative", theme.panel)}>
    <fieldset className="w-full min-w-0" disabled={loading} aria-busy={loading} aria-label="Calendario de reservas">
      <button type="button" onClick={toggleCalendar} aria-expanded={fullCalendar} className="mb-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-left text-sm font-semibold hover:bg-[#454044]">
        <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
        {fullCalendar ? "Ver fechas próximas" : "Ver calendario completo"}
      </button>

      {fullCalendar ? <>
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Mes anterior" onClick={() => moveMonth(-1)} className={theme.calendarNav}><ChevronLeft className="h-4 w-4" /></button>
          <b className={theme.calendarMonth}>{monthDate.toLocaleDateString("es-AR", { month: "long", year: "numeric", timeZone: "UTC" })}</b>
          <button type="button" aria-label="Mes siguiente" onClick={() => moveMonth(1)} className={theme.calendarNav}><ChevronRight className="h-4 w-4" /></button>
        </div>
        <div aria-hidden="true" className={theme.calendarWeekdays}>{"D L M M J V S".split(" ").map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>
        <div className="mt-3 grid grid-cols-7 gap-1">
          {Array.from({ length: firstWeekday }, (_, index) => <span key={`empty-${index}`} />)}
          {Array.from({ length: daysInMonth }, (_, index) => dayButton(`${month}-${String(index + 1).padStart(2, "0")}`, false))}
        </div>
      </> : <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1">
        <button
          type="button"
          aria-label="Fechas anteriores"
          disabled={quickPage === 0}
          onClick={() => onQuickPageChange(quickPage - 1)}
          className={cn(quickNavClass, quickPage === 0 && "invisible")}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="grid grid-cols-5 gap-1 sm:gap-2">{quickDates.map((date) => dayButton(date, true))}</div>
        <button type="button" aria-label="Fechas siguientes" onClick={() => onQuickPageChange(quickPage + 1)} className={quickNavClass}>
          <ChevronRight className="h-5 w-5" />
        </button>
        <p aria-live="polite" className="sr-only">Fechas del {formatArgentinaDate(firstQuickDate)} al {formatArgentinaDate(lastQuickDate)}</p>
      </div>}

      {value ? <p className={cn("mt-3 text-center text-xs", theme.muted)} aria-live="polite">Seleccionaste el {formatArgentinaDate(value)}</p> : null}
    </fieldset>
    <div role="status" className={loading ? "absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-2xl bg-black/75 px-3 text-center text-sm font-semibold text-white" : "sr-only"}>
      {loading ? <>
        <Loader2 className="h-10 w-10 motion-safe:animate-spin" strokeWidth={2.5} aria-hidden="true" />
        <span>Actualizando fechas…</span>
      </> : null}
    </div>
    {failed ? <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <p role="status">No pudimos consultar todas las fechas.</p>
      <button type="button" className="min-h-11 rounded-lg px-2 font-semibold underline" onClick={() => setMonths((current) => Object.fromEntries(Object.entries(current).filter(([key, result]) => result !== "error" || !visibleMonths.includes(key))))}>Reintentar</button>
    </div> : null}
    {!loading && !failed && (fullCalendar ? !availability(month)?.available.size : !quickDates.some((date) => availability(date)?.available.has(date))) ? <p role="status" className={cn("mt-3 text-center text-sm", theme.muted)}>
      {fullCalendar ? "No hay fechas disponibles este mes." : "No hay fechas disponibles en estas fechas."}
    </p> : null}
  </div>;
}

function PublicFrame({ children, theme, themeStyle, cover, logo, name }: { children: React.ReactNode; theme: BookingTheme; themeStyle?: CSSProperties; cover?: string | null; logo?: string | null; name?: string }) {
  const watermarkColor = theme.key === "bistro" ? "text-[#F4EFE6]/5" : "text-[#3A2E24]/5";
  const coverImage = cover ? `${theme.overlay}, url(${JSON.stringify(cover)})` : undefined;

  useLayoutEffect(() => {
    if (theme.key !== "nocturno" || !coverImage || !CSS.supports("-webkit-touch-callout", "none")) return;
    // iOS WebKit can paint the document canvas into space reserved for its bars.
    const root = document.documentElement;
    root.style.setProperty("--booking-ios-cover", coverImage);
    return () => {
      root.style.removeProperty("--booking-ios-cover");
    };
  }, [coverImage, theme.key]);

  return <main className={cn("booking-viewport", theme.page)} style={{ ...themeStyle, "--booking-cover": coverImage } as CSSProperties}>
    {theme.watermark && name ? <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden">{["-", "0", "+"].map((key) => <span key={key} className={cn("whitespace-nowrap font-display text-[16vw] font-semibold uppercase leading-none tracking-[.1em] sm:text-[120px]", watermarkColor)}>{name}</span>)}</div> : null}
    <div className={theme.card}>{logo ? <img src={logo} alt={name || "Restaurante"} className={theme.logo} /> : null}{children}</div>
  </main>;
}

function Heading({ theme, title, text, hideTextOnMobile }: { theme: BookingTheme; title: string; text: string; hideTextOnMobile?: boolean }) {
  return <div>
    <h2 tabIndex={theme.key === "nocturno" ? -1 : undefined} className={theme.headingTitle}>{title}</h2>
    <p className={cn(theme.headingText, hideTextOnMobile && "hidden sm:block")}>{text}</p>
  </div>;
}

function Field({ theme, label, children }: { theme: BookingTheme; label: string; children: React.ReactNode }) { return <label className={theme.fieldLabel}><span>{label}</span>{children}</label>; }

function Counter({ theme, value, min, max, onChange }: { theme: BookingTheme; value: number; min: number; max: number; onChange: (value: number) => void }) { return <div className={cn("flex items-center justify-between", theme.panel)}><span className={theme.counterLabel}>Personas</span><div className="flex items-center gap-5"><button type="button" disabled={value <= min} onClick={() => onChange(value - 1)} className={theme.control} aria-label="Restar persona"><Minus className="h-4 w-4" /></button><b className="w-6 text-center">{value}</b><button type="button" disabled={value >= max} onClick={() => onChange(value + 1)} className={theme.control} aria-label="Sumar persona"><Plus className="h-4 w-4" /></button></div></div>; }

function NocturnoCounter({ theme, value, min, max, onChange }: Parameters<typeof Counter>[0]) {
  return <div className="flex items-center justify-between rounded-full bg-white px-1 text-[color:var(--booking-surface)]">
    <button type="button" disabled={value <= min} onClick={() => onChange(value - 1)} className={theme.control} aria-label="Restar persona"><Minus className="h-4 w-4" /></button>
    <b className="w-8 text-center" aria-live="polite" aria-label={`${value} ${value === 1 ? "persona" : "personas"}`}>{value}</b>
    <button type="button" disabled={value >= max} onClick={() => onChange(value + 1)} className={theme.control} aria-label="Sumar persona"><Plus className="h-4 w-4" /></button>
  </div>;
}

function Loading({ accent }: { accent: string }) { return <div className="flex justify-center py-14" style={{ color: accent }}><Loader2 className="h-7 w-7 animate-spin" /></div>; }

function Notice({ theme, title, text }: { theme: BookingTheme; title: string; text: string }) { return <div className={theme.notice}><b className={theme.noticeTitle}>{title}</b><p className={theme.noticeText}>{text}</p></div>; }
