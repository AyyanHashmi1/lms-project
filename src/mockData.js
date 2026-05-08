export const mockUsers = [
  { id: 1, username: 'principal', password: 'password', role: 'principal', name: 'Dr. Ali' },
  { id: 2, username: 'teacher1', password: 'password', role: 'teacher', name: 'Mr. Hasan' },
  { id: 3, username: 'teacher2', password: 'password', role: 'teacher', name: 'Ms. Fatima' },
  { id: 4, username: 'student1', password: 'password', role: 'student', name: 'Omar' },
  { id: 5, username: 'student2', password: 'password', role: 'student', name: 'Aisha' },
];

export const initialAttendance = [
  { id: 1, date: '2026-05-01', userId: 2, status: 'present', markedBy: 1 }, // Teacher attendance marked by principal
  { id: 2, date: '2026-05-01', userId: 4, status: 'present', markedBy: 2 }, // Student attendance marked by teacher
];

export const initialGrades = [
  { id: 1, studentId: 4, subject: 'Math', score: 85, feedback: 'Good effort, needs improvement in algebra.', teacherId: 2 },
  { id: 2, studentId: 4, subject: 'Science', score: 92, feedback: 'Excellent work!', teacherId: 3 },
];

export const getStorageData = (key, initialData) => {
  const data = localStorage.getItem(key);
  if (data) {
    return JSON.parse(data);
  }
  localStorage.setItem(key, JSON.stringify(initialData));
  return initialData;
};
