import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Download, Search, Calendar, LogIn, ChevronDown } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'sonner';

export default function PublicSchedule() {
  const [schedules, setSchedules] = useState([]);
  const [year, setYear] = useState(2);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const tableRef = useRef(null);

  const fetchSchedules = async (y) => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/public/schedule?year=${y}`);
      setSchedules(res.data.data || []);
    } catch {
      toast.error('Failed to load schedule.');
    }
    setLoading(false);
  };

  useEffect(() => { fetchSchedules(year); }, [year]);

  const filtered = schedules.filter(exam =>
    !searchTerm ||
    exam.course?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exam.course?.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exam.batch?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const generatePDF = async () => {
    if (!tableRef.current) return;
    const toastId = toast.loading('Generating PDF…');
    try {
      const canvas = await html2canvas(tableRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = pdfWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('CSE Department — Assessment Timetable', 10, 13);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100);
      pdf.text(`Year ${year}   •   Generated: ${new Date().toLocaleDateString('en-IN')}`, 10, 20);
      pdf.addImage(imgData, 'PNG', 10, 28, imgWidth, Math.min(imgHeight, pdf.internal.pageSize.getHeight() - 35));
      pdf.save(`assessment-timetable-year-${year}.pdf`);
      toast.success('PDF downloaded!', { id: toastId });
    } catch {
      toast.error('Failed to generate PDF.', { id: toastId });
    }
  };

  return (
    <div className="animate-in">
      {/* Header */}
      <div className="sm:flex sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assessment Timetable</h1>
          <p className="mt-1 text-sm text-gray-500">Published exam schedules — CSE Department, B.E. Programme.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center gap-2 flex-wrap">
          <button onClick={generatePDF} disabled={filtered.length === 0 || loading} className="btn-secondary gap-2">
            <Download size={15} /> Export PDF
          </button>
          <Link to="/login" className="btn-primary gap-2">
            <LogIn size={15} /> Staff Login
          </Link>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-3.5 mb-5 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-600">Year</span>
          <div className="relative">
            <select
              className="input-field pr-8 !py-1.5 appearance-none cursor-pointer"
              value={year}
              onChange={e => setYear(Number(e.target.value))}
            >
              <option value={1}>1st Year</option>
              <option value={2}>2nd Year</option>
              <option value={3}>3rd Year</option>
              <option value={4}>4th Year</option>
            </select>
            <ChevronDown size={13} className="absolute right-2.5 top-2.5 text-gray-400 pointer-events-none" />
          </div>
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search course, code or batch…"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="input-field pl-9 !py-1.5 w-full"
          />
        </div>
      </div>

      {/* Table card */}
      <div className="card shadow-sm" ref={tableRef}>
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-sm text-gray-500">
            <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Loading schedule…
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Calendar className="h-10 w-10 text-gray-200 mb-4" />
            <h3 className="text-sm font-semibold text-gray-700">No exams found</h3>
            <p className="mt-1 text-xs text-gray-400">
              {searchTerm ? 'Try a different search term.' : `No published exams for Year ${year} yet.`}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="tbl-head">
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Course</th>
                  <th>Batch</th>
                  <th>Primary Invigilator</th>
                  <th>PG Scholars</th>
                </tr>
              </thead>
              <tbody className="tbl-body">
                {filtered.map((exam, i) => {
                  const d = new Date(exam.date);
                  return (
                    <tr key={i}>
                      <td className="whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">
                          {d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {d.toLocaleDateString('en-IN', { weekday: 'long' })}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-gray">{exam.time_slot}</span>
                      </td>
                      <td>
                        <div className="text-sm font-medium text-gray-900">{exam.course?.name}</div>
                        <div className="text-xs text-gray-400 font-mono mt-0.5">{exam.course?.code}</div>
                      </td>
                      <td>
                        <span className="badge badge-blue">Batch {exam.batch}</span>
                      </td>
                      <td>
                        {exam.invigilator_faculty?.name ? (
                          <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                              {exam.invigilator_faculty.name.charAt(0)}
                            </div>
                            <span className="text-sm text-gray-700">{exam.invigilator_faculty.name}</span>
                          </div>
                        ) : (
                          <span className="badge badge-amber">Clash / Shortage</span>
                        )}
                      </td>
                      <td className="text-sm text-gray-500">
                        {exam.invigilator_pg_scholars?.length > 0
                          ? exam.invigilator_pg_scholars.map(p => p.name).join(', ')
                          : <span className="text-gray-300">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400 flex justify-between">
            <span><span className="font-semibold text-gray-600">{filtered.length}</span> exam(s)</span>
            <span>CSE Dept · AssessScheduler</span>
          </div>
        )}
      </div>
    </div>
  );
}
