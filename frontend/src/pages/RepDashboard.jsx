import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Users } from 'lucide-react';

export default function RepDashboard() {
  const { logout, user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [groupedBatches, setGroupedBatches] = useState({}); 

  useEffect(() => {
    const fetchCourses = async () => {
      const res = await axios.get('http://localhost:5000/api/rep/courses');
      const unique = [];
      res.data.data.forEach(c => {
        if (!unique.find(u => u.course._id === c.course._id)) {
          unique.push(c);
        }
      });
      setCourses(unique);
    };
    fetchCourses();
  }, []);

  const handleGroupChange = (courseId, val) => {
    setGroupedBatches(prev => ({ ...prev, [courseId]: val }));
  };

  const submitPreference = async (courseId) => {
    try {
      const input = groupedBatches[courseId] || '';
      const batches = input.split(',').map(b => b.trim()).filter(Boolean);
      
      if (batches.length === 0) {
        alert("Please enter batches (e.g. N,P)"); return;
      }

      await axios.post('http://localhost:5000/api/rep/preferences', {
        courseId,
        grouped_batches: batches,
        academic_year: '2024-25',
        semester: 3
      });
      alert('Preferences saved for this course!');
    } catch (e) { alert('Failed to submit preferences'); }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="sm:flex sm:items-center sm:justify-between mb-8 border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold leading-6 text-gray-900">Representative Portal</h1>
          <p className="mt-2 text-sm text-gray-600">Year {user?.year} • Batch {user?.batch}</p>
        </div>
        <div className="mt-4 flex sm:ml-4 sm:mt-0">
          <button onClick={logout} className="btn-secondary text-red-600 hover:text-red-700">Logout</button>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-semibold leading-7 text-gray-900 border-b border-gray-200 pb-2 mb-4">Assigned Courses & Preferences</h2>
        <p className="text-sm text-gray-500 mb-6">If multiple batches should take an exam for a course on the same day, group them below.</p>

        <ul role="list" className="divide-y divide-gray-100">
          {courses.map((c, i) => (
            <li key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-x-6 py-5">
              <div className="min-w-0">
                <div className="flex items-start gap-x-3">
                  <p className="text-sm font-semibold leading-6 text-gray-900">{c.course.name}</p>
                  <p className="rounded-md whitespace-nowrap mt-0.5 px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset text-gray-600 bg-gray-50 ring-gray-500/10">
                    {c.course.code}
                  </p>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 flex flex-none items-center gap-x-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Users size={14} className="text-gray-400" />
                  </div>
                  <input 
                    type="text" 
                    placeholder="e.g. N,P" 
                    className="input-field pl-9 !py-1 w-32 sm:w-48" 
                    value={groupedBatches[c.course._id] || ''}
                    onChange={e => handleGroupChange(c.course._id, e.target.value)}
                  />
                </div>
                <button 
                  onClick={() => submitPreference(c.course._id)}
                  className="btn-primary !py-1 !text-xs">
                  Save
                </button>
              </div>
            </li>
          ))}
          {courses.length === 0 && <li className="py-5 text-sm text-gray-500 italic">No courses found for your batch.</li>}
        </ul>
      </div>
    </div>
  );
}
