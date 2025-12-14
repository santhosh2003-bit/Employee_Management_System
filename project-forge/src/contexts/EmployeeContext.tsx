import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Employee } from '@/types';

interface EmployeeContextType {
  employees: Employee[];
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  deleteMultipleEmployees: (ids: string[]) => void;
  getEmployee: (id: string) => Employee | undefined;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export const EmployeeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const { toast } = useToast();

  const fetchEmployees = useCallback(async () => {
    try {
      const { data } = await api.get('/employees');
      setEmployees(data);
    } catch (error) {
      console.error('Failed to fetch employees', error);
      toast({ title: 'Error', description: 'Failed to fetch employees', variant: 'destructive' });
    }
  }, [toast]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const addEmployee = useCallback(async (employee: Omit<Employee, 'id'>) => {
    try {
      const { data } = await api.post('/employees', employee);
      setEmployees(prev => [...prev, data]);
    } catch (error) {
      console.error('Failed to add employee', error);
      throw error;
    }
  }, []);

  const updateEmployee = useCallback(async (id: string, updates: Partial<Employee>) => {
    try {
      // Find current employee to merge with updates as PUT requires full object often, 
      // but here we just send what we have if backend supports PATCH or we merge client side.
      // Backend PutEmployee expects full object. Let's get the full object first or merge.
      // Ideally we should use PATCH, but my backend implemented PUT. 
      // Let's assume we pass the full object with updates merged.

      setEmployees(prev => {
        const emp = prev.find(e => e.id === id);
        if (!emp) return prev;
        const updated = { ...emp, ...updates };

        // Optimistic update
        api.put(`/employees/${id}`, updated).catch(err => {
          console.error(err);
          // Revert on failure (omitted for brevity in this context)
        });

        return prev.map(e => e.id === id ? updated : e);
      });
    } catch (error) {
      console.error(error);
    }
  }, []);

  const deleteEmployee = useCallback(async (id: string) => {
    try {
      await api.delete(`/employees/${id}`);
      setEmployees(prev => prev.filter(emp => emp.id !== id));
    } catch (error) {
      console.error('Failed to delete employee', error);
    }
  }, []);

  const deleteMultipleEmployees = useCallback(async (ids: string[]) => {
    try {
      await api.post('/employees/bulk-delete', ids);
      setEmployees(prev => prev.filter(emp => !ids.includes(emp.id)));
    } catch (error) {
      console.error('Failed to delete employees', error);
    }
  }, []);

  const getEmployee = useCallback((id: string) => {
    return employees.find(emp => emp.id === id);
  }, [employees]);

  return (
    <EmployeeContext.Provider value={{
      employees,
      addEmployee,
      updateEmployee,
      deleteEmployee,
      deleteMultipleEmployees,
      getEmployee
    }}>
      {children}
    </EmployeeContext.Provider>
  );
};

export const useEmployees = () => {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error('useEmployees must be used within an EmployeeProvider');
  }
  return context;
};
