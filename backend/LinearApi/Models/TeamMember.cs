using System;

namespace LinearApi.Models
{
    public class TeamMember
    {
        public int Id { get; set; }
        public int TeamId { get; set; }
        public int UserId { get; set; }
        public string Role { get; set; } = "Member";
        public DateTime JoinedAt { get; set; } = DateTime.UtcNow;

        public Team? Team { get; set; }
        public User? User { get; set; }
    }
}
