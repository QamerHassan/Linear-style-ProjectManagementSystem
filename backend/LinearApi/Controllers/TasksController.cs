using LinearApi.DTOs;
using LinearApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LinearApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TasksController : ControllerBase
    {
        private readonly ITaskService _taskService;

        public TasksController(ITaskService taskService)
        {
            _taskService = taskService;
        }

        [HttpPost]
        public async Task<ActionResult<TaskDto>> CreateTask([FromBody] CreateTaskRequest request)
        {
            try
            {
                var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
                var task = await _taskService.CreateTaskAsync(request, userId);
                return CreatedAtAction(nameof(GetProjectTasks), new { projectId = request.ProjectId }, task);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{taskId}")]
        public async Task<ActionResult<TaskDto>> UpdateTask(int taskId, [FromBody] UpdateTaskRequest request)
        {
            try
            {
                var task = await _taskService.UpdateTaskAsync(taskId, request);
                return Ok(task);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("projects/{projectId}")]
        public async Task<ActionResult<IEnumerable<TaskDto>>> GetProjectTasks(int projectId)
        {
            try
            {
                var tasks = await _taskService.GetProjectTasksAsync(projectId);
                return Ok(tasks);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{taskId}")]
        public async Task<IActionResult> DeleteTask(int taskId)
        {
            try
            {
                await _taskService.DeleteTaskAsync(taskId);
                return NoContent();
            }
            catch (Exception ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [HttpPut("{taskId}/order")]
        public async Task<ActionResult<TaskDto>> UpdateTaskOrder(int taskId, [FromBody] UpdateOrderRequest request)
        {
            try
            {
                var task = await _taskService.UpdateTaskOrderAsync(taskId, request.Order);
                return Ok(task);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }

    public class UpdateOrderRequest
    {
        public int Order { get; set; }
    }
}
