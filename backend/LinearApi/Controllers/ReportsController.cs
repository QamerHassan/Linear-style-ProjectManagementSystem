using LinearApi.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LinearApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ReportsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReportsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("projects/{projectId}/time-summary")]
        public async Task<ActionResult<ProjectTimeSummaryDto>> GetProjectTimeSummary(int projectId)
        {
          var tasks = await _context.WorkTasks
              .Where(t => t.ProjectId == projectId)
              .Include(t => t.TimeEntries)
              .Include(t => t.Assignee)
              .ToListAsync();

          var taskSummaries = tasks.Select(t => new TaskTimeSummaryDto
          {
              TaskId = t.Id,
              Title = t.Title ?? string.Empty,
              TotalHours = t.TimeEntries.Sum(te => te.Hours)
          }).ToList();

          var timeByUser = tasks
              .SelectMany(t => t.TimeEntries)
              .GroupBy(te => te.UserId)
              .Select(g => new UserTimeSummaryDto
              {
                  UserId = g.Key,
                  TotalHours = g.Sum(te => te.Hours)
              })
              .ToList();

          var totalProjectHours = taskSummaries.Sum(ts => ts.TotalHours);

          var result = new ProjectTimeSummaryDto
          {
              ProjectId = projectId,
              TotalHours = totalProjectHours,
              Tasks = taskSummaries,
              Users = timeByUser
          };

          return Ok(result);
        }
    }

    public class ProjectTimeSummaryDto
    {
        public int ProjectId { get; set; }
        public decimal TotalHours { get; set; }
        public List<TaskTimeSummaryDto> Tasks { get; set; } = new();
        public List<UserTimeSummaryDto> Users { get; set; } = new();
    }

    public class TaskTimeSummaryDto
    {
        public int TaskId { get; set; }
        public string Title { get; set; } = string.Empty;
        public decimal TotalHours { get; set; }
    }

    public class UserTimeSummaryDto
    {
        public int UserId { get; set; }
        public decimal TotalHours { get; set; }
    }
}


