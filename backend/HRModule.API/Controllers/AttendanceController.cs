using HRModule.API.Data;
using HRModule.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HRModule.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class AttendanceController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AttendanceController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/attendance?date=2023-10-25
        [HttpGet]
        public async Task<ActionResult<IEnumerable<HRModule.API.DTOs.AttendanceDto>>> GetAttendance(DateTime? date)
        {
            var targetDate = date.HasValue ? date.Value.Date : DateTime.Today;

            var records = await (from emp in _context.Employees
                                 join att in _context.AttendanceRecords.Where(a => a.Date.Date == targetDate)
                                 on emp.Id equals att.EmployeeId into attGroup
                                 from subAtt in attGroup.DefaultIfEmpty()
                                 select new HRModule.API.DTOs.AttendanceDto
                                 {
                                     Id = subAtt != null ? subAtt.Id : null,
                                     EmployeeId = emp.Id,
                                     EmployeeName = emp.FirstName + " " + emp.LastName,
                                     EmployeePosition = emp.Position,
                                     EmployeeDepartment = emp.Department,
                                     EmployeeAvatar = emp.AvatarUrl,
                                     Date = targetDate.ToString("yyyy-MM-dd"),
                                     CheckIn = subAtt != null ? subAtt.CheckIn : "-",
                                     CheckOut = subAtt != null ? subAtt.CheckOut : "-",
                                     Status = subAtt != null ? subAtt.Status : "absent", // Default to absent if no record
                                     HoursWorked = subAtt != null ? subAtt.HoursWorked : 0
                                 }).ToListAsync();

            return records;
        }

        // GET: api/attendance/history?employeeId=xxx&startDate=yyyy-mm-dd&endDate=yyyy-mm-dd
        [HttpGet("history")]
        public async Task<ActionResult<IEnumerable<HRModule.API.DTOs.AttendanceDto>>> GetAttendanceHistory(string? employeeId, DateTime? startDate, DateTime? endDate)
        {
            var query = _context.AttendanceRecords.AsQueryable();

            if (!string.IsNullOrEmpty(employeeId))
            {
                query = query.Where(a => a.EmployeeId == employeeId);
            }

            if (startDate.HasValue)
            {
                query = query.Where(a => a.Date >= startDate.Value.Date);
            }

            if (endDate.HasValue)
            {
                query = query.Where(a => a.Date <= endDate.Value.Date);
            }

            var rawRecords = await query
                .Join(_context.Employees,
                    a => a.EmployeeId,
                    e => e.Id,
                    (a, e) => new 
                    {
                        a.Id,
                        a.EmployeeId,
                        EmployeeName = e.FirstName + " " + e.LastName,
                        EmployeePosition = e.Position,
                        EmployeeDepartment = e.Department,
                        a.Date,
                        a.CheckIn,
                        a.CheckOut,
                        a.Status,
                        a.HoursWorked
                    })
                .OrderByDescending(x => x.Date)
                .ToListAsync();

            var records = rawRecords.Select(r => new HRModule.API.DTOs.AttendanceDto
            {
                Id = r.Id,
                EmployeeId = r.EmployeeId,
                EmployeeName = r.EmployeeName,
                EmployeePosition = r.EmployeePosition,
                EmployeeDepartment = r.EmployeeDepartment,
                Date = r.Date.ToString("yyyy-MM-dd"),
                CheckIn = r.CheckIn,
                CheckOut = r.CheckOut,
                Status = r.Status,
                HoursWorked = r.HoursWorked
            }).ToList();

            return records;
        }

        // POST: api/attendance
        [HttpPost]
        public async Task<ActionResult<AttendanceRecord>> CreateAttendance(AttendanceRecord record)
        {
            if (string.IsNullOrEmpty(record.Id))
            {
                record.Id = Guid.NewGuid().ToString();
            }
            
            _context.AttendanceRecords.Add(record);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetAttendanceRecord", new { id = record.Id }, record);
        }

        // GET: api/attendance/5
        [HttpGet("{id}")]
        public async Task<ActionResult<AttendanceRecord>> GetAttendanceRecord(string id)
        {
            var attendanceRecord = await _context.AttendanceRecords.FindAsync(id);

            if (attendanceRecord == null)
            {
                return NotFound();
            }

            return attendanceRecord;
        }
        // PUT: api/attendance/5
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAttendance(string id, AttendanceRecord record)
        {
            if (id != record.Id)
            {
                return BadRequest();
            }

            var existingRecord = await _context.AttendanceRecords.FindAsync(id);
            if (existingRecord == null)
            {
                return NotFound();
            }

            // Update fields
            existingRecord.Status = record.Status;
            existingRecord.CheckIn = record.CheckIn;
            existingRecord.CheckOut = record.CheckOut;
            existingRecord.HoursWorked = record.HoursWorked;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!AttendanceRecordExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        private bool AttendanceRecordExists(string id)
        {
            return _context.AttendanceRecords.Any(e => e.Id == id);
        }
    }
}
