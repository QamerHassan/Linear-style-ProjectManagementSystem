using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

namespace LinearApi.Models
{
    [Table("Projects")]  // ← ADD THIS
    public class Project
    {
        public int Id { get; set; }
        public int TeamId { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? Key { get; set; }
        public string Status { get; set; } = "Active";
        public int CreatedById { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public Team? Team { get; set; }
        public User? CreatedBy { get; set; }
        public ICollection<WorkTask> WorkTasks { get; set; } = new List<WorkTask>();
    }
}