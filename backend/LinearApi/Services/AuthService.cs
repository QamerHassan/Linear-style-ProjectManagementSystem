using LinearApi.Data;
using LinearApi.DTOs;
using LinearApi.Models;
using LinearApi.Repositories;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Cryptography;
using System.Text;

namespace LinearApi.Services
{
    public class AuthService : IAuthService
    {
        private readonly IRepository<User> _userRepository;
        private readonly IRepository<Team> _teamRepository;
        private readonly IRepository<TeamMember> _teamMemberRepository;
        private readonly IConfiguration _configuration;

        public AuthService(
            IRepository<User> userRepository,
            IRepository<Team> teamRepository,
            IRepository<TeamMember> teamMemberRepository,
            IConfiguration configuration)
        {
            _userRepository = userRepository;
            _teamRepository = teamRepository;
            _teamMemberRepository = teamMemberRepository;
            _configuration = configuration;
        }

        public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
        {
            var existingUsers = await _userRepository.FindAsync(u => u.Email == request.Email);
            if (existingUsers.Any())
                throw new Exception("User with this email already exists");

            var user = new User
            {
                Email = request.Email,
                FirstName = request.FirstName ?? "",
                LastName = request.LastName ?? "",
                PasswordHash = HashPassword(request.Password),
                Avatar = ""
            };

            await _userRepository.AddAsync(user);
            await _userRepository.SaveAsync();

            // Create a default team for this user on signup
            var teamName = string.IsNullOrWhiteSpace(request.TeamName)
                ? $"{user.FirstName}'s Team"
                : request.TeamName;

            var team = new Team
            {
                Name = teamName,
                Description = null,
                OwnerId = user.Id
            };

            await _teamRepository.AddAsync(team);
            await _teamRepository.SaveAsync();

            var membership = new TeamMember
            {
                TeamId = team.Id,
                UserId = user.Id,
                Role = "Owner"
            };

            await _teamMemberRepository.AddAsync(membership);
            await _teamMemberRepository.SaveAsync();

            return new AuthResponse
            {
                Id = user.Id,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Token = GenerateToken(user, team.Id),
                TeamId = team.Id,
                TeamName = team.Name
            };
        }

        public async Task<AuthResponse> LoginAsync(LoginRequest request)
        {
            var existingUsers = await _userRepository.FindAsync(u => u.Email == request.Email);
            var user = existingUsers.FirstOrDefault();
            
            if (user == null || !VerifyPassword(request.Password, user.PasswordHash))
                throw new Exception("Invalid email or password");

            // Try to find a team for this user (owner or member). Fallback to 0/empty if none.
            var ownedTeams = await _teamRepository.FindAsync(t => t.OwnerId == user.Id);
            var memberships = await _teamMemberRepository.FindAsync(tm => tm.UserId == user.Id);

            var teamId = ownedTeams.FirstOrDefault()?.Id
                         ?? memberships.FirstOrDefault()?.TeamId
                         ?? 0;

            var teamName = ownedTeams.FirstOrDefault()?.Name;

            return new AuthResponse
            {
                Id = user.Id,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Token = GenerateToken(user, teamId),
                TeamId = teamId,
                TeamName = teamName
            };
        }

        private string HashPassword(string password)
        {
            using (var sha256 = SHA256.Create())
            {
                var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashedBytes);
            }
        }

        private bool VerifyPassword(string password, string hash)
        {
            var hashOfInput = HashPassword(password);
            return hashOfInput == hash;
        }

        private string GenerateToken(User user, int teamId)
        {
            var jwtKey = _configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key not configured");
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.NameIdentifier, user.Id.ToString()),
                new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.Email, user.Email ?? string.Empty),
                new System.Security.Claims.Claim("teamId", teamId.ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(24),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
