namespace LinearApi.DTOs
{
    public class CreateTeamRequest
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
    }

    public class TeamDto
    {
        public int Id { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public UserDto? Owner { get; set; }
        public List<UserDto>? Members { get; set; }
    }

    public class AddTeamMemberRequest
    {
        public string? Email { get; set; }
        public string Role { get; set; } = "Member";
    }
}
