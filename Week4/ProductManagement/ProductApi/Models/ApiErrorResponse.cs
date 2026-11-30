namespace ProductApi.Models;

public class ApiErrorResponse
{
    public string Message { get; set; } = "";

    public string TraceId { get; set; } = "";
}