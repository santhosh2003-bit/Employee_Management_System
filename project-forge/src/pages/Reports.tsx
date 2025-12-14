import { useState, useEffect } from 'react';
import { useEmployees } from '@/contexts/EmployeeContext';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AttendanceDto } from '@/types/attendance';
// Define Department interface if not imported
interface Department {
  id: string;
  name: string;
  managerId: string;
  employeeCount: number;
  budget: number;
}
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { FileText, Download, Users, Building2, Calendar, DollarSign } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const Reports = () => {
  const { employees } = useEmployees();
  const { toast } = useToast();
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceDto[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes, attRes] = await Promise.all([
          api.get('/departments'),
          api.get('/attendance/history')
        ]);
        setDepartments(deptRes.data);
        setAttendanceRecords(attRes.data);
        console.log(attRes.data)
      } catch (error) {
        console.error("Failed to fetch report data", error);
      }
    };
    fetchData();
  }, []);

  const filteredEmployees = selectedDepartment === 'all'
    ? employees
    : employees.filter(e => e.department === selectedDepartment);

  const generateEmployeePDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Employee Directory Report', 14, 22);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
    doc.text(`Total Employees: ${filteredEmployees.length}`, 14, 36);

    autoTable(doc, {
      startY: 45,
      head: [['Name', 'Email', 'Department', 'Position', 'Status', 'Salary']],
      body: filteredEmployees.map(e => [
        `${e.firstName} ${e.lastName}`,
        e.email,
        e.department,
        e.position,
        e.status,
        `$${e.salary.toLocaleString()}`,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [30, 64, 175] },
    });

    doc.save('employee-directory.pdf');
    toast({ title: 'Report generated', description: 'Employee directory PDF has been downloaded.' });
  };

  const generateEmployeeExcel = () => {
    const data = filteredEmployees.map(e => ({
      'First Name': e.firstName,
      'Last Name': e.lastName,
      'Email': e.email,
      'Phone': e.phone,
      'Department': e.department,
      'Position': e.position,
      'Status': e.status,
      'Salary': e.salary,
      'Hire Date': e.hireDate,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Employees');
    XLSX.writeFile(wb, 'employee-directory.xlsx');
    toast({ title: 'Report generated', description: 'Employee directory Excel has been downloaded.' });
  };

  const generateDepartmentPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Department Report', 14, 22);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

    const deptData = departments.map(dept => {
      const deptEmployees = employees.filter(e => e.department === dept.name);
      const totalSalary = deptEmployees.reduce((sum, e) => sum + e.salary, 0);
      return [
        dept.name,
        deptEmployees.length.toString(),
        `$${dept.budget.toLocaleString()}`,
        `$${totalSalary.toLocaleString()}`,
        `${Math.round((totalSalary / dept.budget) * 100)}%`,
      ];
    });

    autoTable(doc, {
      startY: 40,
      head: [['Department', 'Employees', 'Budget', 'Total Salary', 'Budget Used']],
      body: deptData,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [30, 64, 175] },
    });

    doc.save('department-report.pdf');
    toast({ title: 'Report generated', description: 'Department report PDF has been downloaded.' });
  };

  const generateAttendancePDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Attendance Report', 14, 22);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

    const last30Days = attendanceRecords.slice(0, 100);
    const attendanceData = last30Days.map(r => {
      return [
        r.employeeName || 'Unknown',
        r.date,
        r.checkIn || '-',
        r.checkOut || '-',
        `${r.hoursWorked.toFixed(1)}h`,
        r.status,
      ];
    });

    autoTable(doc, {
      startY: 40,
      head: [['Employee', 'Date', 'Check In', 'Check Out', 'Hours', 'Status']],
      body: attendanceData,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [30, 64, 175] },
    });

    doc.save('attendance-report.pdf');
    toast({ title: 'Report generated', description: 'Attendance report PDF has been downloaded.' });
  };

  const generateSalaryPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Salary Report', 14, 22);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

    const totalSalary = filteredEmployees.reduce((sum, e) => sum + e.salary, 0);
    const avgSalary = filteredEmployees.length > 0 ? Math.round(totalSalary / filteredEmployees.length) : 0;
    const maxSalary = Math.max(...filteredEmployees.map(e => e.salary), 0);
    const minSalary = Math.min(...filteredEmployees.map(e => e.salary), 0);

    doc.text(`Total Annual Payroll: $${totalSalary.toLocaleString()}`, 14, 40);
    doc.text(`Average Salary: $${avgSalary.toLocaleString()}`, 14, 46);
    doc.text(`Highest Salary: $${maxSalary.toLocaleString()}`, 14, 52);
    doc.text(`Lowest Salary: $${minSalary.toLocaleString()}`, 14, 58);

    autoTable(doc, {
      startY: 68,
      head: [['Name', 'Department', 'Position', 'Salary', 'Hire Date']],
      body: filteredEmployees
        .sort((a, b) => b.salary - a.salary)
        .map(e => [
          `${e.firstName} ${e.lastName}`,
          e.department,
          e.position,
          `$${e.salary.toLocaleString()}`,
          e.hireDate,
        ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [30, 64, 175] },
    });

    doc.save('salary-report.pdf');
    toast({ title: 'Report generated', description: 'Salary report PDF has been downloaded.' });
  };

  const generateSalaryExcel = () => {
    const data = filteredEmployees.map(e => ({
      'Name': `${e.firstName} ${e.lastName}`,
      'Department': e.department,
      'Position': e.position,
      'Salary': e.salary,
      'Hire Date': e.hireDate,
      'Status': e.status,
    }));

    const totalSalary = filteredEmployees.reduce((sum, e) => sum + e.salary, 0);
    const avgSalary = filteredEmployees.length > 0 ? Math.round(totalSalary / filteredEmployees.length) : 0;

    const summaryData = [
      ...data,
      { 'Name': '', 'Department': '', 'Position': '', 'Salary': 0, 'Hire Date': '', 'Status': '' },
      { 'Name': 'TOTAL', 'Department': '', 'Position': '', 'Salary': totalSalary, 'Hire Date': '', 'Status': '' },
      { 'Name': 'AVERAGE', 'Department': '', 'Position': '', 'Salary': avgSalary, 'Hire Date': '', 'Status': '' },
    ];

    const ws = XLSX.utils.json_to_sheet(summaryData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Salary Report');
    XLSX.writeFile(wb, 'salary-report.xlsx');
    toast({ title: 'Report generated', description: 'Salary report Excel has been downloaded.' });
  };

  const reports = [
    {
      title: 'Employee Directory',
      description: 'Complete list of all employees with their details',
      icon: Users,
      color: 'bg-primary/10 text-primary',
      onPDF: generateEmployeePDF,
      onExcel: generateEmployeeExcel,
    },
    {
      title: 'Department Report',
      description: 'Department statistics including headcount and budget utilization',
      icon: Building2,
      color: 'bg-accent/10 text-accent',
      onPDF: generateDepartmentPDF,
    },
    {
      title: 'Attendance Report',
      description: 'Detailed attendance records with check-in/out times',
      icon: Calendar,
      color: 'bg-success/10 text-success',
      onPDF: generateAttendancePDF,
    },
    {
      title: 'Salary Report',
      description: 'Comprehensive salary analysis and payroll summary',
      icon: DollarSign,
      color: 'bg-warning/10 text-warning',
      onPDF: generateSalaryPDF,
      onExcel: generateSalaryExcel,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground mt-1">Generate and export HR reports</p>
        </div>
        <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => (
          <Card key={report.title} className="shadow-card hover:shadow-elegant transition-shadow duration-300">
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className={`h-12 w-12 rounded-xl ${report.color} flex items-center justify-center`}>
                  <report.icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg">{report.title}</CardTitle>
                  <CardDescription className="mt-1">{report.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Button onClick={report.onPDF} className="flex-1 gap-2">
                  <FileText className="h-4 w-4" />
                  PDF
                </Button>
                {report.onExcel && (
                  <Button onClick={report.onExcel} variant="outline" className="flex-1 gap-2">
                    <Download className="h-4 w-4" />
                    Excel
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Quick Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-secondary/50">
              <p className="text-sm text-muted-foreground">Total Employees</p>
              <p className="text-2xl font-bold text-foreground">{filteredEmployees.length}</p>
            </div>
            <div className="p-4 rounded-lg bg-secondary/50">
              <p className="text-sm text-muted-foreground">Total Departments</p>
              <p className="text-2xl font-bold text-foreground">{departments.length}</p>
            </div>
            <div className="p-4 rounded-lg bg-secondary/50">
              <p className="text-sm text-muted-foreground">Total Payroll</p>
              <p className="text-2xl font-bold text-foreground">
                ${filteredEmployees.reduce((sum, e) => sum + e.salary, 0).toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-secondary/50">
              <p className="text-sm text-muted-foreground">Active Employees</p>
              <p className="text-2xl font-bold text-foreground">
                {filteredEmployees.filter(e => e.status === 'active').length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
