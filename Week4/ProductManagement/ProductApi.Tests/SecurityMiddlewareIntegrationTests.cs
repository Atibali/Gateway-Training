using System.Net;
using System.Net.Http.Headers;
using Microsoft.AspNetCore.HttpsPolicy;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace ProductApi.Tests;

public class SecurityMiddlewareIntegrationTests
{
    [Fact]
    public async Task Responses_IncludeSecurityHeaders()
    {
        using var factory = new ProductApiFactory();
        using var client = factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false
        });

        var response = await client.GetAsync("/api/products");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Equal("nosniff", response.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Equal("DENY", response.Headers.GetValues("X-Frame-Options").Single());
        Assert.Equal(
            "strict-origin-when-cross-origin",
            response.Headers.GetValues("Referrer-Policy").Single());
        Assert.Equal(
            "default-src 'none'; frame-ancestors 'none'",
            response.Headers.GetValues("Content-Security-Policy").Single());
        Assert.Equal(
            "camera=(), microphone=(), geolocation=()",
            response.Headers.GetValues("Permissions-Policy").Single());
    }

    [Fact]
    public async Task HttpRequests_AreRedirectedToConfiguredHttpsPort()
    {
        using var factory = new ProductApiFactory
        {
            ConfigurationOverrides =
                new Dictionary<string, string?> { ["HttpsRedirection:HttpsPort"] = "8443" }
        };
        Assert.Equal(
            8443,
            factory.Services.GetRequiredService<IOptions<HttpsRedirectionOptions>>()
                .Value.HttpsPort);
        using var client = factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false
        });

        var response = await client.GetAsync("http://example.com/api/products");

        Assert.Equal(HttpStatusCode.TemporaryRedirect, response.StatusCode);
        Assert.Equal(
            "https://example.com:8443/api/products",
            response.Headers.Location?.ToString());
    }

    [Fact]
    public async Task ProductionHttpsResponses_IncludeHsts()
    {
        using var factory = new ProductApiFactory { EnvironmentName = "Production" };
        using var client = factory.CreateClient();

        var response = await client.GetAsync("https://example.com/api/products");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Equal(
            "max-age=31536000; includeSubDomains",
            response.Headers.GetValues("Strict-Transport-Security").Single());
    }

    [Fact]
    public async Task Requests_ExceedingConfiguredLimit_ReturnTooManyRequests()
    {
        using var factory = new ProductApiFactory
        {
            ConfigurationOverrides = new Dictionary<string, string?>
            {
                ["RateLimiting:PermitLimit"] = "2",
                ["RateLimiting:WindowSeconds"] = "60"
            }
        };
        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", "test-reader-key");

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/products")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/products")).StatusCode);
        var limitedResponse = await client.GetAsync("/api/products");

        Assert.Equal(HttpStatusCode.TooManyRequests, limitedResponse.StatusCode);
        Assert.Equal("nosniff", limitedResponse.Headers.GetValues("X-Content-Type-Options").Single());
    }
}
