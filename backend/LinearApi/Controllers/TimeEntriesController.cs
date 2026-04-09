using LinearApi.Data;
using LinearApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace LinearApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TimeEntriesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TimeEntriesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPost("start")]
        public async Task<ActionResult<TimeEntry>> Start([FromBody] StartTimeEntryRequest request)
        {
            try
            {
                var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

                // ✅ Validate task exists before creating a time entry
                var taskExists = await _context.WorkTasks
                    .AnyAsync(t => t.Id == request.TaskId);

                if (!taskExists)
                {
                    return NotFound(new { message = $"Task with ID {request.TaskId} was not found." });
                }

                // Close any running entry for this user
                var existing = await _context.TimeEntries
                    .Where(te => te.UserId == userId && te.EndTime == null)
                    .FirstOrDefaultAsync();

                if (existing != null)
                {
                    existing.EndTime = DateTime.UtcNow;
                    existing.Hours = (decimal)(existing.EndTime.Value - existing.StartTime).TotalHours;
                }

                var entry = new TimeEntry
                {
                    WorkTaskId = request.TaskId,
                    UserId = userId,
                    StartTime = DateTime.UtcNow,
                    Date = DateTime.UtcNow.Date
                };

                _context.TimeEntries.Add(entry);
                await _context.SaveChangesAsync();

                return Ok(entry);
            }
            catch (Exception ex)
            {
                // ✅ Avoid raw 500 – surface a clear error to the client
                return BadRequest(new { message = $"Unable to start time entry: {ex.Message}" });
            }
        }

        [HttpPost("stop")]
        public async Task<ActionResult<TimeEntry>> Stop([FromBody] StopTimeEntryRequest request)
        {
            try
            {
                var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

                var entry = await _context.TimeEntries
                    .Where(te => te.UserId == userId && te.WorkTaskId == request.TaskId && te.EndTime == null)
                    .OrderByDescending(te => te.StartTime)
                    .FirstOrDefaultAsync();

                if (entry == null)
                {
                    return NotFound(new { message = "No active time entry found for this task." });
                }

                entry.EndTime = DateTime.UtcNow;
                entry.Hours = (decimal)(entry.EndTime.Value - entry.StartTime).TotalHours;

                await _context.SaveChangesAsync();

                return Ok(entry);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Unable to stop time entry: {ex.Message}" });
            }
        }

        [HttpGet("tasks/{taskId}/total")]
        public async Task<ActionResult<TimeSummaryDto>> GetTaskTotal(int taskId)
        {
            var totalHours = await _context.TimeEntries
                .Where(te => te.WorkTaskId == taskId)
                .SumAsync(te => te.Hours);

            return Ok(new TimeSummaryDto
            {
                TaskId = taskId,
                TotalHours = totalHours
            });
        }
    }

    public class StartTimeEntryRequest
    {
        public int TaskId { get; set; }
    }

    public class StopTimeEntryRequest
    {
        public int TaskId { get; set; }
    }

    public class TimeSummaryDto
    {
        public int TaskId { get; set; }
        public decimal TotalHours { get; set; }
    }
}


