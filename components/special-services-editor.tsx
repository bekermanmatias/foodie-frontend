"use client";

import { Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { dateOnly, formatArgentinaDate } from "../lib/argentina-date";
import type { SpecialService } from "../lib/types";

export type SpecialServiceDraft = Pick<SpecialService, "label" | "startTime" | "endTime" | "lastArrivalTime"> & Partial<Pick<SpecialService, "id">>;
type Props = {
  branches: { id: string; name: string }[];
  branchId: string;
  serviceDate: string;
  rows: SpecialServiceDraft[];
  allRows: SpecialService[];
  dirty: boolean;
  saving: boolean;
  status: "loading" | "ready" | "error";
  onBranchChange: (branchId: string) => void;
  onDateChange: (serviceDate: string) => void;
  onRowsChange: (rows: SpecialServiceDraft[]) => void;
};

function ServiceField({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 space-y-1">
    <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-500">{label}</span>
    {children}
  </label>;
}

export function SpecialServicesEditor({ branches, branchId, serviceDate, rows, allRows, dirty, saving, status, onBranchChange, onDateChange, onRowsChange }: Props) {
  const update = (index: number, patch: Partial<SpecialServiceDraft>) => onRowsChange(rows.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row));
  const add = () => onRowsChange([...rows, {
    label: `Servicio ${rows.length + 1}`,
    startTime: rows.length ? "15:30" : "12:00",
    endTime: rows.length ? "18:00" : "14:30"
  }]);
  const groups = allRows.reduce<Record<string, SpecialService[]>>((result, row) => {
    const date = dateOnly(row.serviceDate);
    (result[date] ||= []).push(row);
    return result;
  }, {});
  const dates = Object.keys(groups).sort();

  return <section className="rounded-[26px] border border-brand-orange/40 bg-[#FFF9F5] p-5 shadow-[0_10px_30px_rgba(181,82,33,0.05)]">
    <div className="max-w-3xl">
      <h2 className="font-extrabold text-brand-ink">Servicios especiales por fecha</h2>
      <p className="mt-1 text-sm leading-6 text-neutral-600">Configurá la llegada y el cierre de cada servicio. Las mesas quedan reservadas desde la llegada hasta el cierre.</p>
    </div>

    <fieldset disabled={saving} className="min-w-0">
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <ServiceField label="Sede">
          <select value={branchId} onChange={(event) => onBranchChange(event.target.value)} className="foodie-input">
            {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
          </select>
        </ServiceField>
        <ServiceField label="Fecha">
          <input type="date" value={serviceDate} onChange={(event) => onDateChange(event.target.value)} className="foodie-input" />
        </ServiceField>
      </div>

      {serviceDate && status === "ready" ? <div className="mt-5 space-y-4">
        {!rows.length ? <p className="rounded-2xl border border-dashed border-[#E8CDBB] bg-white/70 px-4 py-5 text-sm text-neutral-600">Todavía no configuraste servicios para esta fecha.</p> : null}
        {rows.map((row, index) => <div key={row.id || index} className="rounded-2xl border border-[#ECDDD2] bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-bold text-brand-ink">Servicio {index + 1}</p>
            <button type="button" onClick={() => onRowsChange(rows.filter((_, rowIndex) => rowIndex !== index))} className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700">
              <Trash2 className="h-3.5 w-3.5" />Quitar
            </button>
          </div>
          <label className="mb-3 flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-brand-ink">
            <input
              type="checkbox"
              checked={row.lastArrivalTime != null}
              onChange={(event) => update(index, { lastArrivalTime: event.target.checked ? "" : null })}
              className="h-4 w-4 shrink-0 accent-brand-orange"
            />
            Permitir llegadas en una franja
          </label>
          <div className={`grid gap-3 ${row.lastArrivalTime != null ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
            <ServiceField label="Nombre"><input value={row.label} onChange={(event) => update(index, { label: event.target.value })} className="foodie-input py-2.5" /></ServiceField>
            <ServiceField label={row.lastArrivalTime != null ? "Primera llegada" : "Llegada"}>
              <input type="time" value={row.startTime} onChange={(event) => update(index, { startTime: event.target.value })} className="foodie-input py-2.5" />
            </ServiceField>
            {row.lastArrivalTime != null ? (
              <ServiceField label="Última llegada">
                <input type="time" value={row.lastArrivalTime} onChange={(event) => update(index, { lastArrivalTime: event.target.value })} className="foodie-input py-2.5" />
                {row.lastArrivalTime && row.endTime < row.startTime && row.lastArrivalTime < row.startTime
                  ? <span className="block text-xs font-normal text-neutral-500">Del día siguiente</span>
                  : null}
                <span className="block text-xs font-normal text-neutral-500">Llegadas cada 15 minutos</span>
              </ServiceField>
            ) : null}
            <ServiceField label="Cierre">
              <input type="time" value={row.endTime} onChange={(event) => update(index, { endTime: event.target.value })} className="foodie-input py-2.5" />
              {row.endTime < row.startTime ? <span className="block text-xs font-normal text-neutral-500">Del día siguiente</span> : null}
            </ServiceField>
          </div>
        </div>)}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={add} className="inline-flex items-center gap-2 rounded-full border border-brand-orange px-4 py-2.5 text-sm font-bold text-brand-orange disabled:opacity-60">
            <Plus className="h-4 w-4" />Agregar servicio
          </button>
          {dirty ? <span className="text-xs font-semibold text-brand-orange">Cambios pendientes: se guardan con “Guardar cambios”.</span> : null}
        </div>
      </div> : null}

      <div className="mt-5 border-t border-[#ECDDD2] pt-5">
        <h3 className="text-sm font-bold text-brand-ink">Fechas especiales guardadas</h3>
        {status === "loading" ? <p role="status" className="mt-2 text-sm text-neutral-600">Cargando fechas especiales…</p> : null}
        {status === "error" ? <p role="alert" className="mt-2 text-sm text-red-700">No se pudieron cargar las fechas especiales de esta sede.</p> : null}
        {status === "ready" && !dates.length ? <p className="mt-2 text-sm text-neutral-600">Todavía no hay fechas especiales guardadas en esta sede.</p> : null}
        {dates.length ? <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {dates.map((date) => {
            const selected = serviceDate === date;
            const label = formatArgentinaDate(date);
            return <li key={date} aria-current={selected ? "date" : undefined} className={`rounded-2xl border bg-white p-4 ${selected ? "border-brand-orange/50" : "border-[#ECDDD2]"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <time dateTime={date} className="font-bold text-brand-ink">{label}</time>
                {selected ? <span className="text-xs font-semibold text-neutral-600">En edición</span> : (
                  <button type="button" aria-label={`Modificar horario del ${label}`} onClick={() => onDateChange(date)} className="rounded-full border border-brand-orange px-3 py-1 text-xs font-bold text-brand-orange disabled:opacity-60">Modificar horario</button>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {groups[date].map((row) => <span key={row.id} className="rounded-full bg-[#FFF1E8] px-3 py-1 text-sm">
                  {row.label} · {row.lastArrivalTime ? `Llegadas ${row.startTime}–${row.lastArrivalTime} · Cierre ${row.endTime}` : `${row.startTime}–${row.endTime}`}
                </span>)}
              </div>
            </li>;
          })}
        </ul> : null}
      </div>
    </fieldset>
  </section>;
}
