using LinearApi.DTOs;

namespace LinearApi.Services
{
    public interface IProjectService
    {
        Task<ProjectDto> CreateProjectAsync(int teamId, CreateProjectRequest request, int userId);
        Task<IEnumerable<ProjectDto>> GetTeamProjectsAsync(int teamId);
        Task<ProjectDto> GetProjectAsync(int projectId);
        Task DeleteProjectAsync(int projectId);
    }
}
