import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Calendar, Users, CheckCircle, XCircle, Clock, Save, FileText } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function InstructorAttendance() {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState({}); // studentId: status

  const { data: coursesData } = useQuery({
    queryKey: ['instructor-courses'],
    queryFn: () => api.get('/instructor/courses').then(r => r.data),
  });

  const { data: studentsData, isLoading: studentsLoading } = useQuery({
    queryKey: ['course-students', selectedCourse],
    queryFn: () => api.get(`/instructor/courses/${selectedCourse}/students`).then(r => r.data),
    enabled: !!selectedCourse,
    onSuccess: (d) => {
        // Initialize attendance data with 'present'
        const initial = {};
        d.students.forEach(s => initial[s.id] = 'present');
        setAttendanceData(initial);
    }
  });

  const markMutation = useMutation({
    mutationFn: (data) => api.post(`/instructor/attendance/mark`, data),
    onSuccess: () => toast.success('Attendance saved!'),
    onError: () => toast.error('Failed to save attendance.')
  });

  const handleSave = () => {
    const records = Object.entries(attendanceData).map(([studentId, status]) => ({
      student_id: studentId,
      status
    }));
    markMutation.mutate({ date, records, course_id: selectedCourse });
  };

  const setStatusAll = (status) => {
    const next = { ...attendanceData };
    Object.keys(next).forEach(id => next[id] = status);
    setAttendanceData(next);
  };

  return (
    <div style={{ padding: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>Student Attendance</h1>
          <p style={{ color: 'var(--color-text-dim)' }}>Track and manage student presence in your classes.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-primary" onClick={handleSave} disabled={!selectedCourse || markMutation.isPending}>
            <Save size={18} /> {markMutation.isPending ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: 24 }}>
        {/* Left: Filters */}
        <div className="card" style={{ padding: 24, alignSelf: 'start' }}>
          <div className="form-group">
            <label className="form-label">Select Course</label>
            <select className="form-input" onChange={e => setSelectedCourse(e.target.value)} value={selectedCourse || ''}>
              <option value="">Choose a course...</option>
              {coursesData?.courses?.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginTop: 20 }}>
            <label className="form-label">Date</label>
            <input type="date" className="form-input" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          
          {selectedCourse && (
            <div style={{ marginTop: 32 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>Quick Actions</div>
              <div style={{ display: 'grid', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setStatusAll('present')}>Mark All Present</button>
                <button className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setStatusAll('absent')}>Mark All Absent</button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Student List */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {!selectedCourse ? (
            <div style={{ padding: 100, textAlign: 'center', color: 'var(--color-text-dim)' }}>
               <Users size={48} strokeWidth={1} style={{ marginBottom: 16, opacity: 0.5 }} />
               <p>Select a course to start marking attendance.</p>
            </div>
          ) : studentsLoading ? (
            <div style={{ padding: 100, textAlign: 'center' }}>Loading students...</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {studentsData?.students?.map(student => (
                  <tr key={student.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700 }}>
                          {student.name[0]}
                        </div>
                        <span style={{ fontWeight: 600 }}>{student.name}</span>
                      </div>
                    </td>
                    <td><span style={{ color: 'var(--color-text-dim)', fontSize: 13 }}>{student.email}</span></td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
                        <button 
                          onClick={() => setAttendanceData({...attendanceData, [student.id]: 'present'})}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: attendanceData[student.id] === 'present' ? 1 : 0.2 }}
                        >
                          <CheckCircle size={24} color="#10b981" />
                        </button>
                        <button 
                          onClick={() => setAttendanceData({...attendanceData, [student.id]: 'absent'})}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: attendanceData[student.id] === 'absent' ? 1 : 0.2 }}
                        >
                          <XCircle size={24} color="#ef4444" />
                        </button>
                        <button 
                          onClick={() => setAttendanceData({...attendanceData, [student.id]: 'late'})}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: attendanceData[student.id] === 'late' ? 1 : 0.2 }}
                        >
                          <Clock size={24} color="#f59e0b" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
