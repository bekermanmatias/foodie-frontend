"use client";

import { CalendarDays, Check, Clock3, Copy, MapPin, UsersRound } from "lucide-react";
import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { ARGENTINA_TIMEZONE, formatArgentinaDate } from "../lib/argentina-date";
import { cn } from "../lib/cn";

export type BookingConfirmation = {
  status?: string;
  code: string;
  branch: string;
  date: string;
  time: string;
  partySize: number;
  deposit?: {
    requiredAmount: string;
    dueAt?: string;
    instructions?: { bankAlias?: string; bankCbu?: string; bankHolder?: string };
  } | null;
};

const detailLabel = "flex items-center gap-2 text-xs font-semibold text-[#C9C6CA]";
const detailValue = "mt-1 text-base font-bold tabular-nums text-white";

export function NocturnoBookingConfirmation({ confirmation, whatsappUrl }: {
  confirmation: BookingConfirmation;
  whatsappUrl: string | null;
}) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const pending = confirmation.status === "pending";
  const { branch, date, time, partySize, code, deposit } = confirmation;
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  };

  return <section className="space-y-5" aria-labelledby="booking-confirmation-title">
    <header className="flex items-center gap-4">
      <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl sm:h-14 sm:w-14", pending ? "bg-[#483B2A] text-[#F5D4A0]" : "bg-[#432820] text-[#FF9B76]")}>
        {pending ? <Clock3 className="h-6 w-6" /> : <Check className="h-6 w-6" strokeWidth={2.5} />}
      </span>
      <h2 id="booking-confirmation-title" tabIndex={-1} className="rounded-sm text-2xl font-extrabold leading-tight sm:text-[28px]">
        {pending ? "Reserva pendiente de seña" : "Reserva confirmada"}
      </h2>
    </header>

    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#28272A]">
      <dl className="grid grid-cols-2 gap-x-3 gap-y-4 p-4 sm:grid-cols-3 sm:gap-x-5 sm:p-6">
        <div className="col-span-full border-b border-white/10 pb-4">
          <dt className={detailLabel}><MapPin className="h-4 w-4" />Sede</dt>
          <dd className="mt-1 break-words text-lg font-bold">{branch}</dd>
        </div>
        <div>
          <dt className={detailLabel}><CalendarDays className="h-4 w-4" />Fecha</dt>
          <dd className={detailValue}><time dateTime={date}>{formatArgentinaDate(date)}</time></dd>
        </div>
        <div>
          <dt className={detailLabel}><Clock3 className="h-4 w-4" />Hora</dt>
          <dd className={detailValue}><time dateTime={time}>{time}</time></dd>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <dt className={detailLabel}><UsersRound className="h-4 w-4" />Comensales</dt>
          <dd className={detailValue}>{partySize}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-white/10 bg-[#201F22] px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className={detailLabel}>Código de reserva</p>
          <code className="mt-0.5 block select-all break-all font-mono text-2xl font-bold tracking-[.12em] text-white">{code}</code>
        </div>
        <button type="button" onClick={() => void copyCode()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 px-3 text-sm font-semibold text-white hover:bg-white/10 sm:px-4">
          {copyStatus === "copied" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copyStatus === "copied" ? "Copiado" : "Copiar código"}
        </button>
        <p role="status" className={copyStatus === "failed" ? "w-full text-sm text-[#F5D4A0]" : "sr-only"}>
          {copyStatus === "copied" ? "Código de reserva copiado." : copyStatus === "failed" ? "Seleccioná el código para copiarlo manualmente." : null}
        </p>
      </div>
    </div>

    {deposit ? <section className="space-y-3 rounded-2xl border border-[#64523A] bg-[#302922] p-4 sm:p-5" aria-label="Datos de la seña">
      <h3 className="text-base font-bold text-[#F5D4A0]">Seña requerida</h3>
      <p className="text-2xl font-bold tabular-nums">$ {Number(deposit.requiredAmount).toLocaleString("es-AR")}</p>
      <dl className="grid gap-2 text-sm">
        <div><dt className="font-semibold text-[#E5D7C2]">Alias</dt><dd className="break-all">{deposit.instructions?.bankAlias || "Consultá al equipo"}</dd></div>
        {deposit.instructions?.bankCbu ? <div><dt className="font-semibold text-[#E5D7C2]">CBU</dt><dd className="break-all font-mono">{deposit.instructions.bankCbu}</dd></div> : null}
        {deposit.instructions?.bankHolder ? <div><dt className="font-semibold text-[#E5D7C2]">Titular</dt><dd>{deposit.instructions.bankHolder}</dd></div> : null}
        {deposit.dueAt ? <div><dt className="font-semibold text-[#E5D7C2]">Plazo</dt><dd><time dateTime={deposit.dueAt}>{new Date(deposit.dueAt).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short", hourCycle: "h23", timeZone: ARGENTINA_TIMEZONE })}</time></dd></div> : null}
      </dl>
      <p className="text-sm leading-relaxed text-[#E5D7C2]">Enviá el comprobante por WhatsApp con el código de reserva. El equipo revisará el pago antes de confirmar la reserva.</p>
    </section> : pending ? <p className="text-sm leading-relaxed text-[#D0C9CC]">El equipo revisará la seña y confirmará la reserva.</p> : null}

    {whatsappUrl ? <div className="flex justify-center">
      <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#40634C] px-4 text-center text-sm font-bold text-[#A1EAB9] hover:bg-[#273B2F]">
        <FaWhatsapp className="h-4 w-4 shrink-0" aria-hidden="true" />
        Contactar por WhatsApp
      </a>
    </div> : null}
  </section>;
}
