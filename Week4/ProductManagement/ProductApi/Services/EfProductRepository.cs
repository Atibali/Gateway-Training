using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using ProductApi.Data;
using ProductApi.DTOs;
using ProductApi.Models;

namespace ProductApi.Services;

public sealed class EfProductRepository(ProductDbContext db) : IProductRepository
{
    public IReadOnlyList<Product> GetAll()
    {
        return db.Products
            .AsNoTracking()
            .OrderBy(product => product.Id)
            .Select(product => new Product
            {
                Id = product.Id,
                Name = product.Name,
                Price = product.Price,
                Stock = product.Stock
            })
            .ToArray();
    }

    public Product? GetById(int id)
    {
        return db.Products
            .AsNoTracking()
            .FirstOrDefault(product => product.Id == id);
    }

    public IReadOnlyList<ProductReviewSummary> GetReviewSummaries()
    {
        return db.Products
            .AsNoTracking()
            .OrderBy(product => product.Id)
            .Select(product => new ProductReviewSummary
            {
                ProductId = product.Id,
                ProductName = product.Name,
                ReviewCount = product.Reviews.Count
            })
            .ToArray();
    }

    public Product Add(Product product)
    {
        EnsureUniqueName(product.Name, null);
        db.Products.Add(product);
        SaveChangesOrThrowForDuplicateName();
        return product;
    }

    public Product? Update(int id, Product product)
    {
        var existing = db.Products.FirstOrDefault(item => item.Id == id);
        if (existing is null)
            return null;

        EnsureUniqueName(product.Name, id);
        existing.Name = product.Name;
        existing.Price = product.Price;
        existing.Stock = product.Stock;
        SaveChangesOrThrowForDuplicateName();
        return existing;
    }

    public bool Delete(int id)
    {
        var product = db.Products.FirstOrDefault(item => item.Id == id);
        if (product is null)
            return false;

        db.Products.Remove(product);
        db.SaveChanges();
        return true;
    }

    private void EnsureUniqueName(string name, int? excludedId)
    {
        if (db.Products.Any(product =>
                product.Id != excludedId &&
                product.Name == name))
        {
            throw new DuplicateProductNameException();
        }
    }

    private void SaveChangesOrThrowForDuplicateName()
    {
        try
        {
            db.SaveChanges();
        }
        catch (DbUpdateException exception) when (IsUniqueNameViolation(exception))
        {
            throw new DuplicateProductNameException();
        }
    }

    private static bool IsUniqueNameViolation(DbUpdateException exception)
    {
        return exception.InnerException is SqliteException
        {
            SqliteExtendedErrorCode: 2067
        };
    }
}
