using HRModule.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HRModule.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            // 1. Hiring Trend (Last 12 months)
            // Group employees by hire date month
            var today = DateTime.Today;
            var hiringTrendData = new List<object>();

            for (int i = 11; i >= 0; i--)
            {
                var monthDate = today.AddMonths(-i);
                var monthStart = new DateTime(monthDate.Year, monthDate.Month, 1);
                var monthEnd = monthStart.AddMonths(1).AddDays(-1);

                var count = await _context.Employees
                    .CountAsync(e => e.HireDate >= monthStart && e.HireDate <= monthEnd);

                hiringTrendData.Add(new 
                { 
                    month = monthStart.ToString("MMM"), 
                    hires = count 
                });
            }

            // 2. Department Growth (Current Snapshot)
            var departments = await _context.Departments.ToListAsync();
            var departmnentGrowthData = new List<object>();

            foreach(var dept in departments)
            {
                var count = await _context.Employees.CountAsync(e => e.Department == dept.Name);
                departmnentGrowthData.Add(new
                {
                    name = dept.Name,
                    employees = count,
                    budget = dept.Budget / 1000 // scaling as per frontend mock
                });
            }

            // 3. Attendance Stats (Strictly Today)
            var targetDate = DateTime.Today;

            // Get total active employees
            var totalEmployees = await _context.Employees.CountAsync();
            
            // Get attendance records for today ONLY for current employees
            var attendanceRecords = await (from a in _context.AttendanceRecords
                                           join e in _context.Employees on a.EmployeeId equals e.Id
                                           where a.Date.Date == targetDate
                                           select a).ToListAsync();

            var presentCount = attendanceRecords.Count(a => a.Status == "present");
            var lateCount = attendanceRecords.Count(a => a.Status == "late");
            var halfDayCount = attendanceRecords.Count(a => a.Status == "half-day");
            var explicitAbsent = attendanceRecords.Count(a => a.Status == "absent");

            // Implicit absent = Total Employees - Total Records Found
            var implicitAbsent = totalEmployees - attendanceRecords.Count;
            // Total Absent = Explicit + Implicit
            var totalAbsent = explicitAbsent + (implicitAbsent > 0 ? implicitAbsent : 0);

            var attendanceStats = new
            {
                present = presentCount,
                late = lateCount,
                absent = totalAbsent,
                halfDay = halfDayCount
            };

            return Ok(new
            {
                hiringTrend = hiringTrendData,
                departmentGrowth = departmnentGrowthData,
                attendance = attendanceStats
            });
        }
    }
}
