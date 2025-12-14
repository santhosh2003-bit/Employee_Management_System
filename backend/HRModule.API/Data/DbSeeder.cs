using HRModule.API.Models;
using BCrypt.Net;

namespace HRModule.API.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(ApplicationDbContext context)
        {
            // Seed Departments
            if (!context.Departments.Any())
            {
                var departments = new List<Department>
                {
                    new Department { Name = "Engineering", ManagerId = "0", Budget = 500000, EmployeeCount = 0 },
                    new Department { Name = "Design", ManagerId = "0", Budget = 200000, EmployeeCount = 0 },
                    new Department { Name = "Marketing", ManagerId = "0", Budget = 300000, EmployeeCount = 0 },
                    new Department { Name = "Human Resources", ManagerId = "0", Budget = 150000, EmployeeCount = 0 }
                };
                context.Departments.AddRange(departments);
                await context.SaveChangesAsync();
            }

            // Seed Employees
            if (!context.Employees.Any())
            {
                var employees = new List<Employee>
                {
                    new Employee
                    {
                        Id = "101",
                        FirstName = "John",
                        LastName = "Doe",
                        Email = "john.doe@company.com",
                        Phone = "555-0101",
                        Department = "Engineering",
                        Position = "Senior Developer",
                        Salary = 95000,
                        HireDate = DateTime.Now.AddMonths(-24),
                        Status = "active",
                        AvatarUrl = ""
                    },
                    new Employee
                    {
                        Id = "102",
                        FirstName = "Jane",
                        LastName = "Smith",
                        Email = "jane.smith@company.com",
                        Phone = "555-0102",
                        Department = "Design",
                        Position = "UI/UX Designer",
                        Salary = 85000,
                        HireDate = DateTime.Now.AddMonths(-18),
                        Status = "active",
                        AvatarUrl = ""
                    },
                     new Employee
                    {
                        Id = "103",
                        FirstName = "Mike",
                        LastName = "Johnson",
                        Email = "mike.j@company.com",
                        Phone = "555-0103",
                        Department = "Marketing",
                        Position = "Marketing Manager",
                        Salary = 90000,
                        HireDate = DateTime.Now.AddMonths(-36),
                        Status = "active",
                        AvatarUrl = ""
                    },
                    new Employee
                    {
                        Id = "104",
                        FirstName = "Sarah",
                        LastName = "Wilson",
                        Email = "sarah.w@company.com",
                        Phone = "555-0104",
                        Department = "Engineering",
                        Position = "Junior Developer",
                        Salary = 65000,
                        HireDate = DateTime.Now.AddMonths(-3),
                        Status = "on-leave",
                        AvatarUrl = ""
                    },
                    new Employee
                    {
                        Id = "105",
                        FirstName = "David",
                        LastName = "Brown",
                        Email = "david.b@company.com",
                        Phone = "555-0105",
                        Department = "Human Resources",
                        Position = "HR Specialist",
                        Salary = 70000,
                        HireDate = DateTime.Now.AddMonths(-12),
                        Status = "active",
                        AvatarUrl = ""
                    }
                };
                context.Employees.AddRange(employees);
                await context.SaveChangesAsync();
            }

            // Seed Attendance
            if (!context.AttendanceRecords.Any())
            {
                var today = DateTime.Today;
                var records = new List<AttendanceRecord>
                {
                    new AttendanceRecord { EmployeeId = "101", Date = today, CheckIn = "09:00", CheckOut = "17:00", Status = "present", HoursWorked = 8 },
                    new AttendanceRecord { EmployeeId = "102", Date = today, CheckIn = "09:15", CheckOut = "17:15", Status = "present", HoursWorked = 8 },
                    new AttendanceRecord { EmployeeId = "103", Date = today, CheckIn = "09:30", CheckOut = "17:30", Status = "late", HoursWorked = 7.5 },
                    new AttendanceRecord { EmployeeId = "104", Date = today, CheckIn = "-", CheckOut = "-", Status = "absent", HoursWorked = 0 },
                    new AttendanceRecord { EmployeeId = "105", Date = today, CheckIn = "09:00", CheckOut = "13:00", Status = "half-day", HoursWorked = 4 }
                };
                context.AttendanceRecords.AddRange(records);
                await context.SaveChangesAsync();
            }

            // Seed Users
            if (!context.Users.Any())
            {
                var adminUser = new User
                {
                    Email = "admin@company.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                    Name = "Admin User",
                    Role = "admin"
                };
                context.Users.Add(adminUser);
                await context.SaveChangesAsync();
            }
        }
    }
}
