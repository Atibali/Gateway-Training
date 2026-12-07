using Moq;
using Xunit;
using Microsoft.Extensions.Caching.Memory;
using ProductApi.Models;
using ProductApi.Services;

namespace ProductApi.Tests;

[Trait("Shard", "2")]
public class ProductServiceTests
{
    [Fact]
    public void AddProduct_ValidProduct_CallsRepository()
    {
        // Arrange
        var mockRepo = new Mock<IProductRepository>();

        var product = new Product
        {
            Name = "Laptop",
            Price = 50000,
            Stock = 5
        };

        mockRepo.Setup(repo => repo.Add(product))
                .Returns(product);

        using var cache = new MemoryCache(new MemoryCacheOptions());
        var service = new ProductService(mockRepo.Object, cache);

        // Act
        var result = service.AddProduct(product);

        // Assert
        Assert.Equal("Laptop", result.Name);

        mockRepo.Verify(
            repo => repo.Add(product),
            Times.Once
        );
    }

    [Fact]
    public void AddProduct_InvalidPrice_ThrowsException()
    {
        // Arrange
        var mockRepo = new Mock<IProductRepository>();

        var product = new Product
        {
            Name = "Laptop",
            Price = -10,
            Stock = 5
        };

        using var cache = new MemoryCache(new MemoryCacheOptions());
        var service = new ProductService(mockRepo.Object, cache);

        // Act & Assert
        Assert.Throws<ArgumentException>(
            () => service.AddProduct(product)
        );

        mockRepo.Verify(
            repo => repo.Add(It.IsAny<Product>()),
            Times.Never
        );
    }

    [Fact]
    public void GetProducts_CachesResultsAndInvalidatesAfterSuccessfulWrites()
    {
        var mockRepo = new Mock<IProductRepository>();
        var initialProducts = new[] { new Product { Id = 1, Name = "Laptop", Price = 50000, Stock = 5 } };
        var updatedProducts = new[] { new Product { Id = 1, Name = "Laptop", Price = 50000, Stock = 5 } };
        mockRepo.SetupSequence(repo => repo.GetAll())
            .Returns(initialProducts)
            .Returns(updatedProducts)
            .Returns(updatedProducts)
            .Returns(updatedProducts);
        mockRepo.Setup(repo => repo.Add(It.IsAny<Product>()))
            .Returns((Product product) => product);
        mockRepo.Setup(repo => repo.Update(It.IsAny<int>(), It.IsAny<Product>()))
            .Returns((int _, Product product) => product);
        mockRepo.Setup(repo => repo.Delete(It.IsAny<int>())).Returns(true);

        using var cache = new MemoryCache(new MemoryCacheOptions());
        var service = new ProductService(mockRepo.Object, cache);

        Assert.Same(initialProducts, service.GetProducts());
        Assert.Same(initialProducts, service.GetProducts());

        service.AddProduct(new Product { Name = "Mouse", Price = 800, Stock = 2 });
        Assert.Same(updatedProducts, service.GetProducts());

        service.UpdateProduct(1, new Product { Name = "Laptop", Price = 51000, Stock = 5 });
        Assert.Same(updatedProducts, service.GetProducts());

        service.DeleteProduct(1);
        Assert.Same(updatedProducts, service.GetProducts());

        mockRepo.Verify(repo => repo.GetAll(), Times.Exactly(4));
    }
}