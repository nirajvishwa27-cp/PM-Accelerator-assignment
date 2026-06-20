import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import RecordForm from '../components/RecordForm';
import RecordCard from '../components/RecordCard';
import { useRecords, useRecordMutations, exportUrl } from '../api/records';

const BULK_FORMATS = ['json', 'csv', 'xml', 'markdown', 'pdf'];

export default function TripLogPage() {
  const [page, setPage] = useState(1);
  const [filterInput, setFilterInput] = useState('');
  const [location, setLocation] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const { data, isLoading } = useRecords({ page, limit: 9, location: location || undefined });
  const { create, update, remove } = useRecordMutations();

  function submitFilter(e) {
    e.preventDefault();
    setPage(1);
    setLocation(filterInput);
  }

  function handleCreate(values) {
    create.mutate(values, {
      onSuccess: () => { toast.success('Trip saved.'); setShowForm(false); setPage(1); },
      onError: (e) => toast.error(e.message),
    });
  }

  function handleUpdate(values) {
    update.mutate({ id: editing._id, ...values }, {
      onSuccess: () => { toast.success('Trip updated.'); setEditing(null); },
      onError: (e) => toast.error(e.message),
    });
  }

  function handleDelete(id) {
    remove.mutate(id, {
      onSuccess: () => { toast.success('Trip deleted.'); setConfirmId(null); },
      onError: (e) => toast.error(e.message),
    });
  }

  const records = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 pb-20 pt-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Trip Log</h1>
          <p className="mt-2 max-w-lg text-sm text-mist">
            Save a location and date range to track expected weather for upcoming trips. Full CRUD — create, browse, edit, and delete any record.
          </p>
        </div>
        <button
          onClick={() => { setShowForm((s) => !s); setEditing(null); }}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-sky px-5 py-3 text-sm font-semibold text-ink hover:bg-sky-deep hover:text-cloud"
        >
          <Plus size={16} /> {showForm ? 'Close' : 'New trip'}
        </button>
      </div>

      {showForm && <RecordForm mode="create" onSubmit={handleCreate} onCancel={() => setShowForm(false)} submitting={create.isPending} />}
      {editing && (
        <RecordForm mode="edit" initialValues={editing} onSubmit={handleUpdate} onCancel={() => setEditing(null)} submitting={update.isPending} />
      )}

      <form onSubmit={submitFilter} className="flex flex-wrap items-center gap-3">
        <input
          value={filterInput}
          onChange={(e) => setFilterInput(e.target.value)}
          placeholder="Filter by location…"
          className="min-w-[200px] flex-1 rounded-lg border border-cloud/10 bg-ink-soft px-3.5 py-2.5 text-sm outline-none focus:border-sky"
        />
        <button type="submit" className="rounded-lg border border-cloud/10 bg-ink-soft px-4 py-2.5 text-sm hover:border-sky">
          Filter
        </button>
        {pagination && (
          <div className="ml-auto flex items-center gap-2 text-xs text-mist">
            <span>Export all:</span>
            {BULK_FORMATS.map((fmt) => (
              <a key={fmt} href={exportUrl(fmt, { location: location || undefined })} download className="rounded-md border border-cloud/10 px-2 py-1 font-mono text-sky hover:border-sky hover:bg-sky/10">
                {fmt.toUpperCase()}
              </a>
            ))}
          </div>
        )}
      </form>

      {isLoading && <p className="py-10 text-center text-sm text-mist">Loading saved trips…</p>}
      {!isLoading && records.length === 0 && (
        <p className="py-10 text-center text-sm text-mist">No saved trips yet. Use "New trip" above to log your first one.</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {records.map((record) => (
          <div key={record._id} className="relative">
            <RecordCard record={record} onEdit={(r) => { setEditing(r); setShowForm(false); }} onDelete={setConfirmId} />
            {confirmId === record._id && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3.5 rounded-md2 bg-ink/95 p-5 text-center text-sm backdrop-blur-sm">
                <span>Delete this record permanently?</span>
                <div className="flex gap-2.5">
                  <button onClick={() => handleDelete(record._id)} className="rounded-lg bg-coral px-4 py-2 text-xs font-semibold text-ink">
                    Yes, delete
                  </button>
                  <button onClick={() => setConfirmId(null)} className="rounded-lg border border-cloud/10 bg-ink-soft px-4 py-2 text-xs">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-4 text-xs text-mist">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-cloud/10 bg-ink-soft px-3.5 py-2 disabled:opacity-40">
            ← Prev
          </button>
          <span>Page {pagination.page} of {pagination.pages}</span>
          <button disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-cloud/10 bg-ink-soft px-3.5 py-2 disabled:opacity-40">
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
