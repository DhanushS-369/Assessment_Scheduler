import { useState, useContext, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function PublicSchedule() {
  const [schedules, setSchedules] = useState([]);
  const [year, setYear] = useState(2);
  const [loading, setLoading] = useState(false);
  const tableRef = useRef(null);

  const fetchSchedules = async (selectedYear) => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/public/schedule?year=${selectedYear}`);
      setSchedules(res.data.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  // Fetch when year changes
  useState(() => {
    fetchSchedules(year);
  }, [year]);

  const handleYearChange = (e) => {
    const newYear = e.target.value;
    setYear(newYear);
    fetchSchedules(newYear);
  };

  const generatePDF = async () => {
    if (!tableRef.current) return;
    try {
      const canvas = await html2canvas(tableRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.text(`AssessScheduler - Year ${year} Timetable`, 14, 15);
      pdf.addImage(imgData, 'PNG', 10, 25, pdfWidth - 20, pdfHeight - 20);
      pdf.save(`timetable-year-${year}.pdf`);
    } catch (error) {
      console.error('Failed to generate PDF', error);
      alert('Failed to generate PDF');
    }
  };

  return (
    <div>
      <div className="sm:flex sm:items-center sm:justify-between mb-8 border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold leading-6 text-gray-900">Published Timetable</h1>
          <p className="mt-2 text-sm text-gray-600">Finalized examination schedules across all batches.</p>
        </div>
        <div className="mt-4 flex items-center gap-3 sm:ml-4 sm:mt-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Year:</span>
            <select className="input-field !py-1 !w-24" value={year} onChange={handleYearChange}>
              <option value={1}>1st Year</option>
              <option value={2}>2nd Year</option>
              <option value={3}>3rd Year</option>
              <option value={4}>4th Year</option>
            </select>
          </div>
          <button 
            onClick={generatePDF} 
            disabled={schedules.length === 0}
            className="btn-secondary gap-2">
            <Download size={16} /> Export PDF
          </button>
          <Link to="/login" className="btn-primary ml-2">Login</Link>
        </div>
      </div>

      <div className="card" ref={tableRef}>
        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">Loading schedule...</div>
        ) : schedules.length === 0 ? (
          <div className="p-12 text-center">
            <h3 className="text-sm font-semibold text-gray-900">No schedules</h3>
            <p className="mt-1 text-sm text-gray-500">There are no published exams for Year {year}.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Batch</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Primary Invigilator</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PG Scholars</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {schedules.map((exam, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">{new Date(exam.date).toLocaleDateString()}</div>
                      <div className="text-xs text-gray-500">{exam.time_slot}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{exam.course?.name}</div>
                      <div className="text-xs text-gray-500">{exam.course?.code}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                        Batch {exam.batch}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {exam.invigilator_faculty?.name || <span className="text-amber-600 font-medium text-xs border border-amber-200 bg-amber-50 px-2 py-0.5 rounded">Clash / Shortage</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {exam.invigilator_pg_scholars?.length > 0 
                        ? exam.invigilator_pg_scholars.map(p => p.name).join(', ') 
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
