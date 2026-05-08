import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { getStorageData, initialAttendance, initialGrades, mockUsers } from '../mockData';
import { LogOut, User, CheckCircle, FileText, Users } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    setAttendance(getStorageData('attendance', initialAttendance));
    setGrades(getStorageData('grades', initialGrades));
  }, []);

  const saveAttendance = (newAttendance) => {
    setAttendance(newAttendance);
    localStorage.setItem('attendance', JSON.stringify(newAttendance));
  };

  const saveGrades = (newGrades) => {
    setGrades(newGrades);
    localStorage.setItem('grades', JSON.stringify(newGrades));
  };

  const handleMarkAttendance = (userId, status) => {
    const today = new Date().toISOString().split('T')[0];
    const existing = attendance.find(a => a.date === today && a.userId === userId);
    
    let newAttendance;
    if (existing) {
      newAttendance = attendance.map(a => 
        a.id === existing.id ? { ...a, status, markedBy: user.id } : a
      );
    } else {
      newAttendance = [...attendance, {
        id: Date.now(),
        date: today,
        userId,
        status,
        markedBy: user.id
      }];
    }
    saveAttendance(newAttendance);
  };

  const handleAddGrade = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newGrade = {
      id: Date.now(),
      studentId: parseInt(formData.get('studentId')),
      subject: formData.get('subject'),
      score: parseInt(formData.get('score')),
      feedback: formData.get('feedback'),
      teacherId: user.id
    };
    saveGrades([...grades, newGrade]);
    e.target.reset();
  };

  const renderPrincipalView = () => {
    const teachers = mockUsers.filter(u => u.role === 'teacher');
    const today = new Date().toISOString().split('T')[0];

    return (
      <div className="card">
        <div className="card-title">
          <Users size={20} />
          Teacher Attendance ({today})
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Teacher Name</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map(teacher => {
                const record = attendance.find(a => a.userId === teacher.id && a.date === today);
                const status = record ? record.status : 'unmarked';
                return (
                  <tr key={teacher.id}>
                    <td>{teacher.name}</td>
                    <td>
                      <span className={`badge ${status === 'present' ? 'badge-success' : status === 'absent' ? 'badge-danger' : ''}`}>
                        {status}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-4">
                        <button 
                          className="btn btn-primary" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                          onClick={() => handleMarkAttendance(teacher.id, 'present')}
                        >
                          Present
                        </button>
                        <button 
                          className="btn btn-danger" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                          onClick={() => handleMarkAttendance(teacher.id, 'absent')}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTeacherView = () => {
    const students = mockUsers.filter(u => u.role === 'student');
    const today = new Date().toISOString().split('T')[0];

    return (
      <>
        <div className="card mb-4">
          <div className="card-title">
            <Users size={20} />
            Student Attendance ({today})
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => {
                  const record = attendance.find(a => a.userId === student.id && a.date === today);
                  const status = record ? record.status : 'unmarked';
                  return (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>
                        <span className={`badge ${status === 'present' ? 'badge-success' : status === 'absent' ? 'badge-danger' : ''}`}>
                          {status}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-4">
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                            onClick={() => handleMarkAttendance(student.id, 'present')}
                          >
                            Present
                          </button>
                          <button 
                            className="btn btn-danger" 
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                            onClick={() => handleMarkAttendance(student.id, 'absent')}
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <FileText size={20} />
            Add Student Grade
          </div>
          <form onSubmit={handleAddGrade}>
            <div className="input-group">
              <label>Student</label>
              <select name="studentId" required>
                <option value="">Select a student...</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Subject</label>
              <input type="text" name="subject" required />
            </div>
            <div className="input-group">
              <label>Score (0-100)</label>
              <input type="number" name="score" min="0" max="100" required />
            </div>
            <div className="input-group">
              <label>Feedback</label>
              <input type="text" name="feedback" required />
            </div>
            <button type="submit" className="btn btn-primary">Submit Grade</button>
          </form>
        </div>
      </>
    );
  };

  const renderStudentView = () => {
    const myAttendance = attendance.filter(a => a.userId === user.id);
    const myGrades = grades.filter(g => g.studentId === user.id);
    const presentCount = myAttendance.filter(a => a.status === 'present').length;
    const totalDays = myAttendance.length;
    const attendanceRate = totalDays ? Math.round((presentCount / totalDays) * 100) : 0;

    return (
      <>
        <div className="card mb-4">
          <div className="card-title">
            <CheckCircle size={20} />
            My Attendance
          </div>
          <p>You have been present for {presentCount} out of {totalDays} recorded days ({attendanceRate}%).</p>
          <div className="table-container mt-4">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {myAttendance.map(a => (
                  <tr key={a.id}>
                    <td>{a.date}</td>
                    <td>
                      <span className={`badge ${a.status === 'present' ? 'badge-success' : 'badge-danger'}`}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {myAttendance.length === 0 && (
                  <tr>
                    <td colSpan="2" style={{ textAlign: 'center' }}>No attendance records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <FileText size={20} />
            My Grades
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Score</th>
                  <th>Feedback</th>
                </tr>
              </thead>
              <tbody>
                {myGrades.map(g => (
                  <tr key={g.id}>
                    <td>{g.subject}</td>
                    <td>{g.score}</td>
                    <td>{g.feedback}</td>
                  </tr>
                ))}
                {myGrades.length === 0 && (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center' }}>No grades recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <div style={{ backgroundColor: 'var(--primary)', padding: '0.75rem', borderRadius: '50%' }}>
              <User size={24} color="white" />
            </div>
          </div>
          <h2>Alamin LMS</h2>
        </div>
        <div className="nav-links">
          <div className="nav-link active">
            <User size={18} />
            Dashboard
          </div>
        </div>
        <div style={{ flex: 1 }}></div>
        <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)', marginBottom: '1rem' }}>
          <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>{user.name}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user.role}</div>
        </div>
        <button onClick={logout} className="btn btn-danger w-full">
          <LogOut size={18} />
          Logout
        </button>
      </div>

      <div className="main-content">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user.name}!</h1>
          <p style={{ color: 'var(--text-muted)' }}>Here is your {user.role} dashboard.</p>
        </div>

        {user.role === 'principal' && renderPrincipalView()}
        {user.role === 'teacher' && renderTeacherView()}
        {user.role === 'student' && renderStudentView()}
      </div>
    </div>
  );
}
