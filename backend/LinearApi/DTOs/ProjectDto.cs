namespace LinearApi.DTOs
{
    public class CreateProjectRequest
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? Key { get; set; }
    }

    public class ProjectDto
    {
        public int Id { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? Key { get; set; }
        public string? Status { get; set; }
        public UserDto? CreatedBy { get; set; }
        public int TaskCount { get; set; }
    }
}
