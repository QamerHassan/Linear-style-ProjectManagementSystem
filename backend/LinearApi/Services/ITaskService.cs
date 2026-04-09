using LinearApi.DTOs;

namespace LinearApi.Services
{
    public interface ITaskService
    {
        /// <summary>
        /// Creates a new task under a project.
        /// </summary>
        /// <param name="request">Task creation request data.</param>
        /// <param name="userId">ID of the user creating the task.</param>
        /// <returns>The created task as TaskDto.</returns>
        Task<TaskDto> CreateTaskAsync(CreateTaskRequest request, int userId);

        /// <summary>
        /// Updates an existing task.
        /// </summary>
        /// <param name="taskId">ID of the task to update.</param>
        /// <param name="request">Update request data.</param>
        /// <returns>The updated task as TaskDto.</returns>
        Task<TaskDto> UpdateTaskAsync(int taskId, UpdateTaskRequest request);

        /// <summary>
        /// Retrieves all tasks for a given project.
        /// </summary>
        /// <param name="projectId">ID of the project.</param>
        /// <returns>List of tasks as TaskDto.</returns>
        Task<IEnumerable<TaskDto>> GetProjectTasksAsync(int projectId);

        /// <summary>
        /// Deletes a task by ID.
        /// </summary>
        /// <param name="taskId">ID of the task to delete.</param>
        Task DeleteTaskAsync(int taskId);

        /// <summary>
        /// Updates the order of a task.
        /// </summary>
        /// <param name="taskId">ID of the task.</param>
        /// <param name="order">New order value.</param>
        /// <returns>The updated task as TaskDto.</returns>
        Task<TaskDto> UpdateTaskOrderAsync(int taskId, int order);
    }
}
