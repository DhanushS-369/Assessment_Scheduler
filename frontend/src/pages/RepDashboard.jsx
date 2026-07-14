import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function RepDashboard() {
  const [courses, setCourses] = useState([]);
  const [groupedBatches, setGroupedBatches] = useState({});

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/rep/courses');
        const unique = [];
        res.data.data.forEach(c => {
          if (!unique.find(u => u.course._id === c.course._id)) unique.push(c);
        });
        setCourses(unique);
      } catch {
        toast.error('Failed to load assigned courses.');
      }
    };
    fetchCourses();
  }, []);

  const handleGroupChange = (courseId, val) => {
    setGroupedBatches(prev => ({ ...prev, [courseId]: val }));
  };

  const submitPreference = (courseId) => {
    const input = groupedBatches[courseId] || '';
    const batches = input.split(',').map(b => b.trim().toUpperCase()).filter(Boolean);
    if (batches.length === 0) { toast.error('Please enter batch codes (e.g. N,P)'); return; }

    toast.promise(
      axios.post('http://localhost:5000/api/rep/preferences', {
        courseId, grouped_batches: batches, academic_year: '2024-25', semester: 3,
      }),
      {
        loading: 'Saving preferences…',
        success: 'Preferences saved!',
        error: 'Failed to save preferences.',
      }
    );
  };

  return (
    <div className="max-w-4xl animate-in">
      <div className="section-header">
        <h1 className="section-title">Course Preferences</h1>
        <p className="section-desc">Group batches that should sit the same exam on the same day.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Assigned Courses</h2>
          <p className="text-xs text-gray-500 mt-1">Enter comma-separated batch codes, e.g. <code className="bg-gray-100 px-1 rounded">N,P</code></p>
        </div>

        <ul role="list" className="divide-y divide-gray-100">
          {courses.map((c, i) => (
            <li key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
              <div>
                <p className="text-sm font-semibold text-gray-900">{c.course.name}</p>
                <span className="badge badge-gray mt-1">{c.course.code}</span>
              </div>
              <div className="flex items-center gap-2 sm:flex-none w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Users size={14} className="absolute left-3 top-2.5 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="e.g. N,P"
                    className="input-field pl-9 w-full sm:w-44 uppercase"
                    value={groupedBatches[c.course._id] || ''}
                    onChange={e => handleGroupChange(c.course._id, e.target.value)}
                  />
                </div>
                <button onClick={() => submitPreference(c.course._id)} className="btn-primary gap-1.5">
                  <Save size={14} /> Save
                </button>
              </div>
            </li>
          ))}
          {courses.length === 0 && (
            <li className="px-6 py-12 text-center text-sm text-gray-400">No courses found for your batch.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
