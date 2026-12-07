using Microsoft.EntityFrameworkCore;
using ProductApi.Models;

namespace ProductApi.Data;

public sealed class ProductDbContext(DbContextOptions<ProductDbContext> options)
    : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductReview> Reviews => Set<ProductReview>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>(entity =>
        {
            entity.Property(product => product.Name).UseCollation("NOCASE");
            entity.HasIndex(product => product.Name).IsUnique();
            entity.HasMany(product => product.Reviews)
                .WithOne(review => review.Product)
                .HasForeignKey(review => review.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasData(
                new Product { Id = 1, Name = "Laptop", Price = 55000, Stock = 10 },
                new Product { Id = 2, Name = "Mouse", Price = 800, Stock = 25 },
                new Product { Id = 3, Name = "Keyboard", Price = 1500, Stock = 15 });
        });

        modelBuilder.Entity<ProductReview>().HasData(
            new ProductReview { Id = 1, ProductId = 1, Rating = 5, Comment = "Great performance" },
            new ProductReview { Id = 2, ProductId = 1, Rating = 4, Comment = "Good value" },
            new ProductReview { Id = 3, ProductId = 2, Rating = 5, Comment = "Works well" });
    }
}
