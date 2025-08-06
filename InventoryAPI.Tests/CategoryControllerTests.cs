using FluentAssertions;
using InventoryAPI.Controllers;
using InventoryAPI.Data;
using InventoryAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;
using Xunit;
using System.Linq;

namespace InventoryAPI.Tests
{
    public class CategoryControllerTests
    {
        private readonly AppDbContext _context;
        private readonly CategoryController _controller;

        public CategoryControllerTests()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: System.Guid.NewGuid().ToString())
                .Options;

            _context = new AppDbContext(options);

            // Seed one category for read/update/delete tests
            _context.Categories.Add(new Category { Id = 1, Name = "Electronics" });
            _context.SaveChanges();

            _controller = new CategoryController(_context);
        }

        [Fact]
        public async Task GetCategories_ShouldReturnAllCategories()
        {
            var result = await _controller.GetCategories();

            result.Should().NotBeNull();
            result.Value.Should().HaveCount(1);
            result.Value.First().Name.Should().Be("Electronics");
        }

        [Fact]
        public async Task GetCategory_ShouldReturnCategory_WhenExists()
        {
            var result = await _controller.GetCategory(1);

            // For ActionResult<T>, on success Result is null, Value is populated
            result.Result.Should().BeNull("because a successful ActionResult<T> returns the value in Value, not in Result");
            result.Value.Should().NotBeNull();
            result.Value.Name.Should().Be("Electronics");
        }


        [Fact]
        public async Task GetCategory_ShouldReturnNotFound_WhenNotExists()
        {
            var result = await _controller.GetCategory(999);
            result.Result.Should().BeOfType<NotFoundResult>();
        }

        [Fact]
        public async Task AddCategory_ShouldAddCategory()
        {
            var newCategory = new Category { Name = "Books" };

            var result = await _controller.AddCategory(newCategory);

            result.Result.Should().BeOfType<CreatedAtActionResult>();
            var created = (result.Result as CreatedAtActionResult)!.Value as Category;
            created.Should().NotBeNull();
            created!.Name.Should().Be("Books");

            _context.Categories.Count().Should().Be(2);
        }

        [Fact]
        public async Task UpdateCategory_ShouldUpdate_WhenIdsMatch()
        {
            var existing = _context.Categories.First();
            existing.Name = "Updated Electronics";

            var result = await _controller.UpdateCategory(existing.Id, existing);

            result.Should().BeOfType<NoContentResult>();

            var updated = await _context.Categories.FindAsync(existing.Id);
            updated!.Name.Should().Be("Updated Electronics");
        }

        [Fact]
        public async Task UpdateCategory_ShouldReturnBadRequest_WhenIdMismatch()
        {
            var existing = _context.Categories.First();
            var result = await _controller.UpdateCategory(existing.Id + 1, existing);

            result.Should().BeOfType<BadRequestResult>();
        }

        [Fact]
        public async Task DeleteCategory_ShouldDelete_WhenExists()
        {
            var result = await _controller.DeleteCategory(1);
            result.Should().BeOfType<NoContentResult>();

            var category = await _context.Categories.FindAsync(1);
            category.Should().BeNull();
        }

        [Fact]
        public async Task DeleteCategory_ShouldReturnNotFound_WhenNotExists()
        {
            var result = await _controller.DeleteCategory(999);
            result.Should().BeOfType<NotFoundResult>();
        }
    }
}
