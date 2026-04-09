using LinearApi.Models;

namespace LinearApi.Repositories
{
    public interface ITaskRepository : IRepository<WorkTask>
    {
        Task<IEnumerable<WorkTask>> GetTasksByProjectAsync(int projectId);
        Task<IEnumerable<WorkTask>> GetTasksByStatusAsync(string status);
        Task<IEnumerable<WorkTask>> GetTasksByAssigneeAsync(int assigneeId);

        Task<bool> ProjectExistsAsync(int projectId);
        Task<bool> UserExistsAsync(int userId);
    }
}
