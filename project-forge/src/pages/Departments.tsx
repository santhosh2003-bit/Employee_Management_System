import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useEmployees } from '@/contexts/EmployeeContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, DollarSign, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Departments = () => {
  const { employees } = useEmployees(); // Still useful for cross-verification if needed, but backend sends counts
  const [departmentStats, setDepartmentStats] = useState<any[]>([]);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const { data } = await api.get('/departments');
        // Backend returns Department objects with EmployeeCount
        // We need to map to the format the UI expects if different
        // UI expects: { ...dept, actualCount, avgSalary, totalSalary }
        // Backend Department has: Name, ManagerId, EmployeeCount, Budget
        // Backend doesn't return salary stats currently in the list endpoint. 
        // We can calculate salary stats from 'employees' context (client side join) OR update backend.
        // Given 'employees' context is available and contains all employees, we can mix them.
        setDepartmentStats(data);
      } catch (error) {
        console.error('Failed to fetch departments', error);
      }
    };
    fetchDepartments();
  }, []);

  // Enrich backend department data with client-side calculated salary stats 
  // (since backend /departments doesn't return salary info yet)
  const enrichedDepartmentStats = departmentStats.map(dept => {
    const deptEmployees = employees.filter(e => e.department === dept.name);
    const totalSalary = deptEmployees.reduce((sum, e) => sum + e.salary, 0);
    const avgSalary = deptEmployees.length > 0 ? Math.round(totalSalary / deptEmployees.length) : 0;
    return {
      ...dept,
      actualCount: dept.employeeCount, // Use backend count or client count (should match)
      avgSalary,
      totalSalary
    };
  });

  const chartData = enrichedDepartmentStats.map(dept => ({
    name: dept.name.length > 10 ? dept.name.slice(0, 10) + '...' : dept.name,
    employees: dept.actualCount,
    budget: dept.budget / 1000,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Departments</h1>
        <p className="text-muted-foreground mt-1">Overview of all company departments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {enrichedDepartmentStats.map((dept) => (
          <Card key={dept.id} className="shadow-card hover:shadow-elegant transition-shadow duration-300">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{dept.name}</CardTitle>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>Employees</span>
                </div>
                <span className="font-semibold text-foreground">{dept.actualCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  <span>Avg. Salary</span>
                </div>
                <span className="font-semibold text-foreground">${dept.avgSalary.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendingUp className="h-4 w-4" />
                  <span>Budget</span>
                </div>
                <span className="font-semibold text-foreground">${dept.budget.toLocaleString()}</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full gradient-primary rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((dept.totalSalary / dept.budget) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground text-right">
                {Math.round((dept.totalSalary / dept.budget) * 100)}% of budget used
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Department Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="employees" name="Employees" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="budget" name="Budget (K$)" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default Departments;
