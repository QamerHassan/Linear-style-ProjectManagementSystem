using LinearApi.Data;
using LinearApi.Models;
using Microsoft.EntityFrameworkCore;

namespace LinearApi.Repositories
{
    public class TaskRepository : Repository<WorkTask>, ITaskRepository
    {
        private readonly ApplicationDbContext _dbContext;

        public TaskRepository(ApplicationDbContext context) : base(context)
        {
            _dbContext = context ?? throw new ArgumentNullException(nameof(context));
        }

        public async Task<IEnumerable<WorkTask>> GetTasksByProjectAsync(int projectId)
        {
            return await _dbContext.WorkTasks
                .Where(t => t.ProjectId == projectId)
                .Include(t => t.Assignee)
                .Include(t => t.CreatedBy)
                .Include(t => t.Comments)
                .OrderBy(t => t.Order)
                .ToListAsync();
        }

        public async Task<IEnumerable<WorkTask>> GetTasksByStatusAsync(string status)
        {
            return await _dbContext.WorkTasks
                .Where(t => t.Status == status)
                .Include(t => t.Assignee)
                .ToListAsync();
        }

        public async Task<IEnumerable<WorkTask>> GetTasksByAssigneeAsync(int assigneeId)
        {
            return await _dbContext.WorkTasks
                .Where(t => t.AssigneeId == assigneeId)
                .Include(t => t.Project)
                .ToListAsync();
        }

        public async Task<bool> ProjectExistsAsync(int projectId)
        {
            return await _dbContext.Projects.AnyAsync(p => p.Id == projectId);
        }

        public async Task<bool> UserExistsAsync(int userId)
        {
            return await _dbContext.Users.AnyAsync(u => u.Id == userId);
        }
    }
}
