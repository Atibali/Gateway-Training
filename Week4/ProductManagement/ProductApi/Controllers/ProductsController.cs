using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;
using FluentValidation;
using ProductApi.DTOs;
using ProductApi.Models;
using Microsoft.Extensions.Logging;
using ProductApi.Services;

namespace ProductApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
[EnableRateLimiting("ProductApi")]
public class ProductsController : ControllerBase
{
    private readonly ProductService _service;
    private readonly ILogger<ProductsController> _logger;
    private readonly IValidator<Product> _validator;

    public ProductsController(ProductService service,ILogger<ProductsController> logger,IValidator<Product> validator)
    {
        _service = service;
        _logger = logger;
        _validator = validator;
    }

    // GET: api/products
    [Authorize(Roles = "ProductReader,ProductWriter")]
    [HttpGet]
    public ActionResult<IReadOnlyList<ProductResponse>> GetProducts()
    {
        _logger.LogInformation(
            "Fetching all products");
        return Ok(_service.GetProducts().Select(ToResponse).ToArray());
    }

    [Authorize(Roles = "ProductReader,ProductWriter")]
    [HttpGet("review-summary")]
    public ActionResult<IReadOnlyList<ProductReviewSummary>> GetReviewSummaries()
    {
        return Ok(_service.GetReviewSummaries());
    }

    // GET: api/products/1
    [Authorize(Roles = "ProductReader,ProductWriter")]
    [HttpGet("{id}")]
    public ActionResult<ProductResponse> GetProduct(int id)
    {
        _logger.LogInformation("Fetching product with ID {ProductId}", id);
        var product = _service.GetProduct(id);

        if (product == null)
        {
            _logger.LogWarning("Product with ID {ProductId} was not found", id);
            return NotFound();
        }

        return Ok(ToResponse(product));
    }

    // POST: api/products
    [Authorize(Roles = "ProductWriter")]
    [HttpPost]
    public ActionResult<ProductResponse> CreateProduct(CreateProductRequest request)
    {
        try
        {
            var created = _service.AddProduct(new Product
            {
                Name = request.Name,
                Price = request.Price,
                Stock = request.Stock
            });
            var response = ToResponse(created);
            return CreatedAtAction(nameof(GetProduct), new { id = created.Id }, response);
        }
        catch (DuplicateProductNameException)
        {
            return Conflict();
        }
    }

    // PUT: api/products/1
    [Authorize(Roles = "ProductWriter")]
    [HttpPut("{id}")]
    public ActionResult<ProductResponse> UpdateProduct(int id, UpdateProductRequest request)
    {
        try
        {
            var updated = _service.UpdateProduct(id, new Product
            {
                Name = request.Name,
                Price = request.Price,
                Stock = request.Stock
            });
            return updated is null ? NotFound() : Ok(ToResponse(updated));
        }
        catch (DuplicateProductNameException)
        {
            return Conflict();
        }
    }

    // DELETE: api/products/1
    [Authorize(Roles = "ProductWriter")]
    [HttpDelete("{id}")]
    public IActionResult DeleteProduct(int id)
    {
        return _service.DeleteProduct(id) ? NoContent() : NotFound();
    }

    private static ProductResponse ToResponse(Product product)
    {
        return new ProductResponse
        {
            Id = product.Id,
            Name = product.Name,
            Price = product.Price,
            Stock = product.Stock
        };
    }
}