using LinearApi.Data;
using LinearApi.DTOs;
using LinearApi.Models;
using LinearApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace LinearApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TeamsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailSender _emailSender;

        public TeamsController(ApplicationDbContext context, IEmailSender emailSender)
        {
            _context = context;
            _emailSender = emailSender;
        }

        [HttpGet("current")]
        public async Task<ActionResult<TeamDto>> GetCurrentTeam()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var team = await _context.Teams
                .Include(t => t.Owner)
                .Include(t => t.Members)
                    .ThenInclude(tm => tm.User)
                .FirstOrDefaultAsync(t => t.OwnerId == userId || t.Members.Any(m => m.UserId == userId));

            if (team == null)
            {
                return NotFound(new { message = "Team not found" });
            }

            var dto = new TeamDto
            {
                Id = team.Id,
                Name = team.Name,
                Description = team.Description,
                Owner = team.Owner != null ? new UserDto
                {
                    Id = team.Owner.Id,
                    Email = team.Owner.Email,
                    FirstName = team.Owner.FirstName,
                    LastName = team.Owner.LastName,
                    Avatar = team.Owner.Avatar
                } : null,
                Members = team.Members
                    .Select(m => m.User)
                    .Where(u => u != null)
                    .Select(u => new UserDto
                    {
                        Id = u!.Id,
                        Email = u.Email,
                        FirstName = u.FirstName,
                        LastName = u.LastName,
                        Avatar = u.Avatar
                    })
                    .ToList()
            };

            return Ok(dto);
        }

        [HttpPost("{teamId}/members")]
        public async Task<ActionResult<TeamDto>> AddMember(int teamId, [FromBody] AddTeamMemberRequest request)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var team = await _context.Teams
                .Include(t => t.Members)
                .FirstOrDefaultAsync(t => t.Id == teamId);

            if (team == null)
            {
                return NotFound(new { message = "Team not found" });
            }

            if (team.OwnerId != userId)
            {
                return Forbid();
            }

            if (string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new { message = "Email is required" });
            }

            // Try to find existing user by email
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);

            // If user doesn't exist yet, create a lightweight account so they can appear as a teammate
            if (user == null)
            {
                user = new User
                {
                    Email = request.Email,
                    FirstName = "",
                    LastName = "",
                    Avatar = "",
                    // PasswordHash left null/empty – they will need to register properly to log in
                    PasswordHash = ""
                };

                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }

            var exists = await _context.TeamMembers.AnyAsync(tm => tm.TeamId == teamId && tm.UserId == user.Id);
            if (exists)
            {
                return BadRequest(new { message = "User is already a team member" });
            }

            var member = new TeamMember
            {
                TeamId = teamId,
                UserId = user.Id,
                Role = request.Role
            };

            _context.TeamMembers.Add(member);
            await _context.SaveChangesAsync();

            // Fire-and-forget invite email (don't fail request if email sending fails)
            _ = Task.Run(async () =>
            {
                try
                {
                    var subject = $"You're invited to join team \"{team.Name}\" on ProjectFlow";
                    var appUrl = _context.Database.GetDbConnection().Database; // placeholder, use frontend URL from config
                    var body = $@"
                        <p>Hi,</p>
                        <p>You have been invited to join the team <strong>{team.Name}</strong> on ProjectFlow.</p>
                        <p>Sign in or create an account using this email to access the workspace.</p>
                        <p>Open the app: <a href=""http://localhost:3000/auth"">http://localhost:3000/auth</a></p>
                        <p>— ProjectFlow</p>";

                    await _emailSender.SendAsync(request.Email!, subject, body);
                }
                catch
                {
                    // Ignore email errors
                }
            });

            return await GetCurrentTeam();
        }

        [HttpDelete("{teamId}/members/{memberId}")]
        public async Task<IActionResult> RemoveMember(int teamId, int memberId)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var team = await _context.Teams.FirstOrDefaultAsync(t => t.Id == teamId);
            if (team == null)
            {
                return NotFound(new { message = "Team not found" });
            }

            if (team.OwnerId != userId)
            {
                return Forbid();
            }

            var member = await _context.TeamMembers
                .FirstOrDefaultAsync(tm => tm.TeamId == teamId && tm.UserId == memberId);

            if (member == null)
            {
                return NotFound(new { message = "Team member not found" });
            }

            _context.TeamMembers.Remove(member);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}


