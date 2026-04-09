using LinearApi.Data;
using LinearApi.DTOs;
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
    public class CommentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CommentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // POST: api/Comments
        [HttpPost]
        public async Task<ActionResult<CommentDto>> Create([FromBody] CreateCommentRequest request)
        {
            try
            {
                var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

                // Ensure task exists
                var task = await _context.WorkTasks
                    .Include(t => t.Project)
                    .FirstOrDefaultAsync(t => t.Id == request.TaskId);

                if (task == null)
                {
                    return NotFound(new { message = $"Task with ID {request.TaskId} was not found." });
                }

                // Ensure user exists
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return Unauthorized(new { message = "User not found." });
                }

                var comment = new Comment
                {
                    WorkTaskId = task.Id,
                    UserId = userId,
                    Content = request.Content,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _context.Comments.Add(comment);
                await _context.SaveChangesAsync();

                // Load navigation properties
                await _context.Entry(comment).Reference(c => c.User).LoadAsync();

                var dto = new CommentDto
                {
                    Id = comment.Id,
                    Content = comment.Content ?? string.Empty,
                    CreatedAt = comment.CreatedAt,
                    User = new UserDto
                    {
                        Id = user.Id,
                        FirstName = user.FirstName,
                        LastName = user.LastName,
                        Email = user.Email,
                        Avatar = user.Avatar
                    }
                };

                return Ok(dto);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }

    public class CreateCommentRequest
    {
        public int TaskId { get; set; }
        public string Content { get; set; } = string.Empty;
    }
}


