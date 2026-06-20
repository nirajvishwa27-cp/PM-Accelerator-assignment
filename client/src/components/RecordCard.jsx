import { Pencil, Trash2 } from 'lucide-react';
import { symbolFor, formatTemp, formatDay } from '../lib/weatherDisplay';
import { exportUrl } from '../api/records';

const FORMATS = [['json', 'JSON'], ['csv', 'CSV'], ['xml', 'XML'], ['markdown', 'MD'], ['pdf', 'PDF']];

export default function RecordCard({ record, onEdit, onDelete }) {
  const place = [record.resolvedLocation?.name, record.resolvedLocation?.country].filter(Boolean).join(', ');

  return (
    <article className="flex flex-col gap-3.5 rounded-md2 border border-cloud/10 bg-ink-soft p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">{place}</h3>
          <p className="mt-0.5 font-mono text-xs text-mist">{record.startDate} → {record.endDate}</p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button onClick={() => onEdit(record)} aria-label="Edit record" className="grid h-8 w-8 place-items-center rounded-lg border border-cloud/10 bg-ink text-mist hover:border-sky hover:text-cloud">
            <Pencil size={14} />
          </button>
          <button onClick={() => onDelete(record._id)} aria-label="Delete record" className="grid h-8 w-8 place-items-center rounded-lg border border-cloud/10 bg-ink text-mist hover:border-coral hover:text-coral">
            <Trash2 size={14} />
          </button>
        </div>
      </header>

      {record.notes && <p className="text-sm italic text-mist">"{record.notes}"</p>}

      {record.dailyData?.length > 0 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {record.dailyData.slice(0, 6).map((d) => (
            <div
              key={d.date}
              title={d.estimated ? 'Estimated — outside live forecast range' : 'Live forecast data'}
              className="relative flex min-w-[76px] flex-col items-center gap-1 rounded-lg bg-ink px-3 py-2.5"
            >
              <span className="text-[11px] text-mist">{formatDay(d.date)}</span>
              <span className="text-xl">{symbolFor(d.condition)}</span>
              <span className="font-mono text-xs">{formatTemp(d.tempMin)} / {formatTemp(d.tempMax)}</span>
              {d.estimated && <span className="absolute right-1 top-0.5 text-[9px] uppercase text-gold">est.</span>}
            </div>
          ))}
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-cloud/10 pt-2.5">
        <span className="text-[11px] text-mist">
          by {record.createdBy || 'anonymous'} · {new Date(record.createdAt).toLocaleDateString()}
        </span>
        <div className="flex gap-1.5">
          {FORMATS.map(([key, label]) => (
            <a key={key} href={exportUrl(key, { id: record._id })} download className="rounded-md border border-cloud/10 px-2 py-1 font-mono text-[11px] text-sky hover:border-sky hover:bg-sky/10">
              {label}
            </a>
          ))}
        </div>
      </footer>
    </article>
  );
}
