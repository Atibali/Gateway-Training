using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using FluentValidation;
using ProductApi.Models;
using Microsoft.Extensions.Logging;
using ProductApi.Services;

namespace ProductApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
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
    public ActionResult<List<Product>> GetProducts()
    {
        _logger.LogInformation(
            "Fetching all products");
        return Ok(_service.GetProducts());
    }

    // GET: api/products/1
    [Authorize(Roles = "ProductReader,ProductWriter")]
    [HttpGet("{id}")]
    public ActionResult<Product> GetProduct(int id)
    {
        _logger.LogInformation("Fetching product with ID {ProductId}", id);
        var product = _service.GetProduct(id);

        if (product == null)
        {
            _logger.LogWarning("Product with ID {ProductId} was not found", id);
            return NotFound();
        }

        return Ok(product);
    }

    // POST: api/products
    [Authorize(Roles = "ProductWriter")]
    [HttpPost]
    public ActionResult<Product> CreateProduct(Product product)
    {
        try
        {
            var created = _service.AddProduct(product);
            return CreatedAtAction(nameof(GetProduct), new { id = created.Id }, created);
        }
        catch (DuplicateProductNameException)
        {
            return Conflict();
        }
    }

    // PUT: api/products/1
    [Authorize(Roles = "ProductWriter")]
    [HttpPut("{id}")]
    public ActionResult<Product> UpdateProduct(int id, Product product)
    {
        try
        {
            var updated = _service.UpdateProduct(id, product);
            return updated is null ? NotFound() : Ok(updated);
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
}