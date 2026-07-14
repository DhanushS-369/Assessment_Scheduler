import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Settings, Play, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [dates, setDates] = useState({ year: 2, assessment_type: 1, start_date: '', end_date: '', academic_year: '2024-25', semester: 3 });
  const [draft, setDraft] = useState([]);
  const [loading, setLoading] = useState(false);

  const saveDates = async () => {
    if (!dates.start_date || !dates.end_date) {
      toast.error('Please provide both start and end dates.');
      return;
    }
    toast.promise(
      axios.post('http://localhost:5000/api/admin/dates', dates),
      {
        loading: 'Saving configuration...',
        success: 'Configuration saved successfully!',
        error: 'Error saving dates.',
      }
    );
  };

  const generate = async () => {
    setLoading(true);
    const toastId = toast.loading('Running scheduling engine...');
    try {
      const res = await axios.post('http://localhost:5000/api/admin/generate', {
        year: dates.year,
        assessment_type: dates.assessment_type,
      });
      setDraft(res.data.data);
      toast.success('Schedule generated successfully!', { id: toastId });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Generation failed.', { id: toastId });
    }
    setLoading(false);
  };

  const publish = async () => {
    toast.promise(
      axios.post('http://localhost:5000/api/admin/publish', {
        year: dates.year,
        assessment_type: dates.assessment_type,
      }).then(() => setDraft([])),
      {
        loading: 'Publishing schedule...',
        success: 'Timetable published successfully!',
        error: 'Publish failed.',
      }
    );
  };

  return (
    <div className="space-y-8 animate-in">
      <div className="section-header">
        <h1 className="section-title">Scheduler Engine</h1>
        <p className="section-desc">Configure parameters and trigger the automated scheduling algorithm.</p>
      </div>

      {/* Config Card */}
      <div className="card">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Configuration Parameters</h2>
        </div>
        <div className="px-6 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <label className="label-text">Target Year</label>
              <select className="input-field" value={dates.year} onChange={e => setDates({ ...dates, year: Number(e.target.value) })}>
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
              </select>
            </div>
            <div>
              <label className="label-text">Assessment No.</label>
              <select className="input-field" value={dates.assessment_type} onChange={e => setDates({ ...dates, assessment_type: Number(e.target.value) })}>
                <option value={1}>Assessment 1</option>
                <option value={2}>Assessment 2</option>
              </select>
            </div>
            <div>
              <label className="label-text">Start Date</label>
              <input type="date" className="input-field" value={dates.start_date} onChange={e => setDates({ ...dates, start_date: e.target.value })} />
            </div>
            <div>
              <label className="label-text">End Date</label>
              <input type="date" className="input-field" value={dates.end_date} onChange={e => setDates({ ...dates, end_date: e.target.value })} />
            </div>
          </div>
          <div className="mt-6 pt-5 border-t border-gray-100 flex items-center gap-3">
            <button onClick={saveDates} className="btn-secondary">Save Configuration</button>
            <button onClick={generate} disabled={loading} className="btn-primary min-w-[170px]">
              {loading
                ? <><Loader2 className="animate-spin h-4 w-4" /> Processing…</>
                : <><Play size={15} fill="currentColor" /> Generate Schedule</>}
            </button>
          </div>
        </div>
      </div>

      {/* Draft Review */}
      {draft.length > 0 && (
        <div className="card animate-in">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-green-50/50">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="text-green-600 h-5 w-5" />
              <h2 className="text-sm font-semibold text-gray-900">Draft Review — {draft.length} entries</h2>
            </div>
            <button onClick={publish} className="btn-primary !bg-green-600 hover:!bg-green-700">
              Approve &amp; Publish
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead><tr className="tbl-head">
                <th>Date</th>
                <th>Course</th>
                <th>Batch</th>
                <th>Faculty Invigilator</th>
                <th>PG Scholars</th>
              </tr></thead>
              <tbody className="tbl-body">
                {draft.map((exam, i) => (
                  <tr key={i}>
                    <td className="font-medium text-gray-900 whitespace-nowrap">
                      {new Date(exam.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td>{exam.course?.name}</td>
                    <td>
                      <span className="badge badge-blue">Batch {exam.batch}</span>
                    </td>
                    <td>
                      {exam.invigilator_faculty?.name
                        ? exam.invigilator_faculty.name
                        : <span className="badge badge-amber">Clash Diverted</span>}
                    </td>
                    <td className="text-gray-500">
                      {exam.invigilator_pg_scholars?.length > 0
                        ? exam.invigilator_pg_scholars.map(p => p.name).join(', ')
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
