using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LinearApi.Models
{
    [Table("Tasks")]
    public class WorkTask
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int ProjectId { get; set; }

        [ForeignKey(nameof(ProjectId))]
        public Project? Project { get; set; }

        [Required]
        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        // ✅ FIX: Changed default from "Open" to "Todo"
        // Frontend expects: "Todo", "InProgress", "Done", "Cancelled"
        public string Status { get; set; } = "Todo";
        
        public string Priority { get; set; } = "Medium";

        public int? AssigneeId { get; set; }

        [ForeignKey(nameof(AssigneeId))]
        public User? Assignee { get; set; }

        [Required]
        public int CreatedById { get; set; }

        [ForeignKey(nameof(CreatedById))]
        public User? CreatedBy { get; set; }

        public DateTime? DueDate { get; set; }

        public int Order { get; set; } = 0;

        // ✅ CRITICAL FIX: Always use UtcNow for PostgreSQL
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<Comment> Comments { get; set; } = new List<Comment>();
        public ICollection<TimeEntry> TimeEntries { get; set; } = new List<TimeEntry>();
    }
}