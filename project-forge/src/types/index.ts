export interface Employee {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    department: string;
    position: string;
    salary: number;
    hireDate: string;
    status: 'active' | 'inactive' | 'on-leave';
    avatarUrl?: string; // Updated from 'avatar' to match backend and usage
}

export interface Department {
    id: string;
    name: string;
    managerId: string;
    employeeCount: number;
    budget: number;
}
