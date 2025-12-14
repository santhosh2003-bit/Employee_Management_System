export interface AttendanceDto {
    id: string;
    employeeId: string;
    employeeName: string;
    employeePosition: string;
    employeeDepartment: string;
    employeeAvatar: string;
    date: string;
    checkIn: string;
    checkOut: string;
    status: 'present' | 'absent' | 'late' | 'half-day';
    hoursWorked: number;
}
