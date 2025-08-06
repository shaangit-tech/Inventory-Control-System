using FluentAssertions;
using System.Net;
using System.Net.Http.Json;
using InventoryAPI.Models;
using Xunit;

namespace InventoryAPI.Tests
{
    public class InventoryIntegrationTests : IClassFixture<InventoryApiFactory>
    {
        private readonly HttpClient _client;

        public InventoryIntegrationTests(InventoryApiFactory factory)
        {
            _client = factory.CreateClient();
        }

        [Fact]
        public async Task GetInventory_ShouldReturnItems()
        {
            var response = await _client.GetAsync("/api/Inventory");
            response.StatusCode.Should().Be(HttpStatusCode.OK);

            var json = await response.Content.ReadAsStringAsync();
            json.Should().Contain("Mobile");
            json.Should().Contain("Electronics");
        }

        [Fact]
        public async Task AddItem_ShouldCreateNewItem()
        {
            var newItem = new
            {
                Name = "Laptop",
                Quantity = 5,
                Price = 55000,
                CategoryId = 1
            };

            var response = await _client.PostAsJsonAsync("/api/Inventory", newItem);
            response.StatusCode.Should().Be(HttpStatusCode.Created);

            var json = await response.Content.ReadAsStringAsync();
            json.Should().Contain("Laptop");
        }

        [Fact]
        public async Task DeleteItem_ShouldRemoveItem()
        {
            // Ensure item exists
            var response = await _client.GetAsync("/api/Inventory");
            response.StatusCode.Should().Be(HttpStatusCode.OK);

            // Delete
            var deleteResponse = await _client.DeleteAsync("/api/Inventory/1");
            deleteResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);

            // Verify deletion
            var afterDelete = await _client.GetAsync("/api/Inventory/1");
            afterDelete.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }
    }
}
