using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRModule.API.Models
{
    public class AttendanceRecord
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        [Required]
        public string EmployeeId { get; set; } = string.Empty;

        public DateTime Date { get; set; }

        public string CheckIn { get; set; } = string.Empty;

        public string CheckOut { get; set; } = string.Empty;

        public string Status { get; set; } = string.Empty; // present, absent, late, half-day

        public double HoursWorked { get; set; }
    }
}
