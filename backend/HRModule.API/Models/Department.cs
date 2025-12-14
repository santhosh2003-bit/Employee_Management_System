using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRModule.API.Models
{
    public class Department
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        [Required]
        public string Name { get; set; } = string.Empty;

        public string ManagerId { get; set; } = string.Empty;

        [NotMapped]
        public int EmployeeCount { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Budget { get; set; }
    }
}
