using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace LinearApi.Models
{
    [Table("Comments")]  // ← ADD THIS
    public class Comment
    {
        public int Id { get; set; }
        
        [Column("TaskId")]  // ← ADD THIS - maps WorkTaskId to TaskId column
        public int WorkTaskId { get; set; }
        
        public int UserId { get; set; }
        public string? Content { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public WorkTask? WorkTask { get; set; }
        public User? User { get; set; }
    }
}