using Microsoft.Extensions.Caching.Memory;
using ProductApi.DTOs;
using ProductApi.Models;

namespace ProductApi.Services;

public class ProductService
{
    private const string ProductsCacheKey = "products:all";
    private static readonly TimeSpan ProductsCacheAbsoluteExpiration = TimeSpan.FromMinutes(5);
    private static readonly TimeSpan ProductsCacheSlidingExpiration = TimeSpan.FromMinutes(1);

    private readonly IProductRepository _repository;
    private readonly IMemoryCache _cache;

    public ProductService(IProductRepository repository, IMemoryCache cache)
    {
        _repository = repository;
        _cache = cache;
    }

    public Product AddProduct(Product product)
    {
        if (product.Price <= 0)
            throw new ArgumentException("Price must be greater than zero.");

        var added = _repository.Add(product);
        _cache.Remove(ProductsCacheKey);
        return added;
    }

    public IReadOnlyList<Product> GetProducts()
    {
        if (_cache.TryGetValue<IReadOnlyList<Product>>(ProductsCacheKey, out var cachedProducts) &&
            cachedProducts is not null)
        {
            return cachedProducts;
        }

        var products = _repository.GetAll();
        _cache.Set(
            ProductsCacheKey,
            products,
            new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = ProductsCacheAbsoluteExpiration,
                SlidingExpiration = ProductsCacheSlidingExpiration
            });
        return products;
    }

    public IReadOnlyList<ProductReviewSummary> GetReviewSummaries()
    {
        return _repository.GetReviewSummaries();
    }

    public Product? GetProduct(int id)
    {
        return _repository.GetById(id);
    }

    public Product? UpdateProduct(int id, Product product)
    {
        if (product.Price <= 0)
            throw new ArgumentException("Price must be greater than zero.");

        var updated = _repository.Update(id, product);
        if (updated is not null)
            _cache.Remove(ProductsCacheKey);

        return updated;
    }

    public bool DeleteProduct(int id)
    {
        var deleted = _repository.Delete(id);
        if (deleted)
            _cache.Remove(ProductsCacheKey);

        return deleted;
    }
}