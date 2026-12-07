namespace ProductApi.DTOs;

public class ProductReviewSummary
{
    public int ProductId { get; set; }
    public string ProductName { get; set; } = "";
    public int ReviewCount { get; set; }
}
