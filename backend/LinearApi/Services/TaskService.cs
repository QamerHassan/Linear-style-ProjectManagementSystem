using LinearApi.Data;
using LinearApi.DTOs;
using LinearApi.Models;
using LinearApi.Repositories;
using Microsoft.EntityFrameworkCore;

namespace LinearApi.Services
{
    public class TaskService : ITaskService
    {
        private readonly ITaskRepository _taskRepository;

        public TaskService(ITaskRepository taskRepository)
        {
            _taskRepository = taskRepository ?? throw new ArgumentNullException(nameof(taskRepository));
        }

        public async Task<TaskDto> CreateTaskAsync(CreateTaskRequest request, int userId)
        {
            if (!await _taskRepository.ProjectExistsAsync(request.ProjectId))
                throw new ArgumentException($"Project with ID {request.ProjectId} does not exist.");

            var task = new WorkTask
            {
                Title = request.Title,
                Description = request.Description,
                Priority = request.Priority ?? "Medium",
                // ✅ CRITICAL FIX: Convert DueDate to UTC if provided
                DueDate = request.DueDate?.ToUniversalTime(),
                ProjectId = request.ProjectId,
                AssigneeId = request.AssigneeId,
                CreatedById = userId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
            };

            await _taskRepository.AddAsync(task);
            await _taskRepository.SaveAsync();

            return await MapToDtoAsync(task);
        }

        public async Task<TaskDto> UpdateTaskAsync(int taskId, UpdateTaskRequest request)
        {
            var task = await _taskRepository.GetByIdAsync(taskId)
                       ?? throw new KeyNotFoundException($"Task with ID {taskId} not found.");

            // ✅ CRITICAL: Don't update CreatedAt - it should never change!
            // task.CreatedAt should remain as is from database

            task.Title = request.Title ?? task.Title;
            task.Description = request.Description ?? task.Description;
            task.Priority = request.Priority ?? task.Priority;
            task.Status = request.Status ?? task.Status;
            
            // ✅ CRITICAL FIX: Handle DueDate conversion to UTC
            if (request.DueDate.HasValue)
            {
                task.DueDate = request.DueDate.Value.Kind == DateTimeKind.Utc 
                    ? request.DueDate.Value 
                    : request.DueDate.Value.ToUniversalTime();
            }
            else if (request.DueDate == null && task.DueDate.HasValue)
            {
                // If explicitly setting to null, clear it
                task.DueDate = null;
            }
            
            task.AssigneeId = request.AssigneeId ?? task.AssigneeId;
            
            // ✅ CRITICAL FIX: Always use UtcNow
            task.UpdatedAt = DateTime.UtcNow;
            
            // ✅ CRITICAL: Ensure CreatedAt is UTC (in case it came from DB as Unspecified)
            if (task.CreatedAt.Kind == DateTimeKind.Unspecified)
            {
                task.CreatedAt = DateTime.SpecifyKind(task.CreatedAt, DateTimeKind.Utc);
            }

            await _taskRepository.UpdateAsync(task);
            await _taskRepository.SaveAsync();

            return await MapToDtoAsync(task);
        }

        public async Task<IEnumerable<TaskDto>> GetProjectTasksAsync(int projectId)
        {
            var tasks = await _taskRepository.GetTasksByProjectAsync(projectId);
            return await Task.WhenAll(tasks.Select(MapToDtoAsync));
        }

        public async Task DeleteTaskAsync(int taskId)
        {
            var task = await _taskRepository.GetByIdAsync(taskId)
                       ?? throw new KeyNotFoundException($"Task with ID {taskId} not found.");

            await _taskRepository.DeleteAsync(task);
            await _taskRepository.SaveAsync();
        }

        public async Task<TaskDto> UpdateTaskOrderAsync(int taskId, int order)
        {
            var task = await _taskRepository.GetByIdAsync(taskId)
                       ?? throw new KeyNotFoundException($"Task with ID {taskId} not found.");

            task.Order = order;
            task.UpdatedAt = DateTime.UtcNow;

            await _taskRepository.UpdateAsync(task);
            await _taskRepository.SaveAsync();

            return await MapToDtoAsync(task);
        }

        // Helper method to map WorkTask to TaskDto
        private async Task<TaskDto> MapToDtoAsync(WorkTask task)
        {
            // Load navigation properties
            var taskEntity = await _taskRepository.GetByIdAsync(task.Id);
            if (taskEntity == null) throw new KeyNotFoundException($"Task with ID {task.Id} not found.");

            return new TaskDto
            {
                Id = taskEntity.Id,
                Title = taskEntity.Title,
                Description = taskEntity.Description,
                Status = taskEntity.Status ?? "Todo", // ✅ Changed default from "Open" to "Todo"
                Priority = taskEntity.Priority ?? "Medium",
                DueDate = taskEntity.DueDate,
                Order = taskEntity.Order,
                CreatedAt = taskEntity.CreatedAt,
                UpdatedAt = taskEntity.UpdatedAt,
                Assignee = taskEntity.Assignee != null ? new UserDto
                {
                    Id = taskEntity.Assignee.Id,
                    FirstName = taskEntity.Assignee.FirstName,
                    LastName = taskEntity.Assignee.LastName,
                    Email = taskEntity.Assignee.Email,
                    Avatar = taskEntity.Assignee.Avatar
                } : null,
                CreatedBy = taskEntity.CreatedBy != null ? new UserDto
                {
                    Id = taskEntity.CreatedBy.Id,
                    FirstName = taskEntity.CreatedBy.FirstName,
                    LastName = taskEntity.CreatedBy.LastName,
                    Email = taskEntity.CreatedBy.Email,
                    Avatar = taskEntity.CreatedBy.Avatar
                } : null,
                Comments = taskEntity.Comments?.Select(c => new CommentDto
                {
                    Id = c.Id,
                    Content = c.Content,
                    CreatedAt = c.CreatedAt,
                    User = c.User != null ? new UserDto
                    {
                        Id = c.User.Id,
                        FirstName = c.User.FirstName,
                        LastName = c.User.LastName,
                        Email = c.User.Email,
                        Avatar = c.User.Avatar
                    } : null
                }).ToList() ?? new List<CommentDto>()
            };
        }
    }
}