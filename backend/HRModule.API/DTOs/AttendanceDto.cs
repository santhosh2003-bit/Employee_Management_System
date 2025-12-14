namespace HRModule.API.DTOs
{
    public class AttendanceDto
    {
        public string Id { get; set; }
        public string EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public string EmployeePosition { get; set; }
        public string EmployeeDepartment { get; set; }
        public string EmployeeAvatar { get; set; } // Initials or URL
        public string Date { get; set; } // yyyy-MM-dd
        public string CheckIn { get; set; }
        public string CheckOut { get; set; }
        public string Status { get; set; }
        public double HoursWorked { get; set; }
    }
}
