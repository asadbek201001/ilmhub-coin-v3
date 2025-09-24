import React, { createContext, useContext, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginAsync, registerAsync, logout as logoutAction } from '../supabase/redux/authSlice';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const dispatch = useDispatch();
  const { user, status, error } = useSelector((state) => state.auth);

  const [students, setStudents] = useState([
    { id: '1', name: 'Ahmadjon Karimov', studentId: '1234567890', coins: 1000 },
    { id: '2', name: 'Malika Tosheva', studentId: '0987654321', coins: 30 },
  ]);
  const [teachers, setTeachers] = useState([
    { id: '1', name: 'Ozoda Rahimova', email: 'ozoda@ilhub.uz' },
    { id: '2', name: 'Bobur Alimov', email: 'bobur@ilhub.uz' },
  ]);
  const [items, setItems] = useState([
    { id: '1', name: 'English Dictionary', price: 20, description: 'Comprehensive English-Uzbek dictionary' },
    { id: '2', name: 'Programming Book', price: 35, description: 'Introduction to Programming' },
    { id: '3', name: 'Math Calculator', price: 15, description: 'Scientific calculator for math courses' },
  ]);

  const generateStudentId = () => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
  };

  const login = async (credentials) => {
    return dispatch(loginAsync(credentials));
  };

  const logout = () => {
    dispatch(logoutAction());
  };

  const signup = async (data) => {
    const payload = {
      fullName: data.name,
      email: data.email,
      password: data.password,
    };
    return dispatch(registerAsync(payload));
  };

  const addStudent = (name) => {
    const studentId = generateStudentId();
    const newStudent = {
      id: Date.now().toString(),
      name,
      studentId,
      coins: 10 // Starting coins
    };
    setStudents(prev => [...prev, newStudent]);
    return studentId;
  };

  const addTeacher = (name, email) => {
    const newTeacher = {
      id: Date.now().toString(),
      name,
      email
    };
    setTeachers(prev => [...prev, newTeacher]);
  };

  const addItem = (name, price, description) => {
    const newItem = {
      id: Date.now().toString(),
      name,
      price,
      description
    };
    setItems(prev => [...prev, newItem]);
  };

  const giveCoins = (studentId, amount) => {
    setStudents(prev => 
      prev.map(student => 
        student.studentId === studentId 
          ? { ...student, coins: student.coins + amount }
          : student
      )
    );
    
    // Update current user if they are the student receiving coins
    if (user?.studentId === studentId) {
      // user is from redux state, so updating here won't reflect in redux store
      // This local update is not applicable; ideally redux store should be updated
      // But keeping as is to match original logic
    }
  };

  const buyItem = (itemId) => {
    if (!user || user.role !== 'student') return false;
    
    const item = items.find(i => i.id === itemId);
    const student = students.find(s => s.studentId === user.studentId);
    
    if (!item || !student || student.coins < item.price) return false;
    
    // Deduct coins
    setStudents(prev => 
      prev.map(s => 
        s.studentId === user.studentId 
          ? { ...s, coins: s.coins - item.price }
          : s
      )
    );
    
    // Update current user coins - as user is from redux, no local update here
    
    return true;
  };

  return (
    <AuthContext.Provider value={{
      user,
      status,
      error,
      login,
      logout,
      signup,
      students,
      teachers,
      items,
      addStudent,
      addTeacher,
      addItem,
      giveCoins,
      buyItem
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}