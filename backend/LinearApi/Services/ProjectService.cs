using LinearApi.DTOs;
using LinearApi.Models;
using LinearApi.Repositories;

namespace LinearApi.Services
{
    public class ProjectService : IProjectService
    {
        private readonly IRepository<Project> _projectRepository;
        private readonly IRepository<Team> _teamRepository;

        public ProjectService(IRepository<Project> projectRepository, IRepository<Team> teamRepository)
        {
            _projectRepository = projectRepository;
            _teamRepository = teamRepository;
        }

        public async Task<ProjectDto> CreateProjectAsync(int teamId, CreateProjectRequest request, int userId)
        {
            // ✅ Generate unique key
            string projectKey = request.Key ?? GenerateUniqueKey(request.Name ?? "PROJECT");
            
            // ✅ Check if key already exists and regenerate if needed
            int attempts = 0;
            while (await KeyExistsAsync(projectKey) && attempts < 10)
            {
                projectKey = GenerateUniqueKey(request.Name ?? "PROJECT");
                attempts++;
            }

            if (await KeyExistsAsync(projectKey))
            {
                throw new Exception("Unable to generate unique project key. Please try again.");
            }

            var project = new Project
            {
                TeamId = teamId,
                Name = request.Name,
                Description = request.Description,
                Key = projectKey,
                CreatedById = userId
            };

            await _projectRepository.AddAsync(project);
            await _projectRepository.SaveAsync();

            return new ProjectDto
            {
                Id = project.Id,
                Name = project.Name,
                Description = project.Description,
                Key = project.Key,
                Status = project.Status,
                CreatedBy = null,
                TaskCount = 0
            };
        }

        public async Task<IEnumerable<ProjectDto>> GetTeamProjectsAsync(int teamId)
        {
            var projects = await _projectRepository.FindAsync(p => p.TeamId == teamId);
            return projects.Select(p => new ProjectDto
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                Key = p.Key,
                Status = p.Status,
                TaskCount = p.WorkTasks?.Count ?? 0,
                CreatedBy = null
            }).ToList();
        }

        public async Task<ProjectDto> GetProjectAsync(int projectId)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);
            if (project == null) throw new Exception("Project not found");

            return new ProjectDto
            {
                Id = project.Id,
                Name = project.Name,
                Description = project.Description,
                Key = project.Key,
                Status = project.Status,
                TaskCount = project.WorkTasks?.Count ?? 0,
                CreatedBy = null
            };
        }

        public async Task DeleteProjectAsync(int projectId)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);
            if (project == null) throw new Exception("Project not found");

            await _projectRepository.DeleteAsync(project);
        }

        // ✅ Helper method to generate unique key
        private string GenerateUniqueKey(string name)
        {
            // Take first 3-5 characters from name (uppercase, alphanumeric only)
            var cleaned = new string(name.ToUpper()
                .Where(char.IsLetterOrDigit)
                .Take(5)
                .ToArray());

            if (string.IsNullOrEmpty(cleaned))
            {
                cleaned = "PROJ";
            }

            // Add random suffix for uniqueness
            var random = new Random();
            var suffix = random.Next(100, 999).ToString();

            return $"{cleaned}{suffix}";
        }

        // ✅ Helper method to check if key exists
        private async Task<bool> KeyExistsAsync(string key)
        {
            var existing = await _projectRepository.FindAsync(p => p.Key == key);
            return existing.Any();
        }
    }
}