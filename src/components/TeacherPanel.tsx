import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import { 
  Users, 
  Plus,
  Coins,
  GraduationCap,
  Gift,
  BarChart3,
  UserPlus,
  DollarSign
} from 'lucide-react';

export function TeacherPanel() {
  const { t } = useLanguage();
  const { students, addStudent, giveCoins, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'coins'>('overview');
  const [studentForm, setStudentForm] = useState({ name: '' });
  const [coinForm, setCoinForm] = useState({ studentId: '', amount: '' });
  const [showStudentDialog, setShowStudentDialog] = useState(false);
  const [showCoinDialog, setShowCoinDialog] = useState(false);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentForm.name) {
      const studentId = addStudent(studentForm.name);
      toast.success(`Student added successfully! ID: ${studentId}`);
      setStudentForm({ name: '' });
      setShowStudentDialog(false);
    }
  };

  const handleGiveCoins = (e: React.FormEvent) => {
    e.preventDefault();
    if (coinForm.studentId && coinForm.amount) {
      const amount = parseInt(coinForm.amount);
      const student = students.find(s => s.studentId === coinForm.studentId);
      if (student && amount > 0) {
        giveCoins(coinForm.studentId, amount);
        toast.success(`${amount} coins given to ${student.name}`);
        setCoinForm({ studentId: '', amount: '' });
        setShowCoinDialog(false);
      } else {
        toast.error('Invalid student ID or amount');
      }
    }
  };

  const totalCoins = students.reduce((sum, student) => sum + student.coins, 0);
  const averageCoins = students.length > 0 ? Math.round(totalCoins / students.length) : 0;
  const topStudent = students.reduce((top, student) => 
    student.coins > (top?.coins || 0) ? student : top, null
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'students', label: 'My Students', icon: <Users className="w-4 h-4" /> },
    { id: 'coins', label: 'Coin Management', icon: <Coins className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen pt-20 bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">{t('teacher.title')}</h1>
            <p className="text-muted-foreground">
              Welcome back, {user?.name}! Manage your students and reward their achievements.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 mb-8 bg-muted p-1 rounded-lg w-fit">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                  activeTab === tab.id
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Students</p>
                        <p className="text-2xl font-bold">{students.length}</p>
                      </div>
                      <GraduationCap className="w-8 h-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Coins Distributed</p>
                        <p className="text-2xl font-bold">{totalCoins}</p>
                      </div>
                      <DollarSign className="w-8 h-8 text-yellow-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Average Coins</p>
                        <p className="text-2xl font-bold">{averageCoins}</p>
                      </div>
                      <BarChart3 className="w-8 h-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Top Performer</p>
                        <p className="text-lg font-bold">{topStudent?.name || 'N/A'}</p>
                      </div>
                      <Gift className="w-8 h-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UserPlus className="w-5 h-5" />
                      Quick Actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button 
                      onClick={() => setShowStudentDialog(true)}
                      className="w-full justify-start"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {t('teacher.add_student')}
                    </Button>
                    <Button 
                      onClick={() => setShowCoinDialog(true)}
                      variant="outline"
                      className="w-full justify-start"
                    >
                      <Coins className="w-4 h-4 mr-2" />
                      {t('teacher.give_coins')}
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Students</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {students.slice(0, 3).map((student) => (
                        <div key={student.id} className="flex justify-between items-center p-2 bg-muted rounded-lg">
                          <span className="font-medium">{student.name}</span>
                          <Badge variant="secondary">{student.coins} coins</Badge>
                        </div>
                      ))}
                      {students.length === 0 && (
                        <p className="text-muted-foreground text-sm text-center py-4">
                          No students added yet
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Students Tab */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">{t('teacher.students')}</h2>
                <Dialog open={showStudentDialog} onOpenChange={setShowStudentDialog}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      {t('teacher.add_student')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t('teacher.add_student')}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddStudent} className="space-y-4">
                      <div>
                        <Label htmlFor="studentName">{t('common.name')}</Label>
                        <Input
                          id="studentName"
                          value={studentForm.name}
                          onChange={(e) => setStudentForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Enter student's full name"
                          required
                        />
                      </div>
                      <div className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                        <p><strong>Note:</strong> A random 10-digit student ID will be automatically generated for login purposes.</p>
                      </div>
                      <Button type="submit">{t('common.add')}</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('common.name')}</TableHead>
                        <TableHead>Student ID</TableHead>
                        <TableHead>{t('common.coins')}</TableHead>
                        <TableHead>Performance</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell className="font-mono text-sm">{student.studentId}</TableCell>
                          <TableCell>
                            <Badge variant={student.coins > 30 ? 'default' : student.coins > 15 ? 'secondary' : 'outline'}>
                              {student.coins} coins
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {student.coins > 30 ? 'Excellent' : student.coins > 15 ? 'Good' : 'Needs improvement'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setCoinForm(prev => ({ ...prev, studentId: student.studentId }));
                                setShowCoinDialog(true);
                              }}
                            >
                              <Coins className="w-4 h-4 mr-1" />
                              Give Coins
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {students.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No students added yet. Click "Add Student" to get started.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Coins Tab */}
          {activeTab === 'coins' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Coin Management</h2>
                <Dialog open={showCoinDialog} onOpenChange={setShowCoinDialog}>
                  <DialogTrigger asChild>
                    <Button>
                      <Coins className="w-4 h-4 mr-2" />
                      {t('teacher.give_coins')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t('teacher.give_coins')}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleGiveCoins} className="space-y-4">
                      <div>
                        <Label htmlFor="studentId">Student ID</Label>
                        <Input
                          id="studentId"
                          value={coinForm.studentId}
                          onChange={(e) => setCoinForm(prev => ({ ...prev, studentId: e.target.value }))}
                          placeholder="Enter 10-digit student ID"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="amount">{t('common.amount')}</Label>
                        <Input
                          id="amount"
                          type="number"
                          min="1"
                          value={coinForm.amount}
                          onChange={(e) => setCoinForm(prev => ({ ...prev, amount: e.target.value }))}
                          placeholder="Number of coins to give"
                          required
                        />
                      </div>
                      <div className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                        <p><strong>Tip:</strong> Reward students for good behavior, completing assignments, or achieving milestones.</p>
                      </div>
                      <Button type="submit">Give Coins</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Coin Distribution Overview */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Coin Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {students.map((student) => (
                        <div key={student.id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                          <div>
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-muted-foreground">ID: {student.studentId}</p>
                          </div>
                          <div className="text-right">
                            <Badge variant={student.coins > 30 ? 'default' : 'secondary'}>
                              {student.coins} coins
                            </Badge>
                          </div>
                        </div>
                      ))}
                      {students.length === 0 && (
                        <p className="text-muted-foreground text-center py-4">
                          No students to display
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Coin Guidelines</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <h4 className="font-medium text-green-800 dark:text-green-200">Homework Completion</h4>
                      <p className="text-sm text-green-600 dark:text-green-300">Award 5-10 coins</p>
                    </div>
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <h4 className="font-medium text-blue-800 dark:text-blue-200">Test Achievement</h4>
                      <p className="text-sm text-blue-600 dark:text-blue-300">Award 15-25 coins</p>
                    </div>
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <h4 className="font-medium text-purple-800 dark:text-purple-200">Exceptional Performance</h4>
                      <p className="text-sm text-purple-600 dark:text-purple-300">Award 30+ coins</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}