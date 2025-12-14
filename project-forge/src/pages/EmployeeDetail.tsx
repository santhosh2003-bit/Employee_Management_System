import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useEmployees } from '@/contexts/EmployeeContext';
import api from '@/lib/api';
import { AttendanceDto } from '@/types/attendance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Mail, Phone, Building2, Calendar, DollarSign, Clock, Edit } from 'lucide-react';
import { cn } from '@/lib/utils';

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEmployee } = useEmployees();
  const [empAttendance, setEmpAttendance] = useState<AttendanceDto[]>([]);

  const employee = getEmployee(id || '');

  useEffect(() => {
    if (employee) {
      const fetchHistory = async () => {
        try {
          const { data } = await api.get(`/attendance/history?employeeId=${employee.id}`);
          setEmpAttendance(data);
        } catch (error) {
          console.error('Failed to fetch attendance history', error);
        }
      };
      fetchHistory();
    }
  }, [employee]);

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <p className="text-muted-foreground mb-4">Employee not found</p>
        <Button onClick={() => navigate('/employees')}>Back to Employees</Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors = {
      active: 'bg-success/10 text-success border-success/20',
      inactive: 'bg-destructive/10 text-destructive border-destructive/20',
      'on-leave': 'bg-warning/10 text-warning border-warning/20',
    };
    return colors[status as keyof typeof colors] || '';
  };

  // Calculate statistics
  const totalDays = empAttendance.length;
  const presentDays = empAttendance.filter(r => r.status === 'present').length;
  const absentDays = empAttendance.filter(r => r.status === 'absent').length;
  const lateDays = empAttendance.filter(r => r.status === 'late').length;
  const halfDays = empAttendance.filter(r => r.status === 'half-day').length;
  const attendanceRate = totalDays > 0 ? Math.round(((presentDays + lateDays + (halfDays * 0.5)) / totalDays) * 100) : 0;

  const getAttendanceStatusColor = (status: string) => {
    const colors = {
      present: 'bg-success/10 text-success',
      absent: 'bg-destructive/10 text-destructive',
      late: 'bg-warning/10 text-warning',
      'half-day': 'bg-accent/10 text-accent',
    };
    return colors[status as keyof typeof colors] || '';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/employees')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Employee Details</h1>
          <p className="text-muted-foreground">View and manage employee information</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 shadow-card">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className="h-24 w-24 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-3xl font-bold mb-4">
                {employee.firstName[0]}{employee.lastName[0]}
              </div>
              <h2 className="text-2xl font-bold text-foreground">
                {employee.firstName} {employee.lastName}
              </h2>
              <p className="text-muted-foreground">{employee.position}</p>
              <Badge variant="outline" className={cn('mt-3 capitalize', getStatusColor(employee.status))}>
                {employee.status.replace('-', ' ')}
              </Badge>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{employee.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{employee.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span>{employee.department}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Hired {new Date(employee.hireDate).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span>${employee.salary.toLocaleString()} / year</span>
              </div>
            </div>

            <Button className="w-full mt-6" asChild>
              <Link to={`/employees`}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Employee
              </Link>
            </Button>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Attendance Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-secondary/50 text-center">
                  <p className="text-sm text-muted-foreground">Present</p>
                  <p className="text-2xl font-bold text-success">{presentDays}</p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50 text-center">
                  <p className="text-sm text-muted-foreground">Late</p>
                  <p className="text-2xl font-bold text-warning">{lateDays}</p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50 text-center">
                  <p className="text-sm text-muted-foreground">Absent</p>
                  <p className="text-2xl font-bold text-destructive">{absentDays}</p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50 text-center">
                  <p className="text-sm text-muted-foreground">Rate</p>
                  <p className="text-2xl font-bold text-primary">{attendanceRate}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Recent History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {empAttendance.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No attendance records found</p>
                ) : (
                  empAttendance.slice(0, 10).map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                    >
                      <div>
                        <p className="font-medium">{new Date(record.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        <p className="text-sm text-muted-foreground">
                          {record.checkIn && record.checkOut
                            ? `${record.checkIn} - ${record.checkOut} (${record.hoursWorked.toFixed(1)}h)`
                            : 'No check-in recorded'
                          }
                        </p>
                      </div>
                      <Badge variant="secondary" className={cn('capitalize', getAttendanceStatusColor(record.status))}>
                        {record.status.replace('-', ' ')}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetail;
