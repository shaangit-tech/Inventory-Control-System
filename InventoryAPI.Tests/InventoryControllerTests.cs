using FluentAssertions;
using InventoryAPI.Controllers;
using InventoryAPI.Data;
using InventoryAPI.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;
using Xunit;

namespace InventoryAPI.Tests
{
    public class InventoryControllerTests
    {
        private readonly AppDbContext _context;
        private readonly InventoryController _controller;

        public InventoryControllerTests()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()) // use a unique in-memory db per test
                .Options;

            _context = new AppDbContext(options);

            // Seed test data
            _context.Categories.Add(new InventoryAPI.Models.Category { Id = 2, Name = "Electronics" });
            _context.InventoryItems.Add(new InventoryAPI.Models.InventoryItem
            {
                Id = 1,
                Name = "Mobile",
                Quantity = 10,
                Price = 14999,
                CategoryId = 2
            });
            _context.SaveChanges();

            // Properly instantiate controller after seeding
            _controller = new InventoryController(_context);
        }

        [Fact]
        public async Task GetInventory_ShouldReturnItems()
        {
            // Act
            var result = await _controller.GetInventory(null, 1, 10) as OkObjectResult;

            // Assert
            result.Should().NotBeNull();
            var data = result.Value as InventoryResponseDto;
            data.Should().NotBeNull("the API should return an InventoryResponseDto with data");

            data!.Total.Should().Be(1);
            data.Items.Should().HaveCount(1);

            var item = data.Items[0];
            item.Name.Should().Be("Mobile");
            item.CategoryName.Should().Be("Electronics");
        }

        [Fact]
        public async Task AddItem_ShouldAddItem()
        {
            // Arrange
            var dto = new InventoryItemDto
            {
                Name = "Laptop",
                Quantity = 5,
                Price = 55000,
                CategoryId = 2
            };

            // Act
            var actionResult = await _controller.addItem(dto);
            var result = actionResult.Result as CreatedAtActionResult;

            // Assert
            result.Should().NotBeNull();
            result.StatusCode.Should().Be(201);

            var createdItem = result.Value as InventoryItemDto;
            createdItem.Should().NotBeNull();
            createdItem!.Name.Should().Be("Laptop");
            createdItem.Quantity.Should().Be(5);
            createdItem.Price.Should().Be(55000);
            createdItem.CategoryId.Should().Be(2);

            // Check if added to database
            var dbItem = await _context.InventoryItems.FindAsync(createdItem.Id);
            dbItem.Should().NotBeNull();
            dbItem!.Name.Should().Be("Laptop");
        }


        [Fact]
        public async Task UpdateItem_ShouldUpdateItem()
        {
            // Arrange
            var item = _context.InventoryItems.First();
            var dto = new InventoryItemDto
            {
                Id = item.Id,
                Name = "Updated Mobile",
                Quantity = 15,
                Price = 14999,
                CategoryId = 2
            };

            // Act
            var result = await _controller.UpdateItem(item.Id, dto) as NoContentResult;

            // Assert
            result.Should().NotBeNull();
            result.StatusCode.Should().Be(204);

            // Verify updated in DB
            var updatedItem = await _context.InventoryItems.FindAsync(item.Id);
            updatedItem.Should().NotBeNull();
            updatedItem!.Name.Should().Be("Updated Mobile");
            updatedItem.Quantity.Should().Be(15);
        }


        [Fact]
        public async Task DeleteItem_ShouldRemoveItem()
        {
            // Arrange
            var item = _context.InventoryItems.First();

            // Act
            var result = await _controller.DeleteItem(item.Id) as NoContentResult;

            // Assert
            result.Should().NotBeNull();
            result.StatusCode.Should().Be(204);

            // Verify removed from DB
            var deletedItem = await _context.InventoryItems.FindAsync(item.Id);
            deletedItem.Should().BeNull();
        }


        [Fact]
        public async Task UpdateItem_ShouldReturnBadRequest_OnIdMismatch()
        {
            // Arrange
            var dto = new InventoryItemDto
            {
                Id = 999, // Non-matching ID
                Name = "Invalid",
                Quantity = 1,
                Price = 100,
                CategoryId = 2
            };

            // Act
            var result = await _controller.UpdateItem(1, dto) as BadRequestObjectResult;

            // Assert
            result.Should().NotBeNull();
            result.StatusCode.Should().Be(400);
            result.Value.Should().Be("ID mismatch");
        }


        [Fact]
        public async Task AddItem_ShouldReturnBadRequest_OnInvalidModel()
        {
            // Arrange
            _controller.ModelState.AddModelError("Name", "Required");

            var dto = new InventoryItemDto
            {
                Quantity = 1,
                Price = 100,
                CategoryId = 2
            };

            // Act
            var actionResult = await _controller.addItem(dto);
            var result = actionResult.Result as BadRequestObjectResult;

            // Assert
            result.Should().NotBeNull();
            result.StatusCode.Should().Be(400);
        }


        [Fact]
        public async Task AddItem_ShouldReturnBadRequest_WhenModelInvalid()
        {
            // Arrange
            var dto = new InventoryItemDto
            {
                // Missing Name (required)
                Quantity = 5,
                Price = 1000,
                CategoryId = 2
            };
            _controller.ModelState.AddModelError("Name", "The Name field is required.");

            // Act
            var result = await _controller.addItem(dto);
            var badRequest = result.Result as BadRequestObjectResult;

            // Assert
            badRequest.Should().NotBeNull();
            badRequest!.StatusCode.Should().Be(400);

            var errors = badRequest.Value as SerializableError;
            errors.Should().ContainKey("Name");
        }


        [Fact]
        public async Task UpdateItem_ShouldReturnBadRequest_WhenModelInvalid()
        {
            // Arrange
            var existing = _context.InventoryItems.First();
            var dto = new InventoryItemDto
            {
                Id = existing.Id,
                // Missing Name
                Quantity = 10,
                Price = 2000,
                CategoryId = 2
            };
            _controller.ModelState.AddModelError("Name", "The Name field is required.");

            // Act
            var result = await _controller.UpdateItem(dto.Id, dto);

            // Assert
            var badRequest = result as BadRequestObjectResult;
            badRequest.Should().NotBeNull();
            badRequest!.StatusCode.Should().Be(400);

            var errors = badRequest.Value as SerializableError;
            errors.Should().ContainKey("Name");
        }


        [Fact]
        public async Task UpdateItem_ShouldReturnNotFound_WhenItemDoesNotExist()
        {
            // Arrange
            var dto = new InventoryItemDto
            {
                Id = 9999, // Non-existing ID
                Name = "Ghost Item",
                Quantity = 1,
                Price = 100,
                CategoryId = 2
            };

            // Act
            var result = await _controller.UpdateItem(dto.Id, dto);

            // Assert
            var notFound = result as NotFoundResult;
            notFound.Should().NotBeNull();
            notFound!.StatusCode.Should().Be(404);
        }


        [Fact]
        public async Task DeleteItem_ShouldReturnNotFound_WhenItemDoesNotExist()
        {
            // Arrange
            var nonExistingId = 9999;

            // Act
            var result = await _controller.DeleteItem(nonExistingId);

            // Assert
            var notFound = result as NotFoundResult;
            notFound.Should().NotBeNull();
            notFound!.StatusCode.Should().Be(404);
        }


    }
}
