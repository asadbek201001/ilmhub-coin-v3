import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email?: string;
  role: 'admin' | 'teacher' | 'student';
  studentId?: string;
  coins?: number;
}

export interface Student {
  id: string;
  name: string;
  studentId: string;
  coins: number;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
}

export interface Item {
  id: string;
  name: string;
  price: number;
  description?: string;
}

interface AuthContextType {
  user: User | null;
  login: (credentials: { email?: string; studentId?: string; password: string }) => Promise<boolean>;
  logout: () => void;
  signup: (data: { name: string; email?: string; password: string; role: string }) => Promise<boolean>;
  
  // Data management
  students: Student[];
  teachers: Teacher[];
  items: Item[];
  addStudent: (name: string) => string;
  addTeacher: (name: string, email: string) => void;
  addItem: (name: string, price: number, description?: string) => void;
  giveCoins: (studentId: string, amount: number) => void;
  buyItem: (itemId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [students, setStudents] = useState<Student[]>([
    { id: '1', name: 'Ahmadjon Karimov', studentId: '1234567890', coins: 50 },
    { id: '2', name: 'Malika Tosheva', studentId: '0987654321', coins: 30 },
  ]);
  const [teachers, setTeachers] = useState<Teacher[]>([
    { id: '1', name: 'Ozoda Rahimova', email: 'ozoda@ilhub.uz' },
    { id: '2', name: 'Bobur Alimov', email: 'bobur@ilhub.uz' },
  ]);
  const [items, setItems] = useState<Item[]>([
    { id: '1', name: 'English Dictionary', price: 20, description: 'Comprehensive English-Uzbek dictionary' },
    { id: '2', name: 'Programming Book', price: 35, description: 'Introduction to Programming' },
    { id: '3', name: 'Math Calculator', price: 15, description: 'Scientific calculator for math courses' },
  ]);

  const generateStudentId = (): string => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
  };

  const login = async (credentials: { email?: string; studentId?: string; password: string }): Promise<boolean> => {
    // Mock authentication
    if (credentials.email === 'admin@ilhub.uz' && credentials.password === 'admin123') {
      setUser({ id: 'admin', name: 'Admin', email: 'admin@ilhub.uz', role: 'admin' });
      return true;
    }
    
    if (credentials.email && credentials.password === 'teacher123') {
      const teacher = teachers.find(t => t.email === credentials.email);
      if (teacher) {
        setUser({ id: teacher.id, name: teacher.name, email: teacher.email, role: 'teacher' });
        return true;
      }
    }
    
    if (credentials.studentId && credentials.password === 'student123') {
      const student = students.find(s => s.studentId === credentials.studentId);
      if (student) {
        setUser({ 
          id: student.id, 
          name: student.name, 
          studentId: student.studentId, 
          role: 'student',
          coins: student.coins 
        });
        return true;
      }
    }
    
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  const signup = async (data: { name: string; email?: string; password: string; role: string }): Promise<boolean> => {
    // Mock signup - in real app this would create user in database
    const newUser: User = {
      id: Date.now().toString(),
      name: data.name,
      email: data.email,
      role: data.role as 'admin' | 'teacher' | 'student',
    };

    if (data.role === 'student') {
      newUser.studentId = generateStudentId();
      newUser.coins = 0;
    }

    setUser(newUser);
    return true;
  };

  const addStudent = (name: string): string => {
    const studentId = generateStudentId();
    const newStudent: Student = {
      id: Date.now().toString(),
      name,
      studentId,
      coins: 10 // Starting coins
    };
    setStudents(prev => [...prev, newStudent]);
    return studentId;
  };

  const addTeacher = (name: string, email: string) => {
    const newTeacher: Teacher = {
      id: Date.now().toString(),
      name,
      email
    };
    setTeachers(prev => [...prev, newTeacher]);
  };

  const addItem = (name: string, price: number, description?: string) => {
    const newItem: Item = {
      id: Date.now().toString(),
      name,
      price,
      description
    };
    setItems(prev => [...prev, newItem]);
  };

  const giveCoins = (studentId: string, amount: number) => {
    setStudents(prev => 
      prev.map(student => 
        student.studentId === studentId 
          ? { ...student, coins: student.coins + amount }
          : student
      )
    );
    
    // Update current user if they are the student receiving coins
    if (user?.studentId === studentId) {
      setUser(prev => prev ? { ...prev, coins: (prev.coins || 0) + amount } : null);
    }
  };

  const buyItem = (itemId: string): boolean => {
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
    
    // Update current user coins
    setUser(prev => prev ? { ...prev, coins: (prev.coins || 0) - item.price } : null);
    
    return true;
  };

  return (
    <AuthContext.Provider value={{
      user,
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