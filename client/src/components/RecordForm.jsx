import { useForm } from 'react-hook-form';
import { useEffect } from 'react';

const inputCls = 'rounded-lg border border-cloud/10 bg-ink px-3 py-2.5 text-sm outline-none focus:border-sky disabled:opacity-50';

export default function RecordForm({ initialValues, onSubmit, onCancel, submitting, mode = 'create' }) {
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: { locationQuery: '', startDate: '', endDate: '', notes: '', createdBy: '' },
  });

  useEffect(() => {
    reset(
      initialValues
        ? {
            locationQuery: initialValues.locationQuery || '',
            startDate: initialValues.startDate || '',
            endDate: initialValues.endDate || '',
            notes: initialValues.notes || '',
            createdBy: initialValues.createdBy || '',
          }
        : { locationQuery: '', startDate: '', endDate: '', notes: '', createdBy: '' }
    );
  }, [initialValues, reset]);

  const start = watch('startDate');

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4 rounded-lg2 border border-cloud/10 bg-ink-soft p-6"
    >
      <h3 className="text-lg font-display">{mode === 'create' ? 'Log a new trip' : 'Edit trip record'}</h3>

      <label className="flex flex-col gap-1.5 text-xs text-mist">
        Location
        <input
          {...register('locationQuery', { required: mode === 'create' ? 'Location is required.' : false })}
          placeholder="e.g. Lisbon, Portugal"
          disabled={mode === 'edit'}
          className={inputCls}
        />
        {mode === 'edit' && <span className="text-[11px]">Location can't be changed — delete and re-create to change it.</span>}
      </label>

      <div className="grid grid-cols-2 gap-3.5">
        <label className="flex flex-col gap-1.5 text-xs text-mist">
          Start date
          <input type="date" {...register('startDate', { required: 'Start date is required.' })} className={inputCls} />
        </label>
        <label className="flex flex-col gap-1.5 text-xs text-mist">
          End date
          <input
            type="date"
            {...register('endDate', {
              required: 'End date is required.',
              validate: (v) => !start || v >= start || 'End date must be on or after start date.',
            })}
            className={inputCls}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-xs text-mist">
        Your name (optional)
        <input {...register('createdBy')} placeholder="anonymous" className={inputCls} />
      </label>

      <label className="flex flex-col gap-1.5 text-xs text-mist">
        Notes (optional)
        <textarea {...register('notes')} rows={2} maxLength={500} placeholder="Packing reminders, trip purpose, etc." className={`${inputCls} resize-y`} />
      </label>

      {Object.values(errors).length > 0 && (
        <ul className="rounded-lg border border-coral bg-coral/10 px-3.5 py-2.5 text-xs text-coral-soft" role="alert">
          {Object.values(errors).map((e, i) => (
            <li key={i}>{e.message}</li>
          ))}
        </ul>
      )}

      <div className="mt-1 flex gap-2.5">
        <button type="submit" disabled={submitting} className="rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-ink hover:bg-coral-soft disabled:opacity-60">
          {submitting ? 'Saving…' : mode === 'create' ? 'Save trip' : 'Save changes'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-lg border border-cloud/10 px-5 py-2.5 text-sm text-mist hover:text-cloud">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
