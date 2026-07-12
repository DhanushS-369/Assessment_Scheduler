import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Settings, Play } from 'lucide-react';

export default function AdminDashboard() {
  const { logout } = useContext(AuthContext);
  const [dates, setDates] = useState({ year: 2, assessment_type: 1, start_date: '', end_date: '', academic_year: '2024-25', semester: 3 });
  const [draft, setDraft] = useState([]);
  const [loading, setLoading] = useState(false);

  const saveDates = async () => {
    try {
      await axios.post('http://localhost:5000/api/admin/dates', dates);
      alert('Dates saved successfully!');
    } catch (e) { alert('Error saving dates'); }
  };

  const generate = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/admin/generate', { year: dates.year, assessment_type: dates.assessment_type });
      setDraft(res.data.data);
    } catch (e) { 
      alert('Generation failed: ' + e.message); 
    }
    setLoading(false);
  };

  const publish = async () => {
    try {
      await axios.post('http://localhost:5000/api/admin/publish', { year: dates.year, assessment_type: dates.assessment_type });
      alert('Published successfully!');
      setDraft([]);
    } catch (e) { alert('Publish failed'); }
  };

  return (
    <div>
      <div className="sm:flex sm:items-center sm:justify-between mb-8 border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold leading-6 text-gray-900 flex items-center gap-2">
            <Settings size={20} className="text-gray-400" /> System Administration
          </h1>
          <p className="mt-2 text-sm text-gray-600">Configure parameters and execute the scheduling engine.</p>
        </div>
        <div className="mt-4 flex sm:ml-4 sm:mt-0">
          <button onClick={logout} className="btn-secondary text-red-600 hover:text-red-700">Logout</button>
        </div>
      </div>

      <div className="card p-6 mb-8">
        <h2 className="text-base font-semibold leading-7 text-gray-900 mb-4 border-b border-gray-200 pb-2">Scheduling Parameters</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="label-text">Target Year</label>
            <select className="input-field" value={dates.year} onChange={e => setDates({...dates, year: Number(e.target.value)})}>
              <option value={1}>1st Year</option>
              <option value={2}>2nd Year</option>
              <option value={3}>3rd Year</option>
              <option value={4}>4th Year</option>
            </select>
          </div>
          <div>
            <label className="label-text">Assessment No.</label>
            <select className="input-field" value={dates.assessment_type} onChange={e => setDates({...dates, assessment_type: Number(e.target.value)})}>
              <option value={1}>Assessment 1</option>
              <option value={2}>Assessment 2</option>
            </select>
          </div>
          <div>
            <label className="label-text">Start Date</label>
            <input type="date" className="input-field" value={dates.start_date} onChange={e => setDates({...dates, start_date: e.target.value})} />
          </div>
          <div>
            <label className="label-text">End Date</label>
            <input type="date" className="input-field" value={dates.end_date} onChange={e => setDates({...dates, end_date: e.target.value})} />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 border-t border-gray-100 pt-5">
          <button onClick={saveDates} className="btn-secondary">Save Config</button>
          <button onClick={generate} disabled={loading} className="btn-primary gap-2">
            {loading ? 'Processing...' : <><Play size={16} fill="currentColor" /> Generate Engine</>}
          </button>
        </div>
      </div>

      {draft.length > 0 && (
        <div className="card">
          <div className="px-6 py-5 border-b border-gray-200 sm:flex sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold leading-6 text-gray-900">Generated Draft Review</h2>
            <button onClick={publish} className="mt-3 sm:mt-0 btn-primary bg-green-600 hover:bg-green-500 focus-visible:outline-green-600">
              Approve & Publish
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Batch</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Faculty</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PG Scholars</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {draft.map((exam, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{new Date(exam.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{exam.course?.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">
                        {exam.batch}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {exam.invigilator_faculty?.name || <span className="text-amber-600 font-medium text-xs border border-amber-200 bg-amber-50 px-2 py-0.5 rounded">Clash Diverted</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {exam.invigilator_pg_scholars?.length > 0 ? exam.invigilator_pg_scholars.map(p => p.name).join(', ') : '-'}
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
