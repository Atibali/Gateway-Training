using System.ComponentModel.DataAnnotations;

namespace ProductApi.Models;

public class ProductReview
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    [Range(1, 5)]
    public int Rating { get; set; }

    [StringLength(500)]
    public string Comment { get; set; } = "";

    public Product Product { get; set; } = null!;
}
