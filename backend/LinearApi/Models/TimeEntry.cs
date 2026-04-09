using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace LinearApi.Models
{
    [Table("TimeEntries")]  // ← ADD THIS
    public class TimeEntry
    {
        public int Id { get; set; }
        
        [Column("TaskId")]  // ← ADD THIS - maps WorkTaskId to TaskId column
        public int WorkTaskId { get; set; }
        
        public int UserId { get; set; }
        public decimal Hours { get; set; }
        public DateTime Date { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime? EndTime { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public WorkTask? WorkTask { get; set; }
        public User? User { get; set; }
    }
}